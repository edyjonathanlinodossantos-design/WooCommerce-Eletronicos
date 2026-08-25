require("dotenv").config();
const mysql = require("mysql2/promise");

const pool = mysql.createPool({
  host: "localhost",
  user: "root",
  password: "",
  database: "loja_virtual"
});

(async () => {
  try {
    const conn = await pool.getConnection();
    const [rows] = await conn.query("SELECT DATABASE() AS banco");
    console.log("Banco selecionado:", rows[0].banco);
    conn.release();
  } catch (err) {
    console.error(err);
  }
})();

module.exports = pool;
