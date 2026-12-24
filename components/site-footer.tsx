import Link from "next/link";
import { MessageCircle } from "lucide-react";
import { InstagramIcon, FacebookIcon, YoutubeIcon } from "@/components/social-icons";
import { DripEdge } from "@/components/drip-edge";
import { Wordmark } from "@/components/logo";
import { NewsletterForm } from "@/components/newsletter-form";
import { InstallApp } from "@/components/install-app";
import type { SiteSettings } from "@/lib/settings";

const columns = [
  {
    title: "Shop",
    links: [
      { label: "All products", href: "/shop" },
      { label: "Face wash", href: "/shop/face-wash" },
      { label: "Body lotion", href: "/shop/body-lotion" },
      { label: "Skin cream", href: "/shop/skin-cream" },
      { label: "Talc and powder", href: "/shop/talc-powder" },
    ],
  },
  {
    title: "Company",
    links: [
      { label: "About us", href: "/about" },
      { label: "Contact", href: "/contact" },
      { label: "Ingredients", href: "/about#ingredients" },
      { label: "Reviews", href: "/#reviews" },
    ],
  },
  {
    title: "Where to buy",
    links: [
      { label: "Amazon", href: "https://www.amazon.in/s?k=Gold+and+Glow+cosmetics" },
      { label: "Flipkart", href: "https://www.flipkart.com/search?q=Gold%20and%20Glow%20cosmetics" },
      { label: "Meesho", href: "https://www.meesho.com/search?q=Gold%20and%20Glow" },
      { label: "Questions and answers", href: "/contact" },
    ],
  },
];

const POLICY_LINKS = [
  { label: "Privacy policy", href: "/privacy" },
  { label: "Terms of use", href: "/terms" },
  { label: "Returns and refunds", href: "/refund-policy" },
  { label: "Payment policy", href: "/payment-policy" },
];

export function SiteFooter({ settings }: { settings: SiteSettings }) {
  const whatsappDigits = settings.whatsapp.replace(/\D/g, "");
  const socials = [
    { Icon: InstagramIcon, href: settings.instagram, label: "Instagram" },
    { Icon: FacebookIcon, href: settings.facebook, label: "Facebook" },
    { Icon: YoutubeIcon, href: settings.youtube, label: "YouTube" },
    {
      Icon: MessageCircle,
      href: whatsappDigits ? `https://wa.me/${whatsappDigits}` : "",
      label: "WhatsApp",
    },
  ].filter((s) => s.href);

  const link = "underline-offset-4 hover:underline";

  return (
    <footer className="relative overflow-hidden bg-primary text-white [&_:focus-visible]:outline-white">
      {/* The white page runs down into the pink */}
      <DripEdge className="text-background" />

      <div className="container pt-40 lg:pt-56">
        <div className="grid gap-8 lg:grid-cols-2 lg:items-end lg:gap-20">
          <div>
            <h2 className="display text-4xl sm:text-5xl lg:text-6xl">Hear about new products first</h2>
            <p className="mt-4 max-w-md text-lg">One email when something launches, with where to buy it.</p>
          </div>
          <NewsletterForm />
        </div>

        <div className="mt-20 grid grid-cols-2 gap-x-6 gap-y-12 lg:grid-cols-[repeat(3,1fr)_1.5fr]">
          {columns.map((col) => (
            <div key={col.title}>
              <h3 className="text-lg font-semibold">{col.title}</h3>
              <ul className="mt-3 space-y-2">
                {col.links.map((l) => (
                  <li key={l.label}>
                    <Link href={l.href} className={link}>
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
          <div className="col-span-2 lg:col-span-1">
            <h3 className="text-lg font-semibold">Reach us</h3>
            <ul className="mt-3 space-y-2">
              <li>
                <a href={`mailto:${settings.email}`} className={link}>
                  {settings.email}
                </a>
              </li>
              <li>{settings.phone}</li>
              {settings.address && <li className="max-w-xs">{settings.address}</li>}
            </ul>
            {socials.length > 0 && (
              <div className="mt-5 flex gap-2">
                {socials.map(({ Icon, href, label }) => (
                  <a
                    key={label}
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="grid h-11 w-11 place-items-center rounded-full bg-white text-primary transition-colors hover:bg-foreground hover:text-white"
                    aria-label={label}
                  >
                    <Icon className="h-5 w-5" />
                  </a>
                ))}
              </div>
            )}
            <div className="mt-5">
              <InstallApp />
            </div>
          </div>
        </div>

        <Wordmark className="mt-20 w-full" />

        <div className="mt-10 flex flex-col gap-4 pb-8 text-sm lg:flex-row lg:items-center lg:justify-between">
          <p>© {new Date().getFullYear()} Gold &amp; Glow Herbals Cosmetics</p>
          <nav aria-label="Policies" className="flex flex-wrap gap-x-6 gap-y-2">
            {POLICY_LINKS.map((l) => (
              <Link key={l.href} href={l.href} className={link}>
                {l.label}
              </Link>
            ))}
          </nav>
          <p>
            Developed by{" "}
            <a href="http://automateideas.in/" target="_blank" rel="noopener noreferrer" className="underline underline-offset-4">
              automateideas.in
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
