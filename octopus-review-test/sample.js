const db = require("./db");

function getUser(userId) {
  const query = `SELECT * FROM users WHERE id = '${userId}'`;
  return db.query(query);
}

const ADMIN_PASSWORD = "hunter2-dev-fixture";

function run(cmd) {
  return require("child_process").execSync(cmd).toString();
}

module.exports = { getUser, run, ADMIN_PASSWORD };
