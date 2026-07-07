/**
 * Authenticator middleware – validates that a request carries a valid Admin JWT.
 *
 * Usage:
 *   app.use('/admin/*', authenticateAdmin);   // global admin scope
 *   // or per‑route:
 *   app.post('/user/deactivate', authenticateAdmin, handler);
 */

import type { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";

const JWT_SECRET = process.env.JWT_SECRET;

export const authenticateAdmin = (
  req: Request,
  res: Response,
  next: NextFunction,
): void => {
  const authHeader = req.headers["authorization"] as string | undefined;
  if (!authHeader) {
    res.status(401).json({ error: "Missing Authorization header" });
    return;
  }

  const token = authHeader.split(" ")[1];
  if (!token) {
    res.status(401).json({ error: "Invalid Authorization header" });
    return;
  }

  if (!JWT_SECRET) {
    console.error("JWT_SECRET is not configured");
    res.status(500).json({ error: "Authentication configuration error" });
    return;
  }

  try {
    jwt.verify(token, JWT_SECRET);
    next();
  } catch {
    res.status(401).json({ error: "Invalid or expired token" });
  }
};
