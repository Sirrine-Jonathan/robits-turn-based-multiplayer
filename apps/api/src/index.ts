import dotenv from "dotenv";
dotenv.config();

import express from "express";
import cors from "cors";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import { createServer } from "http";
import { Server } from "socket.io";
import path from "path";

import { authRoutes } from "./routes/auth";
import { userRoutes } from "./routes/users";
import { gameRoutes } from "./routes/games";
import { friendRoutes } from "./routes/friends";
import { notificationRoutes } from "./routes/notifications";
import { testRoutes } from "./routes/test";
import { errorHandler } from "./middleware/error-handler";
import { setupSocketHandlers } from "./socket/handlers";
import { startTurnReminderService } from "./services/turnReminders";

const app = express();
const server = createServer(app);
const io = new Server(server, {
  cors: {
    origin: process.env.CLIENT_URL || "http://localhost:5173",
    methods: ["GET", "POST"],
  },
});

// Security middleware
app.use(
  helmet({
    contentSecurityPolicy:
      process.env.NODE_ENV === "production" ? undefined : false,
  })
);

app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:5173",
    credentials: true,
  })
);

// Trust proxy for Heroku
app.set("trust proxy", 1);

// Rate limiting (disabled in development)
if (process.env.NODE_ENV === "production") {
  const limiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 500, // limit each IP to 500 requests per windowMs (increased from 100)
    message: "Too many requests from this IP, please try again later.",
  });
  app.use(limiter);
}

// Body parsing
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true }));

// Health check
app.get("/health", (req, res) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});

// API Routes
app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/games", gameRoutes);
app.use("/api/friends", friendRoutes);
app.use("/api/notifications", notificationRoutes);

// Test routes (only available in development/test)
if (process.env.NODE_ENV !== "production") {
  app.use("/api/test", testRoutes);
  console.log("🧪 Test routes enabled (development mode)");
}

// Serve static files in production
if (process.env.NODE_ENV === "production") {
  const publicPath = path.join(__dirname, "public");

  // Explicit handler for JS files to ensure correct MIME type
  app.get("/assets/*.js", (req, res) => {
    const filePath = path.join(publicPath, req.path);
    console.log(
      "🔍 JS file requested:",
      req.path,
      "exists:",
      require("fs").existsSync(filePath)
    );
    if (require("fs").existsSync(filePath)) {
      res.setHeader("Content-Type", "application/javascript");
      res.sendFile(filePath);
    } else {
      res.status(404).send("JS file not found: " + req.path);
    }
  });

  app.use(
    express.static(publicPath, {
      setHeaders: (res, path) => {
        console.log("📄 Serving static file:", path);
        if (path.endsWith(".js")) {
          res.setHeader("Content-Type", "application/javascript");
        }
      },
    })
  );

  // Catch-all handler for SPA routing (must be last)
  app.get("*", (req, res) => {
    res.sendFile(path.join(__dirname, "public", "index.html"));
  });
}

// Socket.IO setup
setupSocketHandlers(io);

// Error handling
app.use(errorHandler);

const PORT = process.env.PORT || 3001;

server.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(
    `📱 Client URL: ${process.env.CLIENT_URL || "http://localhost:5173"}`
  );

  // Start background services
  startTurnReminderService();
});
