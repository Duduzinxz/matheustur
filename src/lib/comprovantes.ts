import { supabase } from "@/integrations/supabase/client";

const BUCKET = "comprovantes";
/** Prefixo salvo em `despesas.comprovante_url` quando o arquivo está no Storage. */
const PREFIX = "storage:";

export const COMPROVANTE_ACCEPT =
  "image/jpeg,image/png,image/webp,image/heic,application/pdf";
export const COMPROVANTE_MAX_BYTES = 10 * 1024 * 1024;

/** Envia o arquivo para o bucket privado e devolve o valor a salvar na despesa. */
export async function enviarComprovante(file: File, veiculoId: string) {
  if (file.size > COMPROVANTE_MAX_BYTES) {
    throw new Error("O arquivo passa de 10 MB.");
  }
  const ext = file.name.includes(".")
    ? file.name.split(".").pop()!.toLowerCase()
    : "bin";
  const path = `${veiculoId}/${Date.now()}-${crypto.randomUUID()}.${ext}`;
  const { error } = await supabase.storage
    .from(BUCKET)
    .upload(path, file, { contentType: file.type || undefined });
  if (error) throw error;
  return `${PREFIX}${path}`;
}

/** Abre o comprovante: links antigos abrem direto; arquivos do Storage ganham um link temporário. */
export async function abrirComprovante(valor: string) {
  if (!valor.startsWith(PREFIX)) {
    window.open(valor, "_blank", "noopener,noreferrer");
    return;
  }
  // Abre a aba antes do await para o navegador não bloquear como pop-up.
  const aba = window.open("", "_blank");
  const { data, error } = await supabase.storage
    .from(BUCKET)
    .createSignedUrl(valor.slice(PREFIX.length), 60);
  if (error || !data) {
    aba?.close();
    throw error ?? new Error("Comprovante indisponível.");
  }
  if (aba) {
    aba.opener = null;
    aba.location.href = data.signedUrl;
  } else {
    window.location.href = data.signedUrl;
  }
}
