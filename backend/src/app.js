const express = require("express");
const cors = require("cors");
const session = require("express-session");

const healthRoutes = require("./routes/health.routes");
const productRoutes = require("./routes/product.routes");
const movementRoutes = require("./routes/movement.routes");
const authRoutes = require("./routes/auth.routes");

const app = express();

app.use(cors({
  origin: ["http://127.0.0.1:5500", "http://localhost:5500"],
  credentials: true
}));

app.use(express.json());

app.use(session({
  secret: "change_this_secret",
  resave: false,
  saveUninitialized: false,
  cookie: {
    httpOnly: true
  }
}));

app.use("/api", healthRoutes);
app.use("/api", authRoutes);
app.use("/api", productRoutes);
app.use("/api", movementRoutes);

app.listen(3000, () => {
  console.log("Server running on http://localhost:3000");
});
