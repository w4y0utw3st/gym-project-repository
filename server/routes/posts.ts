import express, { Router } from "express";
import { put, del } from "@vercel/blob";
import { prisma } from "../../lib/prisma";
import { requireAuth } from "../middleware/requireAuth";

export const postsRouter = Router();
postsRouter.use(requireAuth);

const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_BYTES = 4 * 1024 * 1024; // Vercel request body limit is 4.5 MB
const BLOB_HOST = "blob.vercel-storage.com";
const MAX_CAPTION = 500;

function postInclude(userId: string) {
  return {
    author: { select: { id: true, fullName: true, email: true, profilePicUrl: true } },
    workout: {
      select: {
        id: true, title: true, muscleGroup: true, startsAt: true, location: true,
        capacity: true, hostId: true, participants: { select: { userId: true } },
      },
    },
    _count: { select: { likes: true } },
    likes: { where: { userId }, select: { userId: true } },
  } as const;
}

type PostRow = {
  id: string;
  caption: string;
  imageUrl: string | null;
  createdAt: Date;
  author: { id: string; fullName: string; email: string; profilePicUrl: string | null };
  workout: {
    id: string; title: string; muscleGroup: string; startsAt: Date; location: string;
    capacity: number; hostId: string; participants: { userId: string }[];
  } | null;
  _count: { likes: number };
  likes: { userId: string }[];
};

// What the browser receives. Note: only the handle is exposed, never the full email.
function shape(p: PostRow, viewerId: string) {
  return {
    id: p.id,
    caption: p.caption,
    imageUrl: p.imageUrl,
    createdAt: p.createdAt,
    author: {
      id: p.author.id,
      fullName: p.author.fullName,
      handle: "@" + p.author.email.split("@")[0],
      profilePicUrl: p.author.profilePicUrl,
    },
    workout: p.workout && {
      id: p.workout.id,
      title: p.workout.title,
      muscleGroup: p.workout.muscleGroup,
      startsAt: p.workout.startsAt,
      location: p.workout.location,
      capacity: p.workout.capacity,
      spotsLeft: p.workout.capacity - p.workout.participants.length,
      hosting: p.workout.hostId === viewerId,
      joinedByMe: p.workout.participants.some((x) => x.userId === viewerId),
    },
    likeCount: p._count.likes,
    likedByMe: p.likes.length > 0,
  };
}

// GET /api/posts/my-workouts -> upcoming workouts you host (for the "attach a workout" picker)
postsRouter.get("/my-workouts", async (_req, res) => {
  const workouts = await prisma.workout.findMany({
    where: { hostId: res.locals.userId, startsAt: { gte: new Date() } },
    orderBy: { startsAt: "asc" },
    select: { id: true, title: true, startsAt: true },
  });
  res.json({ workouts });
});

// GET /api/posts  -> newest first
postsRouter.get("/", async (_req, res) => {
  const userId: string = res.locals.userId;
  const posts = await prisma.post.findMany({
    orderBy: { createdAt: "desc" },
    take: 50,
    include: postInclude(userId),
  });
  res.json({ posts: posts.map((p) => shape(p, userId)) });
});

// POST /api/posts/image -> raw image bytes in, { url } out (step 1 of making a post)
postsRouter.post("/image", express.raw({ type: ALLOWED_TYPES, limit: MAX_BYTES }), async (req, res) => {
  const type = req.headers["content-type"]?.split(";")[0] ?? "";
  if (!ALLOWED_TYPES.includes(type) || !Buffer.isBuffer(req.body) || req.body.length === 0) {
    return res.status(400).json({ error: "Upload a JPEG, PNG or WebP image (max 4 MB)" });
  }
  const ext = type === "image/png" ? "png" : type === "image/webp" ? "webp" : "jpg";
  const blob = await put(`posts/${res.locals.userId}.${ext}`, req.body, {
    access: "public",
    contentType: type,
    addRandomSuffix: true,
  });
  res.status(201).json({ url: blob.url });
});

// POST /api/posts  { caption?, imageUrl?, workoutId? } (step 2)
postsRouter.post("/", async (req, res) => {
  const userId: string = res.locals.userId;
  const caption = typeof req.body?.caption === "string" ? req.body.caption.trim() : "";
  const imageUrl = req.body?.imageUrl ?? null;
  const workoutId = req.body?.workoutId ?? null;

  if (caption.length > MAX_CAPTION)
    return res.status(400).json({ error: `Caption must be ${MAX_CAPTION} characters or fewer` });
  if (imageUrl !== null && (typeof imageUrl !== "string" || !imageUrl.startsWith("https://") || !imageUrl.includes(BLOB_HOST)))
    return res.status(400).json({ error: "Invalid image" });
  if (!caption && !imageUrl && !workoutId)
    return res.status(400).json({ error: "Add a photo, a caption or a workout" });
  if (workoutId !== null) {
    // you can only attach a workout you are hosting
    const exists = typeof workoutId === "string" && (await prisma.workout.findFirst({ where: { id: workoutId, hostId: userId }, select: { id: true } }));
    if (!exists) return res.status(400).json({ error: "Pick one of your own workouts" });
  }

  const post = await prisma.post.create({
    data: { authorId: userId, caption, imageUrl, workoutId },
    include: postInclude(userId),
  });
  res.status(201).json({ post: shape(post, userId) });
});

// POST /api/posts/:id/like
postsRouter.post<{ id: string }>("/:id/like", async (req, res) => {
  const userId: string = res.locals.userId;
  const post = await prisma.post.findUnique({ where: { id: req.params.id }, select: { id: true } });
  if (!post) return res.status(404).json({ error: "Post not found" });
  await prisma.postLike.createMany({ data: [{ postId: post.id, userId }], skipDuplicates: true });
  const likeCount = await prisma.postLike.count({ where: { postId: post.id } });
  res.json({ likeCount, likedByMe: true });
});

// DELETE /api/posts/:id/like
postsRouter.delete<{ id: string }>("/:id/like", async (req, res) => {
  const userId: string = res.locals.userId;
  await prisma.postLike.deleteMany({ where: { postId: req.params.id, userId } });
  const likeCount = await prisma.postLike.count({ where: { postId: req.params.id } });
  res.json({ likeCount, likedByMe: false });
});

// DELETE /api/posts/:id  (author only)
postsRouter.delete<{ id: string }>("/:id", async (req, res) => {
  const userId: string = res.locals.userId;
  const post = await prisma.post.findUnique({ where: { id: req.params.id }, select: { authorId: true, imageUrl: true } });
  if (!post) return res.status(404).json({ error: "Post not found" });
  if (post.authorId !== userId) return res.status(403).json({ error: "You can only delete your own posts" });
  await prisma.post.delete({ where: { id: req.params.id } });
  if (post.imageUrl?.includes(BLOB_HOST)) await del(post.imageUrl).catch(() => {});
  res.json({ ok: true });
});
