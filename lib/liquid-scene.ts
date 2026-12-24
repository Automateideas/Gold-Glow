import * as THREE from "three";

/**
 * The home hero's liquid: a ring of gel in the product's own colour, with beads of molten
 * gold that orbit it and melt back in. The shape is ray-marched in a fragment shader (so
 * drops really merge), and lit by a small photo studio rendered once into a cube map.
 *
 * Units: 1 = half the width of the product lens, origin = lens centre. The lens is a
 * vertical capsule, LENS_HALF_HEIGHT tall from the centre.
 */
export const LENS_HALF_HEIGHT = 1.35;
/** Half-size of the area the canvas covers. The component sizes the canvas from this. */
export const VIEW_HALF = { x: 1.8, y: 2.0 };

const DROPS = 7;
/** The ring is already there on the first frame (it takes over from the drawn one); only the beads grow in. */
const INTRO_FROM = 0.9;
const INTRO_SECONDS = 1.2;
/** How long a new product colour takes to run down the ring. */
const WAVE_SECONDS = 0.8;
/** Resolution steps, highest first. We step down when the GPU can't keep up. */
const QUALITY = [1.5, 1, 0.7, 0.5];

const fragmentShader = /* glsl */ `
  varying vec2 vPos;
  uniform float uTime, uIntro, uWave, uPixel;
  uniform vec2 uHalf;
  uniform int uZero; // always 0; stops the compiler unrolling loops, which makes start-up far quicker
  uniform vec3 uFrom, uTo;
  uniform vec4 uDrops[${DROPS}];   // xyz + radius
  uniform float uGold[${DROPS}];   // 1 = gold, 0 = gel
  uniform samplerCube uEnv;

  const float LE = ${(LENS_HALF_HEIGHT - 1).toFixed(3)};
  const float PI = 3.14159265;
  const vec3 GOLD = vec3(1.0, 0.63, 0.22);

  // How far round the ring a point is: 0 at the top, 1 at the bottom (both sides).
  // Measured on an ellipse, not the capsule: a capsule's straight sides would leave visible seams.
  float angle(vec2 p) { return atan(p.x, p.y / (1.0 + LE)); }
  float around(vec2 p) { return abs(angle(p)) / PI; }

  // x = distance, y = how golden
  vec2 map(vec3 p) {
    vec2 q = vec2(p.x, p.y - clamp(p.y, -LE, LE));
    float a = angle(p.xy);
    float s = abs(a) / PI;

    float th = 0.165
      + 0.055 * sin(2.0 * a + uTime * 0.50)
      + 0.040 * sin(3.0 * a - uTime * 0.65 + 1.0)
      + 0.025 * sin(5.0 * a + uTime * 0.85)
      + 0.030 * s; // gravity: heavier at the bottom

    // The pour: two streams run down from the top and meet.
    float f = uIntro * 1.45 - s;
    th = mix(-0.35, th, smoothstep(0.0, 0.2, f)) + 0.09 * exp(-pow((f - 0.16) * 9.0, 2.0));

    // The colour change travels as a swell.
    th += 0.075 * exp(-pow((uWave * 1.8 - 0.4 - s) * 7.0, 2.0));

    float z = p.z - 0.12 * sin(2.0 * a - uTime * 0.4);
    float d = length(vec2(length(q) - 1.05, z)) - th;
    d += 0.010 * sin(7.0 * p.x + uTime) * sin(6.0 * p.y - uTime * 1.2) * sin(6.0 * p.z + 1.0);

    float gold = 0.0;
    for (int i = uZero; i < ${DROPS}; i++) {
      vec4 b = uDrops[i];
      if (b.w < 0.004) continue;
      float e = length(p - b.xyz) - b.w;
      float k = 0.24;
      float h = clamp(0.5 + 0.5 * (d - e) / k, 0.0, 1.0);
      d = mix(d, e, h) - k * h * (1.0 - h);
      gold = mix(gold, uGold[i], h);
    }
    return vec2(d, gold);
  }

  vec3 normalAt(vec3 p) {
    vec3 n = vec3(0.0);
    for (int i = uZero; i < 4; i++) {
      vec3 e = 0.5773 * (2.0 * vec3(float(((i + 3) >> 1) & 1), float((i >> 1) & 1), float(i & 1)) - 1.0);
      n += e * map(p + e * 0.007).x;
    }
    return normalize(n);
  }

  vec3 env(vec3 d, float lod) { return textureLod(uEnv, d, lod).rgb; }

  vec3 shade(vec3 p, float gold) {
    vec3 n = normalAt(p);
    vec3 v = vec3(0.0, 0.0, 1.0);
    float nv = clamp(n.z, 0.0, 1.0);
    vec3 r = reflect(-v, n);

    vec3 tint = mix(uFrom, uTo, smoothstep(-0.08, 0.08, uWave * 1.8 - 0.4 - around(p.xy)));

    // Gel: light goes in, is coloured by the depth it crosses, and comes out the back.
    float depth = 0.0;
    for (int i = uZero + 1; i <= 4; i++) depth += clamp(-map(p - v * 0.1 * float(i)).x * 4.0, 0.0, 1.0) * 0.25;
    vec3 through = env(refract(-v, n, 1.0 / 1.38), 2.5);
    vec3 absorb = exp(-(1.0 - tint) * (0.35 + 1.5 * depth));
    vec3 gel = tint * (0.34 + 0.30 * env(n, 5.0)) + through * absorb * tint * 0.38;
    gel += tint * pow(1.0 - nv, 2.0) * 0.22;           // light gathering at the rim
    // Too bright? Dim all channels together, so orange stays orange instead of turning yellow.
    float peak = max(gel.r, max(gel.g, gel.b));
    gel *= min(1.0, (0.86 + 0.14 * tanh(peak - 0.86)) / max(peak, 0.001));
    float fres = 0.03 + 0.97 * pow(1.0 - nv, 5.0);
    gel = mix(gel, env(r, 2.0), fres * 0.30) + max(env(r, 1.0) - 1.5, 0.0) * 0.08; // soft boxes only, so the colour stays pure

    vec3 metal = env(r, 2.2) * mix(GOLD, vec3(1.0, 0.90, 0.68), pow(1.0 - nv, 3.0));

    vec3 c = mix(gel, metal, smoothstep(0.35, 0.75, gold));
    return c / (1.0 + max(c - 0.8, 0.0) * 0.45);       // roll off highlights only
  }

  void main() {
    vec3 ro = vec3(vPos, 0.95);
    float t = 0.0, nearest = 1e3, nearestT = 0.0, gold = 0.0;
    bool hit = false;
    for (int i = uZero; i < 52; i++) {
      vec2 m = map(ro - vec3(0.0, 0.0, t));
      if (m.x < nearest) { nearest = m.x; nearestT = t; gold = m.y; }
      if (m.x < 0.0015) { hit = true; break; }
      t += m.x * 0.85;
      if (t > 1.9) break;
    }

    // Colour the liquid throws on the photo and page behind it.
    vec3 glow = mix(uFrom, uTo, smoothstep(-0.08, 0.08, uWave * 1.8 - 0.4 - around(vPos)));
    float shadow = exp(-max(map(vec3(vPos + vec2(-0.03, 0.07), 0.0)).x, 0.0) * 7.0) * 0.30;
    vec2 rim = smoothstep(vec2(0.0), vec2(0.35), uHalf - abs(vPos));
    shadow *= rim.x * rim.y; // never reaches the canvas edge
    vec4 under = vec4(linearToOutputTexel(vec4(glow * 0.45, 1.0)).rgb * shadow, shadow);

    float cover = hit ? 1.0 : 1.0 - smoothstep(0.0, uPixel * 1.4, nearest);
    vec4 outc = under;
    if (cover > 0.0) {
      vec3 c = shade(ro - vec3(0.0, 0.0, nearestT), gold);
      outc = mix(under, vec4(linearToOutputTexel(vec4(c, 1.0)).rgb, 1.0), cover);
    }
    gl_FragColor = outc; // premultiplied
  }
`;

const vertexShader = /* glsl */ `
  varying vec2 vPos;
  uniform vec2 uHalf;
  void main() {
    vPos = position.xy * uHalf;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

/** Soft boxes and dark flags around a pale room, like a cosmetics product shoot. */
function renderStudio(renderer: THREE.WebGLRenderer) {
  const scene = new THREE.Scene();
  const trash: { dispose(): void }[] = [];
  const add = (geo: THREE.BufferGeometry, color: THREE.Color, side: THREE.Side = THREE.DoubleSide) => {
    const mat = new THREE.MeshBasicMaterial({ color, side, toneMapped: false });
    const mesh = new THREE.Mesh(geo, mat);
    trash.push(geo, mat);
    scene.add(mesh);
    return mesh;
  };
  const panel = (w: number, h: number, pos: [number, number, number], rgb: [number, number, number]) => {
    const m = add(new THREE.PlaneGeometry(w, h), new THREE.Color(...rgb));
    m.position.set(...pos);
    m.lookAt(0, 0, 0);
  };
  // The room: bright overhead, falling to a warm dark floor. This sweep is what makes gold look like metal.
  const room = new THREE.SphereGeometry(20, 32, 24);
  const at = room.getAttribute("position");
  const shades = new Float32Array(at.count * 3);
  const floor = new THREE.Color(0.10, 0.045, 0.03);
  const ceiling = new THREE.Color(1.5, 1.4, 1.32);
  for (let i = 0; i < at.count; i++) {
    const h = THREE.MathUtils.smoothstep(at.getY(i) / 20, -0.75, 0.95);
    floor.clone().lerp(ceiling, h).toArray(shades, i * 3);
  }
  room.setAttribute("color", new THREE.BufferAttribute(shades, 3));
  const roomMesh = add(room, new THREE.Color(1, 1, 1), THREE.BackSide);
  roomMesh.material.vertexColors = true;
  panel(7, 4.5, [-5, 7, 5], [9, 8.6, 8]); // key, top left
  panel(1.6, 11, [8, 1, 3], [6, 5.6, 5.4]); // strip, right
  panel(10, 3, [0, -8, 3], [1.5, 1.2, 1.1]); // floor bounce
  panel(9, 9, [0, 2, -9], [2.4, 2.2, 2.1]); // backlight, shines through the gel

  const target = new THREE.WebGLCubeRenderTarget(256, {
    type: THREE.HalfFloatType,
    generateMipmaps: true,
    minFilter: THREE.LinearMipmapLinearFilter,
  });
  new THREE.CubeCamera(0.1, 50, target).update(renderer, scene);
  trash.forEach((t) => t.dispose());
  return target;
}

/** Product accents are stored as "H S% L%" and typed by hand in the admin, so parse defensively. */
function parseShade(shade: string): THREE.Color {
  const [h, s, l] = (shade.match(/[\d.]+/g) ?? []).map(Number);
  if ([h, s, l].some((n) => !Number.isFinite(n))) return new THREE.Color("#d61570");
  return new THREE.Color().setHSL((h % 360) / 360, Math.min(s, 100) / 100, Math.min(l, 100) / 100);
}

const easeInOut = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
/** Starts with the new colour already at the top edge and moves fastest at first, so it answers a tap at once. */
const waveAt = (x: number) => 0.14 + 0.86 * (1 - (1 - x) * (1 - x));
const clamp01 = (x: number) => Math.min(1, Math.max(0, x));

export type LiquidScene = {
  setShade(shade: string): void;
  dispose(): void;
};

/**
 * Starts the liquid inside `host`. `still` draws one finished frame and never animates
 * (reduced motion, or animations switched off in the admin).
 * Throws if WebGL isn't available; the caller keeps its plain ring in that case.
 */
export function createLiquidScene(
  host: HTMLElement,
  opts: { shade: string; still: boolean; onReady: () => void; onLost: () => void }
): LiquidScene {
  const renderer = new THREE.WebGLRenderer({
    alpha: true,
    antialias: false, // edges are smoothed in the shader
    depth: false,
    powerPreference: "high-performance",
    failIfMajorPerformanceCaveat: true, // no software rendering
  });
  // A driver that rejects the shader gets the plain ring too, not an empty canvas.
  renderer.debug.onShaderError = () => queueMicrotask(opts.onLost);
  const canvas = renderer.domElement;
  canvas.style.cssText = "display:block;width:100%;height:100%";
  host.appendChild(canvas);

  const drops = Array.from({ length: DROPS }, () => new THREE.Vector4());
  const start = parseShade(opts.shade);
  const uniforms = {
    uTime: { value: 4 },
    uIntro: { value: opts.still ? 1 : INTRO_FROM },
    uWave: { value: 1 },
    uZero: { value: 0 },
    uPixel: { value: 0.01 },
    uHalf: { value: new THREE.Vector2(VIEW_HALF.x, VIEW_HALF.y) },
    uFrom: { value: start.clone() },
    uTo: { value: start.clone() },
    uDrops: { value: drops },
    // Three gold beads, two of gel, the drip, and the one that follows the pointer.
    uGold: { value: [1, 0, 1, 0, 1, 0, 1] },
    uEnv: { value: null as THREE.Texture | null },
  };
  const material = new THREE.ShaderMaterial({
    vertexShader,
    fragmentShader,
    uniforms,
    blending: THREE.NoBlending,
    depthTest: false,
    depthWrite: false,
  });
  const geometry = new THREE.PlaneGeometry(2, 2);
  const quad = new THREE.Mesh(geometry, material);
  quad.frustumCulled = false;
  const scene = new THREE.Scene();
  scene.add(quad);
  const camera = new THREE.Camera();

  // The slow part (about 2 s on some GPUs). It runs in the background, so ask for it first and
  // photograph the studio meanwhile.
  const compiled = renderer.compileAsync(scene, camera);
  const studio = renderStudio(renderer);
  uniforms.uEnv.value = studio.texture;

  /* ---- pointer: a gold bead that pulls the gel towards it ---- */
  const pointer = { x: 0, y: 0, on: false };
  const follow = { x: 0, y: 0, r: 0 };
  const onMove = (e: PointerEvent) => {
    const b = canvas.getBoundingClientRect();
    const x = (((e.clientX - b.left) / b.width) * 2 - 1) * VIEW_HALF.x;
    const y = -(((e.clientY - b.top) / b.height) * 2 - 1) * VIEW_HALF.y;
    pointer.on = Math.abs(x) < VIEW_HALF.x - 0.15 && Math.abs(y) < VIEW_HALF.y - 0.15;
    pointer.x = x;
    pointer.y = y;
    if (pointer.on && follow.r < 0.01) {
      follow.x = x;
      follow.y = y;
    }
  };
  const onOut = () => {
    pointer.on = false;
  };

  const placeDrops = (time: number, dt: number) => {
    const grown = clamp01((uniforms.uIntro.value - INTRO_FROM) / (1 - INTRO_FROM));
    for (let i = 0; i < 5; i++) {
      const a = i * 1.257 + time * (0.13 + 0.022 * i) * (i % 2 ? -1 : 1);
      const out = 0.05 + 0.38 * Math.pow(0.5 + 0.5 * Math.sin(time * (0.42 + i * 0.05) + i * 2.1), 2);
      const rad = 1.05 + out;
      drops[i].set(
        Math.sin(a) * rad,
        Math.cos(a) * rad + Math.sign(Math.cos(a)) * (LENS_HALF_HEIGHT - 1) * Math.min(1, Math.abs(Math.cos(a)) * 3),
        0.24 * Math.sin(time * 0.5 + i * 1.7),
        (0.085 + 0.022 * ((i * 2) % 5)) * grown
      );
    }
    // The drip: swells under the ring, lets go, falls and thins out.
    const c = (time % 5.5) / 5.5;
    const fall = clamp01((c - 0.45) / 0.55);
    drops[5].set(0.12, -LENS_HALF_HEIGHT - 0.12 - 0.06 * clamp01(c / 0.45) - 0.30 * fall * fall, 0.05, 0.1 * clamp01(c / 0.4) * (1 - fall * fall) * grown);

    const k = 1 - Math.exp(-dt * 20);
    follow.x += (pointer.x - follow.x) * k;
    follow.y += (pointer.y - follow.y) * k;
    follow.r += ((pointer.on ? 0.13 : 0) - follow.r) * (1 - Math.exp(-dt * 6));
    drops[6].set(follow.x, follow.y, 0.12, follow.r * grown);
  };

  /* ---- size and quality ---- */
  let quality = 0;
  const resize = () => {
    const w = host.clientWidth;
    const h = host.clientHeight;
    if (!w || !h) return;
    const ratio = Math.min(window.devicePixelRatio || 1, QUALITY[quality]);
    renderer.setPixelRatio(ratio);
    renderer.setSize(w, h, false);
    uniforms.uPixel.value = (VIEW_HALF.x * 2) / (w * ratio);
    draw(); // resizing clears the canvas, so repaint before the browser shows it
  };

  /* ---- loop ---- */
  let raf = 0;
  let last = 0;
  let introT = 0;
  let waveT = 1;
  let visible = true;
  let slow = 0;
  let frames = 0;

  let ready = false;
  const draw = () => {
    if (ready) renderer.render(scene, camera);
  };

  const tick = (now: number) => {
    raf = requestAnimationFrame(tick);
    const gap = last ? now - last : 16;
    last = now;
    const dt = Math.min(gap, 50) / 1000;

    // Judge the GPU once a second, ignoring the busy first second of page load.
    frames++;
    if (gap > 24) slow++;
    if (frames === 60) {
      if (introT > 1 && slow > 12 && quality < QUALITY.length - 1) {
        quality++;
        resize();
      }
      frames = slow = 0;
    }

    introT += dt;
    uniforms.uIntro.value = INTRO_FROM + (1 - INTRO_FROM) * easeInOut(clamp01(introT / INTRO_SECONDS));
    waveT = Math.min(1, waveT + dt / WAVE_SECONDS);
    uniforms.uWave.value = waveAt(waveT);
    uniforms.uTime.value += dt;
    placeDrops(uniforms.uTime.value, dt);
    draw();
  };
  const sync = () => {
    const run = ready && !opts.still && visible && !document.hidden;
    if (run && !raf) {
      last = 0;
      raf = requestAnimationFrame(tick);
    } else if (!run && raf) {
      cancelAnimationFrame(raf);
      raf = 0;
    }
  };

  const io = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    sync();
  });
  const ro = new ResizeObserver(resize);
  const onLost = (e: Event) => {
    e.preventDefault();
    opts.onLost();
  };

  placeDrops(uniforms.uTime.value, 0);
  resize();
  io.observe(host);
  ro.observe(host);
  canvas.addEventListener("webglcontextlost", onLost);
  document.addEventListener("visibilitychange", sync);
  if (!opts.still) {
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerup", onUp, { passive: true });
    window.addEventListener("pointercancel", onOut);
    document.documentElement.addEventListener("pointerleave", onOut);
  }
  // A finger that lifts lets go of the liquid; a mouse button doesn't.
  function onUp(e: PointerEvent) {
    if (e.pointerType !== "mouse") onOut();
  }

  let disposed = false;
  compiled.then(() => {
    if (disposed) return;
    ready = true;
    draw();
    sync();
    opts.onReady();
  }, opts.onLost);

  return {
    setShade(shade) {
      const next = parseShade(shade);
      uniforms.uFrom.value.copy(uniforms.uTo.value);
      uniforms.uTo.value.copy(next);
      waveT = opts.still ? 1 : 0;
      uniforms.uWave.value = waveAt(waveT);
      if (!raf) draw();
    },
    dispose() {
      disposed = true;
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      canvas.removeEventListener("webglcontextlost", onLost);
      document.removeEventListener("visibilitychange", sync);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onOut);
      document.documentElement.removeEventListener("pointerleave", onOut);
      geometry.dispose();
      material.dispose();
      studio.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
      canvas.remove();
    },
  };
}
