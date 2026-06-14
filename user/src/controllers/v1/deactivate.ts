import type { Request, Response } from "express";

// This still needs to be implemented in authenticator.ts
import { verifyAdminToken } from "../../middlewares/authenticator.ts";

export async function deactivateHandler(req: Request, res: Response) {
  const token = req.headers.authorization.trim();
  if (!token) {
    return res.status(401).json({ error: "Missing Token" });
  }
}
