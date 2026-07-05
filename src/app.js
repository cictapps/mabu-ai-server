import cors from "cors";
import express from "express";
import helmet from "helmet";
import { createChatRouter } from "./routes/chat.js";
import { createAchievementCardRouter } from "./routes/achievement-card.js";
import { landingPage, privacyPage, termsPage } from "./routes/pages.js";
import { errorHandler, notFound } from "./middleware/error-handler.js";
import { requestId } from "./middleware/request-id.js";

export function createApp({ config, mistralClient, authVerifier }) {
  const app = express();

  app.disable("x-powered-by");
  app.set("trust proxy", config.trustProxy);
  app.use(helmet());
  app.use(
    cors({
      origin:
        config.corsOrigin === "*"
          ? "*"
          : config.corsOrigin.split(",").map((origin) => origin.trim()),
    }),
  );
  app.use(requestId);
  app.use(express.json({ limit: "32kb" }));
  app.use(
    "/astryx/core",
    express.static("node_modules/@astryxdesign/core/src", { maxAge: "1h" }),
  );
  app.use(
    "/astryx/core",
    express.static("node_modules/@astryxdesign/core/dist", { maxAge: "1h" }),
  );
  app.use(
    "/astryx/theme-neutral",
    express.static("node_modules/@astryxdesign/theme-neutral/dist", {
      maxAge: "1h",
    }),
  );
  app.use(express.static("public", { maxAge: "1h" }));

  app.get("/", landingPage);
  app.get("/privacy", privacyPage);
  app.get("/terms", termsPage);
  app.get("/health", (_req, res) => {
    res.json({ status: "ok" });
  });
  app.get("/ready", (_req, res) => {
    const ready = Boolean(config.mistralApiKey);
    res.status(ready ? 200 : 503).json({
      status: ready ? "ready" : "not_ready",
    });
  });
  app.use(
    "/chat",
    createChatRouter({
      mistralClient,
      authVerifier,
      rateLimit: config.chatRateLimit,
      rateWindowMs: config.chatRateWindowMs,
      maxConcurrentChats: config.maxConcurrentChats,
      requestLimits: {
        maxMessageLength: config.maxMessageLength,
        maxHistoryItems: config.maxHistoryItems,
        maxPromptCharacters: config.maxPromptCharacters,
      },
    }),
  );
  app.use(
    "/achievements",
    createAchievementCardRouter({
      authVerifier,
      rateLimit: config.cardRateLimit,
      rateWindowMs: config.cardRateWindowMs,
    }),
  );

  app.use(notFound);
  app.use(errorHandler);
  return app;
}
