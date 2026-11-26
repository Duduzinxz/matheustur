/** Dados fixos da empresa, usados no site inteiro. */
export const SITE_URL = "https://matheusturviagens.vercel.app";
export const WHATSAPP_NUMBER = "5532999036855";
export const TELEFONE_EXIBICAO = "(32) 99903-6855";

export function whatsappLink(text: string) {
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`;
}
