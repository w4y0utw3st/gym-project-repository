import { FormEvent, useEffect, useState } from "react";
import "./App.css";
import Home from "./Home";
import BoardPage from "./BoardPage";
import Profile from "./Profile";
import { CreateWorkoutModal, type CreateWorkoutInput } from "./Board";

type PublicUser = {
  id: string;
  fullName: string;
  email: string;
  createdAt: string;
  profilePicUrl: string | null;
  age: number | null;
  bio: string | null;
};

type Mode = "login" | "register";
type View = "home" | "board" | "profile";

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const response = await fetch(path, {
    credentials: "include",
    headers: { "Content-Type": "application/json", ...options?.headers },
    ...options,
  });
  const data = (await response.json()) as T & { error?: string };
  if (!response.ok) {
    throw new Error(data.error ?? "Request failed");
  }
  return data;
}

export default function App() {
  const [mode, setMode] = useState<Mode>("login");
  const [user, setUser] = useState<PublicUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [view, setView] = useState<View>("home");
  const [createOpen, setCreateOpen] = useState(false);
  const [boardKey, setBoardKey] = useState(0); // bump to force the board to reload its workouts

  useEffect(() => {
    request<{ user: PublicUser }>("/api/auth/me")
      .then((data) => setUser(data.user))
      .catch(() => setUser(null))
      .finally(() => setLoading(false));
  }, []);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const path = mode === "register" ? "/api/auth/register" : "/api/auth/login";
      const body =
        mode === "register"
          ? { fullName, email, password }
          : { email, password };
      const data = await request<{ user: PublicUser }>(path, {
        method: "POST",
        body: JSON.stringify(body),
      });
      setUser(data.user);
      setPassword("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setSubmitting(false);
    }
  }

  async function onLogout() {
    setSubmitting(true);
    setError(null);
    try {
      await request("/api/auth/logout", { method: "POST" });
      setUser(null);
      setMode("login");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Logout failed");
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return (
      <main className="shell">
        <p>Checking session…</p>
      </main>
    );
  }

  if (user) {
    const go = (destination: string) => {
      if (destination === "create") {
        setCreateOpen(true); // popup opens on whatever screen you're on
      } else if (destination === "home" || destination === "board" || destination === "profile") {
        setView(destination);
      }
    };

    async function createWorkout(input: CreateWorkoutInput) {
      try {
        await request("/api/workouts", { method: "POST", body: JSON.stringify(input) });
        setBoardKey((key) => key + 1);
        setView("board");
      } catch (err) {
        window.alert(err instanceof Error ? err.message : "Could not create workout");
      }
    }

    let screen;
    if (view === "profile") {
      screen = (
        <Profile
          onNavigate={go}
          onLogout={onLogout}
          onUserChange={(u) => setUser((prev) => (prev ? { ...prev, ...u } : prev))}
        />
      );
    } else if (view === "board") {
      screen = <BoardPage key={boardKey} user={user} onLogout={onLogout} onNavigate={go} />;
    } else {
      screen = <Home user={user} onLogout={onLogout} onNavigate={go} />;
    }

    return (
      <>
        {screen}
        {createOpen && (
          // board.css is scoped to .board-shell, so the modal needs that wrapper to be styled
          <div
            className="board-shell"
            style={{ position: "fixed", inset: 0, margin: 0, width: "auto", height: "auto", minHeight: 0, background: "transparent", overflow: "visible", display: "block", zIndex: 50 }}
          >
            <CreateWorkoutModal onClose={() => setCreateOpen(false)} onSubmit={createWorkout} />
          </div>
        )}
      </>
    );
  }

  return (
    <main className="shell">
      <section className="card">
        <p className="eyebrow">CO-LIFT</p>
        <h1>{mode === "login" ? "Sign in" : "Create account"}</h1>
        <p className="lede">
          Find a workout. Meet your people. Get stronger together.
        </p>
        <div className="tabs">
          <button
            type="button"
            className={mode === "login" ? "active" : ""}
            onClick={() => setMode("login")}
          >
            Sign in
          </button>
          <button
            type="button"
            className={mode === "register" ? "active" : ""}
            onClick={() => setMode("register")}
          >
            Register
          </button>
        </div>
        <form onSubmit={onSubmit}>
          {mode === "register" ? (
            <label>
              Full name
              <input
                value={fullName}
                onChange={(event) => setFullName(event.target.value)}
                autoComplete="name"
                required
              />
            </label>
          ) : null}
          <label>
            Email
            <input
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              autoComplete="email"
              required
            />
          </label>
          <label>
            Password
            <input
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              autoComplete={mode === "register" ? "new-password" : "current-password"}
              minLength={8}
              required
            />
          </label>
          {error ? <p className="error">{error}</p> : null}
          <button type="submit" disabled={submitting}>
            {submitting
              ? "Working…"
              : mode === "login"
                ? "Sign in"
                : "Create account"}
          </button>
        </form>
      </section>
    </main>
  );
}
