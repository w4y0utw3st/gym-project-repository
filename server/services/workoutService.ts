import { prisma } from "../../lib/prisma";
import { Prisma } from "../../generated/prisma/client";

export async function listUpcomingWorkouts() {
  const workouts = await prisma.workout.findMany({
    where: { startsAt: { gte: new Date() } },
    orderBy: { startsAt: "asc" },
    include: {
      host: { select: { id: true, fullName: true, profilePicUrl: true } },
      participants: {
        include: { user: { select: { id: true, fullName: true, profilePicUrl: true } } },
      },
    },
  });

  return workouts.map((w) => ({
    ...w,
    spotsLeft: w.capacity - w.participants.length,
  }));
}

export async function createWorkout(
  hostId: string,
  data: {
    title: string;
    muscleGroup: Prisma.WorkoutCreateInput["muscleGroup"];
    startsAt: Date;
    capacity: number;
    location?: string;
    description?: string;
  }
) {
  // The host is added as the first participant automatically
  return prisma.workout.create({
    data: {
      ...data,
      hostId,
      participants: { create: { userId: hostId } },
    },
  });
}

export async function joinWorkout(workoutId: string, userId: string) {
  return prisma.$transaction(
    async (tx) => {
      const workout = await tx.workout.findUniqueOrThrow({
        where: { id: workoutId },
        include: { _count: { select: { participants: true } } },
      });
      if (workout.startsAt < new Date()) throw new Error("This workout already started");
      if (workout._count.participants >= workout.capacity) throw new Error("Workout is full");
      return tx.workoutParticipant.create({ data: { workoutId, userId } });
    },
    { isolationLevel: Prisma.TransactionIsolationLevel.Serializable }
  );
}

export async function leaveWorkout(workoutId: string, userId: string) {
  return prisma.workoutParticipant.delete({
    where: { workoutId_userId: { workoutId, userId } },
  });
}


export async function cancelWorkout(workoutId: string, userId: string) {
  // Matching on hostId means only the host can delete; participants cascade-delete
  const result = await prisma.workout.deleteMany({ where: { id: workoutId, hostId: userId } });
  return result.count > 0;
}