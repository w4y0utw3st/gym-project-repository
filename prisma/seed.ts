import "dotenv/config";
import { prisma } from "../lib/prisma";
import type { MuscleGroup, User } from "../generated/prisma/client";

const people = ["Maya Chen", "Jordan Reyes", "Sam Patel", "Alex Kim"];

const plan: {
  title: string;
  muscleGroup: MuscleGroup;
  hours: number;
  capacity: number;
  host: number;
  joined: number[];
  description: string;
}[] = [
  { title: "Push Day", muscleGroup: "CHEST", hours: 3, capacity: 5, host: 0, joined: [1], description: "Bench, incline, triceps. All levels welcome." },
  { title: "Leg Day", muscleGroup: "LEGS", hours: 5, capacity: 4, host: 1, joined: [2, 3], description: "Squats and RDLs. One spot left!" },
  { title: "Pull Day", muscleGroup: "BACK", hours: 24, capacity: 6, host: 2, joined: [], description: "Rows, pull-ups, biceps." },
  { title: "Core + Cardio", muscleGroup: "CORE", hours: 26, capacity: 3, host: 3, joined: [0, 1], description: "Quick session, this one is full." },
  { title: "Shoulders", muscleGroup: "SHOULDERS", hours: 48, capacity: 4, host: 0, joined: [3], description: "Overhead press and lateral raises." },
  { title: "Full Body Beginners", muscleGroup: "FULL_BODY", hours: 50, capacity: 8, host: 1, joined: [0], description: "First time at the CoRec? Come learn the floor." },
];

async function main() {
  // Clear old seed workouts so re-running doesn't create duplicates
  await prisma.workout.deleteMany({
    where: { host: { email: { endsWith: "@seed.example" } } },
  });

  const users: User[] = [];
  for (const [i, fullName] of people.entries()) {
    const email = `seed${i + 1}@seed.example`;
    const user = await prisma.user.upsert({
      where: { email },
      update: {},
      create: {
        fullName,
        email,
        age: 19 + i,
        passwordHash: "!seed-account-no-login",
      },
    });
    users.push(user);
  }

  for (const w of plan) {
    await prisma.workout.create({
      data: {
        title: w.title,
        muscleGroup: w.muscleGroup,
        startsAt: new Date(Date.now() + w.hours * 3600_000),
        capacity: w.capacity,
        description: w.description,
        hostId: users[w.host].id,
        participants: {
          create: [w.host, ...w.joined].map((i) => ({ userId: users[i].id })),
        },
      },
    });
  }

  console.log("Seeded", users.length, "users and", plan.length, "workouts");
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());