import express from "express";
import cors from "cors";
import { initializeDatabase } from "./db/schema";
import adsRouter from "./routes/ads";
import aiRouter from "./routes/ai";

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json({ limit: "10mb" }));

// Routes
app.use("/api/ads", adsRouter);
app.use("/api/ai", aiRouter);

// Health check
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});

// Error handling middleware
app.use(
  (
    err: Error,
    req: express.Request,
    res: express.Response,
    next: express.NextFunction,
  ) => {
    console.error("Unhandled error:", err);
    res.status(500).json({ error: "Internal server error" });
  },
);

// Initialize database and start server
async function start() {
  try {
    await initializeDatabase();
    console.log("Database initialized");

    app.listen(PORT, () => {
      console.log(`Ad CMS Backend running on http://localhost:${PORT}`);
      console.log(`API endpoints:`);
      console.log(`  GET    /api/ads          - List all ads`);
      console.log(`  POST   /api/ads          - Create new ad`);
      console.log(`  GET    /api/ads/:id      - Get ad by ID`);
      console.log(`  PUT    /api/ads/:id      - Update ad`);
      console.log(`  DELETE /api/ads/:id      - Delete ad`);
      console.log(`  POST   /api/ai/parse-email - Parse email with AI`);
      console.log(`  GET    /api/ai/settings  - Get settings`);
      console.log(`  PUT    /api/ai/settings  - Update settings`);
    });
  } catch (error) {
    console.error("Failed to start server:", error);
    process.exit(1);
  }
}

start();
