import { useCallback, useEffect, useState } from "react";
import Board, { type CreateWorkoutInput, type Workout } from "./Board";

type Props = {
  user: { id: string; fullName: string; email: string; profilePicUrl?: string | null };
  onNavigate: (destination: string) => void;
  onLogout: () => void;
};

async function api<T>(path: string, options?: RequestInit): Promise<T> {
  const response = await fetch(path, {
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    ...options,
  });

  let data: { error?: string } | null = null;
  try {
    data = await response.json();
  } catch {
    // The server sent a non-JSON body (for example an HTML error page).
  }

  if (!response.ok) {
    throw new Error(data?.error ?? "Something went wrong. Please try again.");
  }
  return data as T;
}

export default function BoardPage({ user, onNavigate, onLogout }: Props) {
  const [workouts, setWorkouts] = useState<Workout[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const load = useCallback(async (showSkeleton = false) => {
    if (showSkeleton) setLoading(true);
    try {
      const data = await api<{ workouts: Workout[] }>("/api/workouts");
      setWorkouts(data.workouts);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load workouts");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  // Auto-hide the message shown when a join/create/cancel fails
  useEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(() => setNotice(null), 3500);
    return () => window.clearTimeout(timer);
  }, [notice]);

  // Run a server action, show any error, then refresh so the board is never stale
  async function run(action: () => Promise<unknown>) {
    try {
      await action();
    } catch (err) {
      setNotice(err instanceof Error ? err.message : "Something went wrong");
    }
    await load();
  }

  const currentUser = {
    id: user.id,
    fullName: user.fullName,
    profilePicUrl: user.profilePicUrl ?? null,
    email: "@" + user.email.split("@")[0],
  };

  return (
    <>
      <Board
        currentUser={currentUser}
        workouts={workouts}
        loading={loading}
        error={error}
        onJoin={(id) => run(() => api(`/api/workouts/${id}/join`, { method: "POST" }))}
        onLeave={(id) => run(() => api(`/api/workouts/${id}/join`, { method: "DELETE" }))}
        onCreate={(input: CreateWorkoutInput) =>
          run(() => api("/api/workouts", { method: "POST", body: JSON.stringify(input) }))
        }
        onCancel={(id) => run(() => api(`/api/workouts/${id}`, { method: "DELETE" }))}
        onNavigate={onNavigate}
        onLogout={onLogout}
        onRetry={() => void load(true)}
      />

      {notice && (
        <div
          role="alert"
          style={{
            position: "fixed",
            bottom: 26,
            left: "50%",
            transform: "translateX(-50%)",
            zIndex: 100,
            padding: "11px 16px",
            border: "1px solid #4a3a35",
            borderRadius: 11,
            background: "#24211e",
            color: "#f2a697",
            fontFamily: "Manrope, ui-sans-serif, system-ui, sans-serif",
            fontSize: 13,
            fontWeight: 700,
          }}
        >
          {notice}
        </div>
      )}
    </>
  );
}
