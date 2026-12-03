import { Router } from "express";
import { Prisma } from "../../generated/prisma/client";
import { requireAuth } from "../middleware/requireAuth";
import {
  listUpcomingWorkouts,
  createWorkout,
  joinWorkout,
  leaveWorkout,
  cancelWorkout,
} from "../services/workoutService";

export const workoutsRouter = Router();

// GET /api/workouts
workoutsRouter.get("/", async (_req, res) => {
  res.json({ workouts: await listUpcomingWorkouts() });
});

workoutsRouter.delete<{ id: string }>("/:id", requireAuth, async (req, res) => {
  const deleted = await cancelWorkout(req.params.id, res.locals.userId);
  if (!deleted) return res.status(404).json({ error: "Workout not found, or you are not the host" });
  res.json({ ok: true });
});

// POST /api/workouts
workoutsRouter.post("/", requireAuth, async (req, res) => {
  const { title, muscleGroup, startsAt, capacity, location, description } = req.body;

  if (!title?.trim()) return res.status(400).json({ error: "Title is required" });
  if (!Number.isInteger(capacity) || capacity < 2 || capacity > 10)
    return res.status(400).json({ error: "Group size must be between 2 and 10" });
  if (new Date(startsAt) <= new Date())
    return res.status(400).json({ error: "Start time must be in the future" });

  const workout = await createWorkout(res.locals.userId, {
    title: title.trim(),
    muscleGroup,
    startsAt: new Date(startsAt),
    capacity,
    location,
    description,
  });
  res.status(201).json({ workout });
});

// POST /api/workouts/:id/join
workoutsRouter.post<{ id: string }>("/:id/join", requireAuth, async (req, res) => {
  try {
    await joinWorkout(req.params.id, res.locals.userId);
    res.status(201).json({ ok: true });
  } catch (err) {
    if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2002")
      return res.status(409).json({ error: "You already joined this workout" });
    if (err instanceof Error && ["Workout is full", "This workout already started"].includes(err.message))
      return res.status(409).json({ error: err.message });
    throw err;
  }
});

// DELETE /api/workouts/:id/join
workoutsRouter.delete<{ id: string }>("/:id/join", requireAuth, async (req, res) => {
  await leaveWorkout(req.params.id, res.locals.userId);
  res.json({ ok: true });
});