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
import dotenv from "dotenv";
import { config } from "dotenv";

dotenv.config();

const TEST_JWT_SECRET = process.env.TEST_JWT_SECRET;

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

  try {
    const payload = jwt.verify(token, process.env.ADMIN_JWT_SECRET) as {
      id: string;
    };
    req.user = payload;
    next();
  } catch (err) {
    res.status(401).json({ error: "Invalid or expired token" });
    return;
  }
};
