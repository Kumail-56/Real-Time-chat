import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import dotenv from "dotenv";
import http from "http";

import { connectDB } from "./config/db.js";
import { initSocket } from "./sockets/index.js";
import { apiLimiter } from "./middleware/rateLimiter.js";
import routes from "./routes/index.js";

dotenv.config();

const app = express();
const server = http.createServer(app);

app.use(helmet());
app.use(cors({ origin: process.env.CLIENT_URL, credentials: true }));
app.use(express.json({ limit: "10mb" }));
app.use(morgan("dev"));
app.use("/api", apiLimiter);

app.get("/health", (req, res) => res.json({ status: "ok" }));
app.use("/api", routes);

app.use((err, req, res, next) => {
  console.error(err);
  res.status(err.status || 500).json({ message: err.message || "Server error" });
});

const io = initSocket(server);
app.set("io", io);
app.use((req, res, next) => {
  req.io = io;
  next();
});

const PORT = process.env.PORT || 5000;

connectDB().then(() => {
  server.listen(PORT, () => console.log(`✓ Server running on port ${PORT}`));
});
