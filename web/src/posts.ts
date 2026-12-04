export type FeedWorkout = {
  id: string;
  title: string;
  muscleGroup: string;
  startsAt: string;
  location: string;
  capacity: number;
  spotsLeft: number;
  hosting: boolean;
  joinedByMe: boolean;
};

export type MyWorkout = { id: string; title: string; startsAt: string };

export type Post = {
  id: string;
  caption: string;
  imageUrl: string | null;
  createdAt: string;
  author: { id: string; fullName: string; handle: string; profilePicUrl: string | null };
  workout: FeedWorkout | null;
  likeCount: number;
  likedByMe: boolean;
};

async function api<T>(path: string, options: RequestInit = {}): Promise<T> {
  const res = await fetch(path, { credentials: "include", ...options });
  let data: { error?: string } | null = null;
  try { data = await res.json(); } catch { /* non-JSON body */ }
  if (!res.ok) throw new Error(data?.error ?? "Something went wrong. Please try again.");
  return data as T;
}

const json = { "Content-Type": "application/json" };

export const fetchPosts = () => api<{ posts: Post[] }>("/api/posts").then((d) => d.posts);
export const likePost = (id: string) => api(`/api/posts/${id}/like`, { method: "POST" });
export const unlikePost = (id: string) => api(`/api/posts/${id}/like`, { method: "DELETE" });
export const fetchMyWorkouts = () => api<{ workouts: MyWorkout[] }>("/api/posts/my-workouts").then((d) => d.workouts);
export const joinWorkout = (id: string) => api(`/api/workouts/${id}/join`, { method: "POST" });
export const leaveWorkout = (id: string) => api(`/api/workouts/${id}/join`, { method: "DELETE" });
export const deletePost = (id: string) => api(`/api/posts/${id}`, { method: "DELETE" });

// Shrinks the photo (max 1600px, JPEG) so uploads stay well under Vercel's 4.5 MB limit.
export async function resizeImage(file: File, maxSide = 1600): Promise<Blob> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  return new Promise((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("Could not read that image"))), "image/jpeg", 0.85),
  );
}

export async function createPost(input: { caption: string; image: File | null; workoutId?: string | null }) {
  let imageUrl: string | null = null;
  if (input.image) {
    const blob = await resizeImage(input.image);
    const up = await api<{ url: string }>("/api/posts/image", {
      method: "POST",
      headers: { "Content-Type": "image/jpeg" },
      body: blob,
    });
    imageUrl = up.url;
  }
  const d = await api<{ post: Post }>("/api/posts", {
    method: "POST",
    headers: json,
    body: JSON.stringify({ caption: input.caption, imageUrl, workoutId: input.workoutId ?? null }),
  });
  return d.post;
}

export function formatWhen(iso: string) {
  const d = new Date(iso);
  const day = d.toDateString() === new Date().toDateString() ? "Today"
    : d.toDateString() === new Date(Date.now() + 86400000).toDateString() ? "Tomorrow"
    : d.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" });
  return `${day}, ${d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" })}`;
}

export function timeAgo(iso: string) {
  const s = Math.max(1, Math.floor((Date.now() - new Date(iso).getTime()) / 1000));
  if (s < 60) return "just now";
  const m = Math.floor(s / 60);
  if (m < 60) return `${m} min`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h} hr`;
  const d = Math.floor(h / 24);
  if (d < 7) return `${d} d`;
  return new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric" });
}
