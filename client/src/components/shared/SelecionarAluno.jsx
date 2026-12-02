import { useEffect, useMemo, useRef, useState } from "react";
import { Check, ChevronDown, Search } from "lucide-react";
import { useAsync } from "../../hooks/useAsync";
import { professorApi } from "../../services/endpoints";
import Avatar from "../ui/Avatar";

/**
 * Seletor estilizado com os alunos cadastrados que ainda não estão na disciplina.
 * O valor escolhido vai para um <input type="hidden">, assim o FormData do Modal o captura.
 */
export default function SelecionarAluno({ disciplinaId, name = "email" }) {
  const { data, loading, error } = useAsync(
    () => professorApi.alunosDisponiveis(disciplinaId),
    [disciplinaId],
  );
  const [aberto, setAberto] = useState(false);
  const [busca, setBusca] = useState("");
  const [escolhido, setEscolhido] = useState(null);
  const ref = useRef();

  useEffect(() => {
    if (!aberto) return undefined;
    const fechar = (e) => {
      if (!ref.current?.contains(e.target)) setAberto(false);
    };
    document.addEventListener("mousedown", fechar);
    return () => document.removeEventListener("mousedown", fechar);
  }, [aberto]);

  const alunos = useMemo(() => {
    const termo = busca.trim().toLowerCase();
    return (data ?? []).filter(
      (a) =>
        !termo ||
        a.nome.toLowerCase().includes(termo) ||
        a.email.toLowerCase().includes(termo),
    );
  }, [data, busca]);

  const escolher = (a) => {
    setEscolhido(a);
    setAberto(false);
    setBusca("");
  };

  return (
    <div className="aluno-select" ref={ref}>
      <input type="hidden" name={name} value={escolhido?.email ?? ""} />
      <button
        type="button"
        className={`aluno-trigger${aberto ? " open" : ""}`}
        aria-expanded={aberto}
        onClick={() => setAberto((o) => !o)}
      >
        {escolhido ? (
          <>
            <Avatar nome={escolhido.nome} size={36} />
            <span className="grow">
              <b>{escolhido.nome}</b>
              <small>{escolhido.email}</small>
            </span>
          </>
        ) : (
          <span className="aluno-placeholder grow">
            {loading ? "Carregando alunos…" : "Selecione um aluno"}
          </span>
        )}
        <ChevronDown className="icon-chip aluno-chevron" size={19} />
      </button>

      {aberto && (
        <div className="aluno-panel">
          {loading ? (
            <div className="aluno-empty">Carregando alunos…</div>
          ) : error ? (
            <div className="aluno-empty">{error}</div>
          ) : !data?.length ? (
            <div className="aluno-empty">
              Nenhum aluno disponível. Todos os alunos cadastrados já estão
              nesta disciplina.
            </div>
          ) : (
            <>
              <div className="aluno-search">
                <Search className="icon-chip" size={18} />
                <input
                  type="text"
                  placeholder="Buscar por nome ou e-mail"
                  value={busca}
                  onChange={(e) => setBusca(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") e.preventDefault();
                  }}
                  autoFocus
                />
              </div>
              <div className="aluno-list">
                {alunos.length ? (
                  alunos.map((a) => (
                    <button
                      type="button"
                      key={a.id}
                      className={`aluno-opt${escolhido?.id === a.id ? " on" : ""}`}
                      onClick={() => escolher(a)}
                    >
                      <Avatar nome={a.nome} size={36} />
                      <span className="aluno-opt-txt">
                        <b>{a.nome}</b>
                        <small>{a.email}</small>
                      </span>
                      {escolhido?.id === a.id && (
                        <Check className="icon-chip" size={18} />
                      )}
                    </button>
                  ))
                ) : (
                  <div className="aluno-empty">
                    Nenhum resultado para “{busca}”.
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}
