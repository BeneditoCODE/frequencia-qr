const crypto = require('crypto');
const db = require('../../db');
const { fail } = require('../../utils/errors');
const { doProfessor } = require('../disciplinas/disciplinas.service');

const buscar = token => db.prepare(
  `SELECT c.token, d.id disciplina_id, d.nome disciplina, d.sala, d.horario, p.nome professor
   FROM convites c
   JOIN disciplinas d ON d.id=c.disciplina_id
   JOIN users p ON p.id=d.professor_id
   WHERE c.token=?`
).get(String(token || ''));

/* ---- Professor ---- */

/** Link ativo da disciplina (ou null). */
exports.atual = (disciplinaId, professorId) => {
  doProfessor(disciplinaId, professorId);
  const c = db.prepare('SELECT token FROM convites WHERE disciplina_id=? ORDER BY criado_em DESC LIMIT 1').get(disciplinaId);
  return { token: c?.token ?? null };
};

/** Gera um novo link e invalida os anteriores. */
exports.gerar = (disciplinaId, professorId) => {
  doProfessor(disciplinaId, professorId);
  db.prepare('DELETE FROM convites WHERE disciplina_id=?').run(disciplinaId);
  const token = crypto.randomBytes(16).toString('base64url');
  db.prepare('INSERT INTO convites(token,disciplina_id) VALUES(?,?)').run(token, disciplinaId);
  return { token };
};

/** Desativa o link atual. */
exports.revogar = (disciplinaId, professorId) => {
  doProfessor(disciplinaId, professorId);
  db.prepare('DELETE FROM convites WHERE disciplina_id=?').run(disciplinaId);
  return { ok: true };
};

/* ---- Aluno ---- */

/** Dados do convite para exibir ao aluno. */
exports.consultar = (token, aluno) => {
  const c = buscar(token) || fail('Convite inválido ou expirado.', 404);
  const ja = !!db.prepare('SELECT 1 FROM matriculas WHERE disciplina_id=? AND aluno_id=?').get(c.disciplina_id, aluno.id);
  return { disciplina: c.disciplina, sala: c.sala, horario: c.horario, professor: c.professor, ja_matriculado: ja };
};

/** Aluno aceita o convite e é matriculado. */
exports.aceitar = (token, aluno) => {
  const c = buscar(token) || fail('Convite inválido ou expirado.', 404);
  db.prepare('INSERT OR IGNORE INTO matriculas(disciplina_id,aluno_id) VALUES(?,?)').run(c.disciplina_id, aluno.id);
  return { ok: true, disciplina: c.disciplina };
};