import { Router } from "express";
import { rateLimit } from "express-rate-limit";
import { ValidationError, CardRenderError, RendererError } from "../errors.js";
import { createSupabaseAuth } from "../middleware/supabase-auth.js";
import {
  renderAchievementCard,
  resolveDefaultLogoPath,
} from "../services/achievement-card-renderer.js";

const DEFAULT_XP_PER_LEVEL = 50;
const DEFAULT_MAX_LEVEL = 10;
const CARD_WIDTH = 1080;
const CARD_HEIGHT = 1080;
const MAX_LABEL_LENGTH = 80;
const MAX_INT = 1_000_000;

function isNonEmptyString(value) {
  return typeof value === "string" && value.trim().length > 0;
}

function parseNonNegativeInt(value, fieldName) {
  if (typeof value !== "number" || !Number.isInteger(value) || value < 0 || value > MAX_INT) {
    throw new ValidationError(`${fieldName} must be a non-negative integer`);
  }
  return value;
}

function parsePositiveInt(value, fieldName, fallback) {
  if (value === undefined || value === null) return fallback;
  if (typeof value !== "number" || !Number.isInteger(value) || value < 1 || value > MAX_INT) {
    throw new ValidationError(`${fieldName} must be a positive integer`);
  }
  return value;
}

export function parseAchievementCardRequest(body) {
  if (!body || typeof body !== "object") {
    throw new ValidationError("request body must be an object");
  }
  const {
    level,
    totalXp,
    streak,
    journeysCompleted,
    milestoneLabel,
    tierLabel,
    nextMilestone,
    xpPerLevel,
    maxLevel,
  } = body;

  if (typeof level !== "number" || !Number.isInteger(level)) {
    throw new ValidationError("level must be an integer");
  }
  const resolvedMaxLevel = parsePositiveInt(maxLevel, "maxLevel", DEFAULT_MAX_LEVEL);
  if (level < 1 || level > resolvedMaxLevel) {
    throw new ValidationError(
      `level must be between 1 and maxLevel (${resolvedMaxLevel})`,
    );
  }
  const total = parseNonNegativeInt(totalXp, "totalXp");
  const streakValue = parseNonNegativeInt(streak, "streak");
  const journeys = parseNonNegativeInt(journeysCompleted, "journeysCompleted");

  let milestone;
  if (milestoneLabel === undefined || milestoneLabel === null) {
    milestone = null;
  } else if (!isNonEmptyString(milestoneLabel)) {
    throw new ValidationError("milestoneLabel must be a non-empty string or null");
  } else if (milestoneLabel.length > MAX_LABEL_LENGTH) {
    throw new ValidationError(`milestoneLabel must be at most ${MAX_LABEL_LENGTH} characters`);
  } else {
    milestone = milestoneLabel.trim();
  }

  let tier;
  if (tierLabel === undefined || tierLabel === null) {
    tier = null;
  } else if (!isNonEmptyString(tierLabel)) {
    throw new ValidationError("tierLabel must be a non-empty string or null");
  } else if (tierLabel.length > MAX_LABEL_LENGTH) {
    throw new ValidationError(`tierLabel must be at most ${MAX_LABEL_LENGTH} characters`);
  } else {
    tier = tierLabel.trim();
  }

  let next;
  if (nextMilestone === undefined || nextMilestone === null) {
    next = null;
  } else if (typeof nextMilestone !== "object") {
    throw new ValidationError("nextMilestone must be an object or null");
  } else {
    const { label, hint } = nextMilestone;
    if (!isNonEmptyString(label) || !isNonEmptyString(hint)) {
      throw new ValidationError("nextMilestone.label and nextMilestone.hint must be non-empty strings");
    }
    if (label.length > MAX_LABEL_LENGTH || hint.length > MAX_LABEL_LENGTH) {
      throw new ValidationError(`nextMilestone fields must be at most ${MAX_LABEL_LENGTH} characters`);
    }
    next = { label: label.trim(), hint: hint.trim() };
  }

  const resolvedXpPerLevel = parsePositiveInt(xpPerLevel, "xpPerLevel", DEFAULT_XP_PER_LEVEL);

  return {
    level,
    totalXp: total,
    streak: streakValue,
    journeysCompleted: journeys,
    milestoneLabel: milestone,
    tierLabel: tier,
    nextMilestone: next,
    xpPerLevel: resolvedXpPerLevel,
    maxLevel: resolvedMaxLevel,
  };
}

export function createAchievementCardHandler({ logoPath } = {}) {
  return async function achievementCardHandler(req, res) {
    const payload = parseAchievementCardRequest(req.body);
    res.set("Cache-Control", "no-store");
    let buffer;
    try {
      buffer = await renderAchievementCard(payload, { logoPath });
    } catch (error) {
      if (error instanceof RendererError || error instanceof CardRenderError) {
        throw error;
      }
      console.error(`[${req.id}] card renderer crashed`, error);
      throw new CardRenderError();
    }
    const imageBase64 = buffer.toString("base64");
    return res.json({
      imageBase64,
      mimeType: "image/png",
      width: CARD_WIDTH,
      height: CARD_HEIGHT,
    });
  };
}

export function createAchievementCardRouter({
  authVerifier,
  rateLimit: requestLimit = 10,
  rateWindowMs = 60_000,
  logoPath,
}) {
  const router = Router();
  const ipLimiter = rateLimit({
    windowMs: rateWindowMs,
    limit: requestLimit,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    message: {
      error: {
        code: "RATE_LIMITED",
        message: "Too many card requests. Please try again shortly.",
      },
    },
  });
  const userLimiter = rateLimit({
    windowMs: rateWindowMs,
    limit: requestLimit,
    keyGenerator: (req) => req.auth.userId,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    message: {
      error: {
        code: "RATE_LIMITED",
        message: "Too many card requests. Please try again shortly.",
      },
    },
  });

  router.post(
    "/card",
    ipLimiter,
    createSupabaseAuth(authVerifier),
    userLimiter,
    createAchievementCardHandler({
      logoPath: logoPath ?? resolveDefaultLogoPath(),
    }),
  );

  return router;
}
