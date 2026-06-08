const mysql = require("mysql2/promise");

const pool = mysql.createPool({
  host: "localhost",
  user: "root",
  password: "", // XAMPP Mot de Passe Admin
  database: "fuel_stock",
  waitForConnections: true,
  connectionLimit: 10,
});

module.exports = pool;

