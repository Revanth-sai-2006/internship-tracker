import express from "express";
import cors from "cors";
import morgan from "morgan";
import healthRoutes from "./routes/health.js";
import applicationRoutes from "./routes/applications.js";
import { notFound, errorHandler } from "./middleware/errorHandler.js";

// The Express app is built here and exported without listening,
// so tests can import it with Supertest.
const app = express();

app.use(cors({ origin: process.env.CLIENT_ORIGIN || "*" }));
app.use(express.json({ limit: "100kb" }));
if (process.env.NODE_ENV !== "test") app.use(morgan("dev"));

app.use("/api/health", healthRoutes);
app.use("/api/applications", applicationRoutes);

app.use(notFound);
app.use(errorHandler);

export default app;
