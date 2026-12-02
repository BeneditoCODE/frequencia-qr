import { Navigate, useParams } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import Loading from "../../components/ui/Loading";
import { guardarConvitePendente } from "../../components/shared/ConviteModal";

/** Recebe o link de convite: guarda o convite e leva o visitante ao login (ou ao sistema, se já entrou). */
export default function Convite() {
  const { token } = useParams();
  const { user, loading } = useAuth();

  if (loading) return <Loading full />;
  if (user?.papel === "professor") return <Navigate to="/professor" replace />;
  guardarConvitePendente(token);
  return <Navigate to={user ? "/aluno" : "/login"} replace />;
}
