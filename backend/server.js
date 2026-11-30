require("dotenv").config();
const express = require("express");
const cors = require("cors");

const productsRouter = require("./src/routes/products");
const ordersRouter = require("./src/routes/orders");
const authRouter = require("./src/routes/auth");
const paymentRouter = require("./src/routes/payment");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors({ origin: process.env.FRONTEND_ORIGIN || "*" }));
app.use(express.json());

app.get("/api/health", (req, res) => {
  res.json({ statut: "ok", service: "PharmaVerte API" });
});

app.use("/api/products", productsRouter);
app.use("/api/orders", ordersRouter);
app.use("/api/auth", authRouter);
app.use("/api/payment", paymentRouter);

app.use((req, res) => {
  res.status(404).json({ erreur: "Route inconnue." });
});

app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ erreur: "Erreur interne du serveur." });
});

app.listen(PORT, () => {
  console.log(`✓ API PharmaVerte lancée sur http://localhost:${PORT}`);
  console.log(`  Mode paiement : ${process.env.WAVE_API_KEY ? "Wave (réel)" : "Simulation"}`);
});
