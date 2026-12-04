import { useEffect, useRef, useState, type FormEvent } from "react";
import { createPost, fetchMyWorkouts, formatWhen, type MyWorkout, type Post } from "./posts";
import "./createpost.css";

const MAX_CAPTION = 500;

export default function CreatePostModal({
  onClose,
  onCreated,
}: {
  onClose: () => void;
  onCreated: (post: Post) => void;
}) {
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [caption, setCaption] = useState("");
  const [busy, setBusy] = useState(false);
  const [myWorkouts, setMyWorkouts] = useState<MyWorkout[]>([]);
  const [workoutId, setWorkoutId] = useState("");
  const [error, setError] = useState<string | null>(null);
  const fileInput = useRef<HTMLInputElement>(null);

  // Local preview of the picked photo; revoke the object URL when it changes
  useEffect(() => {
    if (!file) return setPreview(null);
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  useEffect(() => {
    fetchMyWorkouts().then(setMyWorkouts).catch(() => setMyWorkouts([]));
  }, []);

  function pick(f?: File) {
    if (!f) return;
    if (!f.type.startsWith("image/")) return setError("Choose an image file.");
    setError(null);
    setFile(f);
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (!file && !caption.trim() && !workoutId) return setError("Add a photo, a caption or a workout.");
    setBusy(true);
    setError(null);
    try {
      const post = await createPost({ caption: caption.trim(), image: file, workoutId: workoutId || null });
      onCreated(post);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not post. Try again.");
      setBusy(false);
    }
  }

  return (
    <div className="cp-backdrop" role="presentation" onMouseDown={(e) => e.target === e.currentTarget && !busy && onClose()}>
      <section className="cp-modal" role="dialog" aria-modal="true" aria-labelledby="cp-title">
        <header className="cp-head">
          <h2 id="cp-title">New post</h2>
          <button className="cp-close" type="button" aria-label="Close" disabled={busy} onClick={onClose}>×</button>
        </header>

        <form onSubmit={submit}>
          <button className="cp-drop" type="button" onClick={() => fileInput.current?.click()} disabled={busy}>
            {preview ? <img src={preview} alt="Selected" /> : <span>Add a photo</span>}
          </button>
          <input ref={fileInput} type="file" accept="image/jpeg,image/png,image/webp" hidden onChange={(e) => pick(e.target.files?.[0])} />
          {file && (
            <button className="cp-link" type="button" disabled={busy} onClick={() => setFile(null)}>Remove photo</button>
          )}

          <label className="cp-label" htmlFor="cp-caption">CAPTION</label>
          <div className="cp-caption">
            <textarea
              id="cp-caption"
              value={caption}
              maxLength={MAX_CAPTION}
              placeholder="What are you training today?"
              onChange={(e) => setCaption(e.target.value)}
            />
            <span>{caption.length}/{MAX_CAPTION}</span>
          </div>

          <label className="cp-label" htmlFor="cp-workout">ATTACH A WORKOUT <span className="cp-hint">optional</span></label>
          <select id="cp-workout" className="cp-select" value={workoutId} onChange={(e) => setWorkoutId(e.target.value)} disabled={busy}>
            <option value="">{myWorkouts.length ? "No workout" : "You aren't hosting any upcoming workouts"}</option>
            {myWorkouts.map((w) => (
              <option key={w.id} value={w.id}>{w.title} · {formatWhen(w.startsAt)}</option>
            ))}
          </select>

          <div className="cp-error" role="alert">{error}</div>

          <div className="cp-actions">
            <button className="cp-secondary" type="button" disabled={busy} onClick={onClose}>Cancel</button>
            <button className="cp-primary" type="submit" disabled={busy}>{busy ? "Posting..." : "Share"}</button>
          </div>
        </form>
      </section>
    </div>
  );
}
