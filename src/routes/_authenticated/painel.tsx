import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useEffect, useMemo, useRef, useState } from "react";
import { Trash2 } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { getStateStyle } from "@/lib/cities";

export const Route = createFileRoute("/_authenticated/painel")({
  head: () => ({
    meta: [
      { title: "Painel de solicitações — Matheus Tur" },
      {
        name: "description",
        content:
          "Acompanhe as simulações de viagem enviadas pelo site da Matheus Tur.",
      },
      { property: "og:title", content: "Painel de solicitações — Matheus Tur" },
      {
        property: "og:description",
        content: "Solicitações de viagem recebidas pelo site.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: PainelPage,
});

type Solicitacao = {
  id: string;
  origem_cidade: string;
  origem_uf: string;
  destino_cidade: string;
  destino_uf: string;
  data_viagem: string | null;
  horario: string | null;
  data_volta: string | null;
  horario_volta: string | null;
  passageiros: number | null;
  km_total: number;
  status: string;
  created_at: string;
};

function formatDate(value: string | null) {
  if (!value) return "A combinar";
  const [y, m, d] = value.split("-");
  return `${d}/${m}/${y}`;
}

/** Minúsculas e sem acento, para a busca achar "uba" em "Ubá". */
function normaliza(texto: string) {
  return texto
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase();
}

const STATUS_OPTIONS = [
  { value: "novo", label: "Novo" },
  { value: "em_andamento", label: "Em andamento" },
  { value: "cancelado", label: "Cancelado" },
  { value: "concluido", label: "Concluído" },
];

const STATUS_CLASS: Record<string, string> = {
  novo: "border-silver/40 text-silver",
  em_andamento: "border-tur-green/60 text-tur-green",
  cancelado: "border-destructive/60 text-destructive",
  concluido: "border-border text-muted-foreground",
};

function PainelPage() {
  const navigate = useNavigate();
  const [confirmId, setConfirmId] = useState<string | null>(null);
  const [filtro, setFiltro] = useState<string>("todos");
  const [busca, setBusca] = useState("");
  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ["solicitacoes"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("solicitacoes")
        .select("*")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return (data ?? []) as Solicitacao[];
    },
  });

  const refetchRef = useRef(refetch);
  refetchRef.current = refetch;

  useEffect(() => {
    const channel = supabase
      .channel("solicitacoes-novas")
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "solicitacoes" },
        (payload) => {
          const nova = payload.new as Solicitacao;
          toast.success("Nova simulação recebida!", {
            description: `${nova.origem_cidade} (${nova.origem_uf}) → ${nova.destino_cidade} (${nova.destino_uf})`,
            duration: 10000,
          });
          refetchRef.current();
        },
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const contagem = useMemo(() => {
    const c: Record<string, number> = { todos: data?.length ?? 0 };
    for (const s of data ?? []) c[s.status] = (c[s.status] ?? 0) + 1;
    return c;
  }, [data]);

  const visiveis = useMemo(() => {
    const termo = normaliza(busca.trim());
    return (data ?? []).filter((s) => {
      if (filtro !== "todos" && s.status !== filtro) return false;
      if (!termo) return true;
      return normaliza(
        `${s.origem_cidade} ${s.origem_uf} ${s.destino_cidade} ${s.destino_uf}`,
      ).includes(termo);
    });
  }, [data, filtro, busca]);

  async function mudarStatus(id: string, status: string) {
    const { error } = await supabase
      .from("solicitacoes")
      .update({ status })
      .eq("id", id);
    if (error) {
      toast.error("Não foi possível atualizar a situação.");
      return;
    }
    toast.success("Situação atualizada.");
    refetch();
  }

  async function excluir(id: string) {
    const { error } = await supabase.from("solicitacoes").delete().eq("id", id);
    setConfirmId(null);
    if (error) {
      toast.error("Não foi possível excluir a solicitação.");
      return;
    }
    toast.success("Solicitação excluída.");
    refetch();
  }

  async function sair() {
    await supabase.auth.signOut();
    navigate({ to: "/auth" });
  }

  return (
    <main className="mx-auto max-w-6xl px-4 pb-12 pt-28">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.3em] text-tur-green">
            Área da equipe
          </p>
          <h1 className="mt-1 text-4xl font-bold uppercase">
            Solicitações de viagem
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Tudo que os clientes simularam e enviaram pelo WhatsApp aparece
            aqui.
          </p>
        </div>
        <div className="flex gap-2">
          <Link
            to="/frota"
            className="rounded-md bg-tur-green px-4 py-2 text-sm font-bold uppercase tracking-wide text-tur-green-foreground transition-transform hover:scale-[1.03]"
          >
            Controle de frota
          </Link>
          <button
            onClick={() => refetch()}
            className="rounded-md border border-silver/40 px-4 py-2 text-sm font-semibold uppercase tracking-wide text-silver hover:bg-silver/10"
          >
            Atualizar
          </button>
          <button
            onClick={sair}
            className="rounded-md border border-border px-4 py-2 text-sm font-semibold uppercase tracking-wide text-muted-foreground hover:text-foreground"
          >
            Sair
          </button>
        </div>
      </div>

      {isLoading && (
        <p className="mt-10 text-muted-foreground">
          Carregando solicitações...
        </p>
      )}
      {error && (
        <p className="mt-10 rounded-lg border border-destructive/40 bg-card p-4 text-sm text-muted-foreground">
          Não foi possível carregar as solicitações. Somente contas de
          administrador têm acesso a esta lista.
        </p>
      )}

      {data && data.length === 0 && (
        <p className="mt-10 rounded-lg border border-border bg-card p-6 text-muted-foreground">
          Nenhuma solicitação ainda. Assim que um cliente enviar uma simulação
          pelo site, ela aparece aqui.
        </p>
      )}

      {data && data.length > 0 && (
        <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div
            className="flex flex-wrap gap-2"
            role="group"
            aria-label="Filtrar por situação"
          >
            {[{ value: "todos", label: "Todas" }, ...STATUS_OPTIONS].map((o) => (
              <button
                key={o.value}
                type="button"
                onClick={() => setFiltro(o.value)}
                aria-pressed={filtro === o.value}
                className={`rounded-full border px-3 py-1.5 text-xs font-bold uppercase tracking-wide transition-colors ${
                  filtro === o.value
                    ? "border-tur-green bg-tur-green text-tur-green-foreground"
                    : "border-border text-muted-foreground hover:text-foreground"
                }`}
              >
                {o.label}{" "}
                <span className="opacity-70">({contagem[o.value] ?? 0})</span>
              </button>
            ))}
          </div>
          <input
            type="search"
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
            placeholder="Buscar cidade ou estado..."
            aria-label="Buscar solicitação por cidade ou estado"
            className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm outline-none placeholder:text-muted-foreground focus:border-tur-green sm:w-64"
          />
        </div>
      )}

      {data && data.length > 0 && visiveis.length === 0 && (
        <p className="mt-6 rounded-lg border border-border bg-card p-6 text-muted-foreground">
          Nenhuma solicitação com esse filtro.
        </p>
      )}

      {visiveis.length > 0 && (
        <div className="mt-4 overflow-x-auto rounded-xl border border-border bg-card">
          <table className="w-full min-w-[46rem] text-left text-sm">
            <thead className="border-b border-border text-xs uppercase tracking-widest text-muted-foreground">
              <tr>
                <th className="px-4 py-3">Recebido</th>
                <th className="px-4 py-3">Origem</th>
                <th className="px-4 py-3">Destino</th>
                <th className="px-4 py-3">Ida</th>
                <th className="px-4 py-3">Volta</th>
                <th className="px-4 py-3">Passageiros</th>
                <th className="px-4 py-3">Km total</th>
                <th className="px-4 py-3">Situação</th>
                <th className="px-4 py-3 text-right">Ações</th>
              </tr>
            </thead>
            <tbody>
              {visiveis.map((s) => {
                const oStyle = getStateStyle(s.origem_uf);
                const dStyle = getStateStyle(s.destino_uf);
                return (
                  <tr
                    key={s.id}
                    className="border-b border-border/60 last:border-0"
                  >
                    <td className="px-4 py-3 text-muted-foreground">
                      {new Date(s.created_at).toLocaleString("pt-BR")}
                    </td>
                    <td className="px-4 py-3">
                      <span className="font-semibold">{s.origem_cidade}</span>{" "}
                      <span
                        className="ml-1 rounded px-1.5 py-0.5 text-xs font-bold"
                        style={{
                          backgroundColor: oStyle.color,
                          color: oStyle.foreground,
                        }}
                      >
                        {s.origem_uf}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span className="font-semibold">{s.destino_cidade}</span>{" "}
                      <span
                        className="ml-1 rounded px-1.5 py-0.5 text-xs font-bold"
                        style={{
                          backgroundColor: dStyle.color,
                          color: dStyle.foreground,
                        }}
                      >
                        {s.destino_uf}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      {formatDate(s.data_viagem)}
                      <span className="block text-xs text-muted-foreground">
                        {s.horario || "horário a combinar"}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      {s.data_volta ? formatDate(s.data_volta) : "—"}
                      {s.data_volta && (
                        <span className="block text-xs text-muted-foreground">
                          {s.horario_volta || "horário a combinar"}
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3">{s.passageiros ?? "—"}</td>
                    <td className="px-4 py-3 font-bold text-tur-green">
                      ~{s.km_total} km
                    </td>
                    <td className="px-4 py-3">
                      <select
                        value={s.status}
                        onChange={(e) => mudarStatus(s.id, e.target.value)}
                        aria-label="Situação do frete"
                        className={`rounded-md border bg-background px-2 py-1 text-xs font-semibold uppercase tracking-wide ${
                          STATUS_CLASS[s.status] ?? "border-border"
                        }`}
                      >
                        {STATUS_OPTIONS.map((o) => (
                          <option key={o.value} value={o.value}>
                            {o.label}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="px-4 py-3 text-right">
                      {confirmId === s.id ? (
                        <div className="flex items-center justify-end gap-2">
                          <span className="text-xs text-muted-foreground">
                            Confirmar exclusão?
                          </span>
                          <button
                            onClick={() => excluir(s.id)}
                            className="rounded-md bg-destructive px-2 py-1 text-xs font-semibold uppercase text-destructive-foreground"
                          >
                            Sim
                          </button>
                          <button
                            onClick={() => setConfirmId(null)}
                            className="rounded-md border border-border px-2 py-1 text-xs font-semibold uppercase text-muted-foreground"
                          >
                            Não
                          </button>
                        </div>
                      ) : (
                        <button
                          onClick={() => setConfirmId(s.id)}
                          aria-label="Excluir solicitação"
                          title="Excluir solicitação"
                          className="rounded-md border border-border p-2 text-muted-foreground hover:border-destructive/60 hover:text-destructive"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </main>
  );
}
