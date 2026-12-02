import { useEffect, useState } from "react";
import { Check, UserPlus } from "lucide-react";
import { alunoApi } from "../../services/endpoints";
import Button from "../ui/Button";
import { useToast } from "../ui/Toast";

const CHAVE = "frequencia.convite";
const SEGUNDOS_ATE_RECUSAR = 3;

export const guardarConvitePendente = (token) =>
  localStorage.setItem(CHAVE, token);
export const temConvitePendente = () => !!localStorage.getItem(CHAVE);
const esquecerConvite = () => localStorage.removeItem(CHAVE);

/** Aviso exibido na tela de login/cadastro quando há um convite aguardando. */
export function ConviteAviso() {
  return (
    <div className="convite-aviso">
      <UserPlus className="icon-chip" size={19} />
      <span>
        Você recebeu um convite para uma turma. Entre ou cadastre-se para
        aceitá-lo.
      </span>
    </div>
  );
}

/**
 * Convite recebido pelo link. Aparece ao entrar no sistema e só fecha ao aceitar ou recusar.
 * O botão "Recusar" só surge depois da contagem regressiva.
 */
export default function ConviteModal({ onAceito }) {
  const [token] = useState(() => localStorage.getItem(CHAVE));
  const [convite, setConvite] = useState(null);
  const [segundos, setSegundos] = useState(SEGUNDOS_ATE_RECUSAR);
  const [busy, setBusy] = useState(false);
  const [erro, setErro] = useState("");
  const toast = useToast();

  useEffect(() => {
    if (!token) return;
    alunoApi
      .convite(token)
      .then((dados) => {
        if (dados.ja_matriculado) esquecerConvite();
        else setConvite(dados);
      })
      .catch(esquecerConvite); // convite inválido/expirado: descarta
  }, [token]);

  useEffect(() => {
    if (!convite || segundos === 0) return undefined;
    const id = setTimeout(() => setSegundos((s) => s - 1), 1000);
    return () => clearTimeout(id);
  }, [convite, segundos]);

  if (!convite) return null;

  async function aceitar() {
    setBusy(true);
    setErro("");
    try {
      const r = await alunoApi.aceitarConvite(token);
      esquecerConvite();
      setConvite(null);
      toast(`Você entrou na turma ${r.disciplina}`);
      onAceito?.();
    } catch (e) {
      setErro(e.message);
      setBusy(false);
    }
  }

  function recusar() {
    esquecerConvite();
    setConvite(null);
  }

  return (
    <div className="overlay">
      <div
        className="dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="convite-titulo"
      >
        <div className="dialog-head">
          <span className="dialog-icon">
            <UserPlus size={24} />
          </span>
          <h3 id="convite-titulo">Convite para uma turma</h3>
          <p>Prof. {convite.professor} convidou você para esta disciplina.</p>
        </div>
        <div className="dialog-body">
          <div className="convite-card">
            <b>{convite.disciplina}</b>
            <span>
              {[convite.sala, convite.horario].filter(Boolean).join(" · ") ||
                "Sala e horário não informados"}
            </span>
          </div>
          {erro && (
            <div className="form-error" role="alert">
              {erro}
            </div>
          )}
          <div className="dialog-actions">
            {segundos === 0 ? (
              <Button
                variant="secondary"
                size="sm"
                onClick={recusar}
                disabled={busy}
              >
                Recusar
              </Button>
            ) : (
              <span className="convite-countdown">
                Recusar disponível em {segundos}s
              </span>
            )}
            <Button size="sm" icon={Check} onClick={aceitar} disabled={busy}>
              Aceitar convite
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
