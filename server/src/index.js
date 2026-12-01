import "dotenv/config";
import cors from "cors";
import express from "express";
import mongoose from "mongoose";
import recipesRouter from "./routes/recipes.js";

const app = express();
const port = Number(process.env.PORT) || 5000;

app.use(cors());
app.use(express.json({ limit: "1mb" }));

app.get("/api/health", (_req, res) => {
  res.json({ status: "ok" });
});

app.use("/api/recipes", recipesRouter);

app.use((req, res) => {
  res.status(404).json({ message: `Route not found: ${req.method} ${req.path}` });
});

app.use((error, _req, res, _next) => {
  if (error.name === "ValidationError" || error.name === "CastError") {
    return res.status(400).json({ message: error.message });
  }

  if (error instanceof SyntaxError && "body" in error) {
    return res.status(400).json({ message: "Invalid JSON request body" });
  }

  console.error(error);
  res.status(500).json({ message: "An unexpected server error occurred" });
});

try {
  await mongoose.connect(
    process.env.MONGO_URI || "mongodb://127.0.0.1:27017/recipe_book",
  );
  app.listen(port, () => {
    console.log(`Recipe API listening on http://localhost:${port}`);
  });
} catch (error) {
  console.error("Could not connect to MongoDB:", error.message);
  process.exitCode = 1;
}
