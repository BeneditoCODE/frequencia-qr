const fs = require("fs");
const path = require("path");
const { DatabaseSync } = require("node:sqlite");
const { DB_FILE } = require("../config");

fs.mkdirSync(path.dirname(DB_FILE), { recursive: true });
const db = new DatabaseSync(DB_FILE);
db.exec("PRAGMA foreign_keys=ON; PRAGMA journal_mode=WAL;");
db.exec(require("./schema"));
// Migrações para bancos criados antes destas colunas
try {
  db.exec("ALTER TABLE users ADD COLUMN foto TEXT");
} catch {
  /* coluna já existe */
}
try {
  db.exec("ALTER TABLE presencas ADD COLUMN manual INTEGER DEFAULT 0");
} catch {
  /* coluna já existe */
}

module.exports = db;
