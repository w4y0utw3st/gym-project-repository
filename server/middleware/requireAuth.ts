import type { Request, Response, NextFunction } from "express";
import { SESSION_COOKIE, getUserFromSessionToken } from "../../lib/auth";

export async function requireAuth(req: Request, res: Response, next: NextFunction) {
  const user = await getUserFromSessionToken(req.cookies?.[SESSION_COOKIE]);

  if (!user) {
    return res.status(401).json({ error: "Not signed in" });
  }

  res.locals.userId = user.id;
  next();
}