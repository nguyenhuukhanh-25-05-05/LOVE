import type { NextFunction, Request, Response } from "express";
import type { User } from "@prisma/client";
import jwt from "jsonwebtoken";
import { env } from "../config.js";
import { prisma } from "../db.js";

export type AuthenticatedRequest = Request & {
  user: User;
};

export async function requireAdmin(req: Request, res: Response, next: NextFunction) {
  const token = req.headers.authorization?.split(" ")[1];
  if (!token) {
    return res.status(401).json({ message: "Unauthorized" });
  }

  try {
    const decoded = jwt.verify(token, env.jwtSecret) as { id: string };
    const user = await prisma.user.findUnique({ where: { id: decoded.id } });
    if (!user) {
      return res.status(401).json({ message: 'Không tìm thấy người dùng' });
    }
    if (user.role !== "admin") {
      return res.status(403).json({ message: 'Bị cấm: chỉ quản trị viên' });
    }

    (req as AuthenticatedRequest).user = user;
    next();
  } catch {
    res.status(401).json({ message: 'Phiên đăng nhập không hợp lệ' });
  }
}

export async function authenticate(req: Request, res: Response, next: NextFunction) {
  return authenticateToken(req.headers.authorization?.split(" ")[1], req, res, next);
}

const mediaCookie = "sweet_love_media";
const mediaCookieOptions = { httpOnly: true, secure: true, sameSite: "lax", path: "/api/media" } as const;

export function setMediaSession(res: Response, token: string) {
  if (env.privateMedia) res.cookie(mediaCookie, token, mediaCookieOptions);
}

export function clearMediaSession(res: Response) {
  res.clearCookie(mediaCookie, mediaCookieOptions);
}

export function authenticateMedia(req: Request, res: Response, next: NextFunction) {
  const prefix = `${mediaCookie}=`;
  const token = req.headers.cookie?.split(";").map((value) => value.trim())
    .find((value) => value.startsWith(prefix))?.slice(prefix.length);
  return authenticateToken(token, req, res, next);
}

async function authenticateToken(token: string | undefined, req: Request, res: Response, next: NextFunction) {
  if (!token) {
    return res.status(401).json({ message: "Unauthorized" });
  }

  try {
    const decoded = jwt.verify(token, env.jwtSecret) as { id: string };
    const user = await prisma.user.findUnique({ where: { id: decoded.id } });
    if (!user) {
      return res.status(401).json({ message: 'Không tìm thấy người dùng' });
    }

    (req as AuthenticatedRequest).user = user;
    next();
  } catch {
    res.status(401).json({ message: 'Phiên đăng nhập không hợp lệ' });
  }
}
