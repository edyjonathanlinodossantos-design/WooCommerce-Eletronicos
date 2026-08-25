require("dotenv").config();

const mysql = require("mysql2/promise");

const pool = mysql.createPool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  port: Number(process.env.DB_PORT || 3306)
});

(async () => {
  try {
    const conn = await pool.getConnection();

    const [rows] = await conn.query(
      "SELECT DATABASE() AS banco"
    );

    console.log(
      "Banco selecionado:",
      rows[0].banco
    );

    conn.release();

  } catch (err) {

    console.error(
      "Erro ao conectar ao banco:",
      err
    );

  }
})();

module.exports = pool;
