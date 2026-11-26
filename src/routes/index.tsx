import { createFileRoute } from "@tanstack/react-router";
import vanUrl from "@/assets/van-matheus-tur.webp";
import { Hero } from "@/components/home/Hero";
import { ServicesSection } from "@/components/home/ServicesSection";
import { ProcessSection } from "@/components/home/ProcessSection";
import { WhyUsSection } from "@/components/home/WhyUsSection";
import { DestinationsSection } from "@/components/home/DestinationsSection";
import { FaqSection, FAQ } from "@/components/home/FaqSection";
import { SimulationCTA } from "@/components/home/SimulationCTA";
import { SITE_URL, WHATSAPP_NUMBER } from "@/lib/site";

const TITLE = "Matheus Tur | Turismo e Transporte em Ubá MG";
const DESCRIPTION =
  "Matheus Tur: turismo, excursões e fretamento em Ubá, Minas Gerais. Viagens com segurança, conforto e pontualidade para MG, SP, RJ e ES. Simule sua viagem e peça orçamento pelo WhatsApp.";
const OG_IMAGE = `${SITE_URL}/og-matheus-tur.jpg`;

// Dados estruturados: ajudam o Google a mostrar a empresa em buscas locais
// ("van em Ubá", "excursão Ubá MG") e as perguntas frequentes como resultado rico.
const LOCAL_BUSINESS = {
  "@context": "https://schema.org",
  "@type": "TravelAgency",
  name: "Matheus Tur",
  description: DESCRIPTION,
  url: SITE_URL,
  image: OG_IMAGE,
  telephone: `+${WHATSAPP_NUMBER}`,
  address: {
    "@type": "PostalAddress",
    addressLocality: "Ubá",
    addressRegion: "MG",
    addressCountry: "BR",
  },
  areaServed: [
    "Minas Gerais",
    "São Paulo",
    "Rio de Janeiro",
    "Espírito Santo",
  ].map((name) => ({ "@type": "State", name })),
};

const FAQ_PAGE = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: FAQ.map((item) => ({
    "@type": "Question",
    name: item.q,
    acceptedAnswer: { "@type": "Answer", text: item.a },
  })),
};

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: TITLE },
      {
        property: "og:description",
        content:
          "Viagens, excursões e fretamento saindo de Ubá MG. Simule sua rota e receba o orçamento pelo WhatsApp.",
      },
      { property: "og:type", content: "website" },
      { property: "og:url", content: SITE_URL },
      { property: "og:locale", content: "pt_BR" },
      { property: "og:image", content: OG_IMAGE },
      { property: "og:image:width", content: "1200" },
      { property: "og:image:height", content: "630" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:image", content: OG_IMAGE },
    ],
    links: [{ rel: "canonical", href: `${SITE_URL}/` }],
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify(LOCAL_BUSINESS),
      },
      { type: "application/ld+json", children: JSON.stringify(FAQ_PAGE) },
    ],
  }),
  component: Index,
});

function Index() {
  return (
    <main>
      <Hero posterUrl={vanUrl} />
      <ServicesSection />
      <ProcessSection />
      <WhyUsSection vanImageUrl={vanUrl} />
      <DestinationsSection />
      <FaqSection />
      <SimulationCTA />
    </main>
  );
}
