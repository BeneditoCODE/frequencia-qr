import { UserCheck, UserX } from "lucide-react";

/** Botão para marcar ou desmarcar manualmente a presença de um aluno. */
export default function AlternarPresenca({ aluno, onAlternar, salvando }) {
  const marcar = !aluno.presente;
  const Icon = marcar ? UserCheck : UserX;
  const titulo = marcar ? "Marcar presença" : "Marcar falta";
  return (
    <button
      type="button"
      className={`presenca-toggle${marcar ? "" : " desmarcar"}`}
      title={titulo}
      aria-label={`${titulo}: ${aluno.nome}`}
      disabled={salvando}
      onClick={() => onAlternar(aluno)}
    >
      <Icon size={18} />
    </button>
  );
}
