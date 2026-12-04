import express, { Router } from "express";
import { put, del } from "@vercel/blob";
import { prisma } from "../../lib/prisma"; // match the import used in workoutService.ts
import { requireAuth } from "../middleware/requireAuth";
 
export const profileRouter = Router();
profileRouter.use(requireAuth);
 
const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_BYTES = 4 * 1024 * 1024; // Vercel's request body limit is 4.5 MB
 
const profileSelect = {
  id: true,
  fullName: true,
  email: true,
  bio: true,
  age: true,
  profilePicUrl: true,
  createdAt: true,
  _count: { select: { followers: true, following: true } },
} as const;
 
function shape(u: {
  id: string; fullName: string; email: string; bio: string | null; age: number | null;
  profilePicUrl: string | null; createdAt: Date;
  _count: { followers: number; following: number };
}) {
  const { _count, ...rest } = u;
  return { ...rest, followerCount: _count.followers, followingCount: _count.following };
}
 
// GET /api/profile
profileRouter.get("/", async (_req, res) => {
  const user = await prisma.user.findUnique({
    where: { id: res.locals.userId },
    select: profileSelect,
  });
  if (!user) return res.status(404).json({ error: "User not found" });
  res.json({ user: shape(user) });
});
 
// PATCH /api/profile  { fullName?, bio?, age? }
profileRouter.patch("/", async (req, res) => {
  const { fullName, bio, age } = req.body ?? {};
  const data: { fullName?: string; bio?: string | null; age?: number | null } = {};
 
  if (fullName !== undefined) {
    if (typeof fullName !== "string" || !fullName.trim() || fullName.trim().length > 80)
      return res.status(400).json({ error: "Name must be 1-80 characters" });
    data.fullName = fullName.trim();
  }
  if (bio !== undefined) {
    if (bio !== null && (typeof bio !== "string" || bio.length > 300))
      return res.status(400).json({ error: "Bio must be 300 characters or fewer" });
    data.bio = bio?.trim() || null;
  }
  if (age !== undefined) {
    if (age !== null && (!Number.isInteger(age) || age < 13 || age > 120))
      return res.status(400).json({ error: "Enter a valid age" });
    data.age = age;
  }
 
  const user = await prisma.user.update({
    where: { id: res.locals.userId },
    data,
    select: profileSelect,
  });
  res.json({ user: shape(user) });
});
 
// POST /api/profile/avatar  -- body is the raw image bytes, Content-Type is the image type
profileRouter.post(
  "/avatar",
  express.raw({ type: ALLOWED_TYPES, limit: MAX_BYTES }),
  async (req, res) => {
    const type = req.headers["content-type"]?.split(";")[0] ?? "";
    if (!ALLOWED_TYPES.includes(type) || !Buffer.isBuffer(req.body) || req.body.length === 0)
      return res.status(400).json({ error: "Upload a JPEG, PNG or WebP image (max 4 MB)" });
 
    const userId: string = res.locals.userId;
    const existing = await prisma.user.findUnique({
      where: { id: userId },
      select: { profilePicUrl: true },
    });
 
    const ext = type === "image/png" ? "png" : type === "image/webp" ? "webp" : "jpg";
    const blob = await put(`avatars/${userId}.${ext}`, req.body, {
      access: "public",
      contentType: type,
      addRandomSuffix: true, // new URL each time so browsers never show a stale pfp
    });
 
    const user = await prisma.user.update({
      where: { id: userId },
      data: { profilePicUrl: blob.url },
      select: profileSelect,
    });
 
    if (existing?.profilePicUrl?.includes("blob.vercel-storage.com")) {
      await del(existing.profilePicUrl).catch(() => {}); // old file cleanup is best-effort
    }
    res.json({ user: shape(user) });
  },
);
 
// DELETE /api/profile/avatar
profileRouter.delete("/avatar", async (_req, res) => {
  const userId: string = res.locals.userId;
  const existing = await prisma.user.findUnique({
    where: { id: userId },
    select: { profilePicUrl: true },
  });
  const user = await prisma.user.update({
    where: { id: userId },
    data: { profilePicUrl: null },
    select: profileSelect,
  });
  if (existing?.profilePicUrl?.includes("blob.vercel-storage.com")) {
    await del(existing.profilePicUrl).catch(() => {});
  }
  res.json({ user: shape(user) });
});
 
