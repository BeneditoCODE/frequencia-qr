import { request as http } from "./api";

const post = (path, body) => http(path, { method: "POST", body });

export const authApi = {
  login: (dados) => post("/auth/login", dados),
  register: (dados) => post("/auth/register", dados),
  me: () => http("/auth/me"),
  updateProfile: (dados) => http("/auth/me", { method: "PATCH", body: dados }),
  changePassword: (dados) =>
    http("/auth/password", { method: "PUT", body: dados }),
};

export const professorApi = {
  dashboard: () => http("/dashboard/professor"),
  criarDisciplina: (dados) => post("/disciplinas", dados),
  relatorio: (id) => http(`/disciplinas/${id}/relatorio`),
  alunosDisponiveis: (id) => http(`/disciplinas/${id}/alunos-disponiveis`),
  matricular: (id, email) => post(`/disciplinas/${id}/alunos`, { email }),
  desmatricular: (id, alunoId) =>
    http(`/disciplinas/${id}/alunos/${alunoId}`, { method: "DELETE" }),
  iniciarAula: (id, tema) => post(`/disciplinas/${id}/aulas`, { tema }),
  convite: (id) => http(`/disciplinas/${id}/convite`),
  gerarConvite: (id) => post(`/disciplinas/${id}/convite`),
  revogarConvite: (id) =>
    http(`/disciplinas/${id}/convite`, { method: "DELETE" }),
  qr: (id) => http(`/aulas/${id}/qr`),
  painel: (id) => http(`/aulas/${id}/painel`),
  encerrar: (id) => post(`/aulas/${id}/encerrar`),
  marcarPresenca: (id, alunoId, presente) =>
    post(`/aulas/${id}/presencas`, { aluno_id: alunoId, presente }),
};

export const alunoApi = {
  frequencia: () => http("/presenca/frequencia"),
  abertas: () => http("/presenca/abertas"),
  previa: (codigo) => post("/presenca/previa", { codigo }),
  registrar: (codigo) => post("/presenca", { codigo }),
  convite: (token) => http(`/convites/${token}`),
  aceitarConvite: (token) => post(`/convites/${token}/aceitar`),
};
