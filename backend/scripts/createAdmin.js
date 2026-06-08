const bcrypt = require("bcrypt");
const pool = require("../src/db");

(async () => {
  const username = "admin";
  const password = "admin1234"; // change après test

  const hash = await bcrypt.hash(password, 10);

  await pool.query(
    "INSERT INTO admin_user (username, password_hash) VALUES (?, ?) ON DUPLICATE KEY UPDATE password_hash = VALUES(password_hash)",
    [username, hash]
  );

  console.log("Admin created/updated:", { username, password });
  process.exit(0);
})();
