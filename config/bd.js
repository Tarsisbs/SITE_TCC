require("dotenv").config();
const mysql = require("mysql2");

const bd = mysql.createConnection({
    host: process.env.HOST,
    port: process.env.PORT,
    user: process.env.USER,
    password: process.env.PASSWORD,
    database: process.env.DATABASE
});

bd.connect((err) => {
  if (err) {
    console.error("❌ Erro ao conectar ao banco de dados:", err);
  } else {
    console.log("✅ Conectado ao banco de dados com sucesso!");
  }
});

module.exports = bd;