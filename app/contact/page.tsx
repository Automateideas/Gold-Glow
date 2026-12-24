import type { Metadata } from "next";
import { ContactForm } from "@/components/contact-form";
import { getSettings } from "@/lib/site-data";
import {
  Accordion,
  AccordionItem,
  AccordionTrigger,
  AccordionContent,
} from "@/components/ui/accordion";

export const metadata: Metadata = {
  title: "Contact Us",
  description:
    "Questions about Gold & Glow products, ingredients or where to buy? Send us a message or reach our care team by email or phone.",
  alternates: { canonical: "/contact" },
};
export const dynamic = "force-dynamic";

const faqs = [
  {
    q: "Where can I buy Gold & Glow products?",
    a: "Our full range is available on Amazon, Flipkart and Meesho. Just open any product on this site and tap the 'Buy on…' button for your preferred app.",
  },
  {
    q: "How do shipping and returns work?",
    a: "Shipping, delivery timelines and returns are handled by the marketplace you order from (Amazon, Flipkart or Meesho) under their standard policies.",
  },
  {
    q: "Are the products on the marketplaces genuine?",
    a: "Yes, when you buy from the official Gold & Glow listings on Amazon, Flipkart and Meesho.",
  },
  {
    q: "Are your products cruelty-free?",
    a: "Yes. Every Gold & Glow product is cruelty-free, paraben-free and dermatologically tested.",
  },
];

export default async function ContactPage() {
  const s = await getSettings();

  return (
    <div className="container py-10 sm:py-14">
      <h1 className="display text-5xl sm:text-7xl xl:text-8xl">Talk to us</h1>
      <p className="mt-5 max-w-xl text-lg text-muted-foreground">
        Ask about a product, an ingredient or where to buy. For an order you have already placed, contact the
        marketplace you bought from.
      </p>

      <div className="mt-14 grid gap-14 lg:grid-cols-[1fr_1.3fr] lg:gap-20">
        <dl className="space-y-7 text-lg">
          {[
            { label: "Email", value: s.email, href: `mailto:${s.email}` },
            { label: "Phone", value: s.phone, href: `tel:${s.phone.replace(/[^\d+]/g, "")}` },
            { label: "Address", value: s.address },
            { label: "Hours", value: s.hours },
          ]
            .filter((item) => item.value)
            .map((item) => (
              <div key={item.label}>
                <dt className="font-semibold">{item.label}</dt>
                <dd className="mt-1 max-w-sm break-words text-muted-foreground">
                  {item.href ? (
                    <a href={item.href} className="underline-offset-4 hover:underline">
                      {item.value}
                    </a>
                  ) : (
                    item.value
                  )}
                </dd>
              </div>
            ))}
        </dl>
        <ContactForm />
      </div>

      {/* FAQ */}
      <section className="mt-20 grid gap-8 lg:mt-28 lg:grid-cols-[1fr_1.3fr] lg:gap-20">
        <h2 className="display text-4xl sm:text-5xl">
          Common questions
        </h2>
        <Accordion type="single" collapsible>
          {faqs.map((f, i) => (
            <AccordionItem key={i} value={`faq-${i}`}>
              <AccordionTrigger className="text-left text-lg">
                {f.q}
              </AccordionTrigger>
              <AccordionContent className="text-base">{f.a}</AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </section>
    </div>
  );
}
