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

export const authenticateAdmin = (
  req: Request,
  res: Response,
  next: NextFunction,
): void => {
  const authHeader = req.headers["authorization"] as string | undefined;
  if (!authHeader) {
    res.status(401).json({ error: "Missing Authorization header" });
    return
  }

  const token = authHeader.split(" ")[1];
  if (!token) {
    res.status(401).json({ error: "Invalid Authorization header" });
    return
  }

  const secret = process.env.JWT_SECRET;
  if (!secret) {
    res.status(500).json({ error: "Server configuration error" });
    return;
  }

  try {
    // Has to be casted through unknown as TS doesn't allow jwt and jwtpayload to string
    const payload = jwt.verify(token, secret) as unknown as {
      id: string
    };
    (req as any).user = payload;
    next();
  } catch {
    res.status(401).json({ error: "Invalid or expired token" });
  }
};
