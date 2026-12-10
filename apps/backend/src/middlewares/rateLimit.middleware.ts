import { rateLimit } from "express-rate-limit";

export const aiRateLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minut
  limit: 3, // Max 3 anrop per IP och minut
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: {
    message: "För många förfrågningar. Försök igen om en stund.",
  },
});
