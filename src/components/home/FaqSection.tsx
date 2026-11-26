import { Plus } from "lucide-react";
import { Reveal } from "@/components/Reveal";

/**
 * Perguntas frequentes. O mesmo conteúdo vira dados estruturados (FAQPage)
 * na rota "/", para aparecer como resultado rico no Google.
 */
export const FAQ = [
  {
    q: "Como faço um orçamento?",
    a: "Use a simulação do site: informe origem, destino, datas e número de passageiros. A quilometragem é calculada na hora e a simulação vai pronta para o nosso WhatsApp, onde combinamos o valor e os detalhes.",
  },
  {
    q: "De onde saem as viagens?",
    a: "Nossa garagem fica em Ubá, Minas Gerais. Se a sua viagem começa em outra cidade, o deslocamento da garagem até você entra na quilometragem; se começa em Ubá, esse trecho não é cobrado.",
  },
  {
    q: "Para quais lugares vocês viajam?",
    a: "Atendemos todo o Sudeste — Minas Gerais, São Paulo, Rio de Janeiro e Espírito Santo —, tanto capitais quanto litoral e interior.",
  },
  {
    q: "Que tipos de viagem vocês fazem?",
    a: "Excursões, fretamento contínuo para empresas, escolas e igrejas, transporte para eventos como casamentos e formaturas, e viagens personalizadas com origem e destino sob medida.",
  },
  {
    q: "O valor da simulação já é o preço final?",
    a: "A simulação mostra a quilometragem estimada da rota. O valor final é passado no WhatsApp, considerando datas, horários, tempo de espera e número de passageiros.",
  },
  {
    q: "Com quanta antecedência devo reservar?",
    a: "Quanto antes, melhor — principalmente em feriados e temporada de praia. Fale com a gente assim que tiver a data para garantir o veículo.",
  },
] as const;

export function FaqSection() {
  return (
    <section id="duvidas" className="border-t border-border bg-card">
      <div className="mx-auto grid max-w-6xl gap-12 px-4 py-20 sm:px-6 sm:py-28 lg:grid-cols-[1fr_1.6fr]">
        <Reveal>
          <p className="text-xs font-bold uppercase tracking-[0.35em] text-tur-green">
            Dúvidas frequentes
          </p>
          <h2 className="mt-3 text-3xl font-bold uppercase leading-[1.05] sm:text-4xl">
            Antes de viajar, tire suas dúvidas.
          </h2>
          <p className="mt-4 text-muted-foreground">
            Não achou o que procurava? Chame a gente no WhatsApp — respondemos
            rapidinho.
          </p>
        </Reveal>

        <Reveal delay={90}>
          <div className="divide-y divide-border border-y border-border">
            {FAQ.map((item) => (
              <details key={item.q} className="group py-1">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-4 text-left font-semibold uppercase tracking-wide transition-colors hover:text-tur-green [&::-webkit-details-marker]:hidden">
                  {item.q}
                  <Plus
                    className="size-5 shrink-0 text-tur-green transition-transform duration-300 group-open:rotate-45"
                    aria-hidden="true"
                  />
                </summary>
                <p className="pb-5 pr-8 text-muted-foreground">{item.a}</p>
              </details>
            ))}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
