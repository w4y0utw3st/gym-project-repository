import { useEffect, useRef, useState, type ChangeEvent, type FormEvent, type ReactNode } from "react"
import "./profile.css"

type ProfileData = {
  id: string
  fullName: string
  email: string
  bio: string | null
  age: number | null
  profilePicUrl: string | null
  followerCount: number
  followingCount: number
}

type ProfileProps = {
  onNavigate: (destination: string) => void
  onLogout: () => void
  // keeps the sidebar / board avatars in App.tsx in sync after edits
  onUserChange: (u: { fullName: string; profilePicUrl: string | null }) => void
}

async function api<T>(path: string, options: RequestInit = {}): Promise<T> {
  const res = await fetch(path, { credentials: "include", ...options })
  let data: { error?: string } | null = null
  try { data = await res.json() } catch { /* non-JSON body */ }
  if (!res.ok) throw new Error(data?.error ?? "Something went wrong. Please try again.")
  return data as T
}

// Center-crop to a square and shrink to 512px so uploads stay small and avatars look consistent.
async function squareAvatar(file: File): Promise<Blob> {
  const bitmap = await createImageBitmap(file)
  const side = Math.min(bitmap.width, bitmap.height)
  const canvas = document.createElement("canvas")
  canvas.width = canvas.height = Math.min(512, side)
  canvas.getContext("2d")!.drawImage(
    bitmap, (bitmap.width - side) / 2, (bitmap.height - side) / 2, side, side,
    0, 0, canvas.width, canvas.height,
  )
  return new Promise((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("Could not read that image"))), "image/jpeg", 0.9),
  )
}


type IconName = "home" | "board" | "plus" | "user" | "logout" | "camera" | "check"

function Icon({ name, size = 20 }: { name: IconName; size?: number }) {
  const paths: Record<IconName, ReactNode> = {
    home: (
      <>
        <path d="m3 10 9-7 9 7" />
        <path d="M5 9v11h14V9M9 20v-6h6v6" />
      </>
    ),
    board: (
      <>
        <rect x="4" y="3.5" width="16" height="17" rx="2.5" />
        <path d="M8 8h8M8 12h8M8 16h5" />
      </>
    ),
    plus: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="M12 8v8M8 12h8" />
      </>
    ),
    user: (
      <>
        <circle cx="12" cy="8" r="4" />
        <path d="M4.5 21c.7-4.2 3.2-6.3 7.5-6.3s6.8 2.1 7.5 6.3" />
      </>
    ),
    logout: (
      <>
        <path d="M10 4H5v16h5M14 8l4 4-4 4M8 12h10" />
      </>
    ),
    camera: (
      <>
        <path d="M4 8.5h3l1.5-2h7l1.5 2h3v10H4Z" />
        <circle cx="12" cy="13" r="3.2" />
      </>
    ),
    check: <path d="m5 12 4 4L19 6" />,
  }

  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {paths[name]}
    </svg>
  )
}

function initials(name: string) {
  return name
    .trim()
    .split(/\s+/)
    .map((part) => part[0])
    .slice(0, 2)
    .join("")
    .toUpperCase() || "CL"
}

export default function Profile({ onNavigate, onLogout, onUserChange }: ProfileProps) {
  const [profile, setProfile] = useState<ProfileData | null>(null)
  const [fullName, setFullName] = useState("")
  const [age, setAge] = useState("")
  const [bio, setBio] = useState("")
  const [uploading, setUploading] = useState(false)
  const [status, setStatus] = useState<{ kind: "success" | "error"; message: string } | null>(null)
  const fileInput = useRef<HTMLInputElement>(null)

  const avatarUrl = profile?.profilePicUrl ?? null
  const handle = profile ? "@" + profile.email.split("@")[0] : ""

  function apply(u: ProfileData, syncFields = true) {
    setProfile(u)
    if (syncFields) {
      setFullName(u.fullName)
      setAge(u.age?.toString() ?? "")
      setBio(u.bio ?? "")
    }
    onUserChange({ fullName: u.fullName, profilePicUrl: u.profilePicUrl })
  }

  useEffect(() => {
    api<{ user: ProfileData }>("/api/profile")
      .then((d) => apply(d.user))
      .catch((e) => setStatus({ kind: "error", message: e.message }))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const pickPhoto = () => fileInput.current?.click()

  const uploadPhoto = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    event.target.value = ""
    if (!file) return
    if (!file.type.startsWith("image/")) {
      setStatus({ kind: "error", message: "Choose a valid image file." })
      return
    }
    setUploading(true)
    setStatus(null)
    try {
      const blob = await squareAvatar(file)
      const d = await api<{ user: ProfileData }>("/api/profile/avatar", {
        method: "POST",
        headers: { "Content-Type": "image/jpeg" },
        body: blob,
      })
      apply(d.user, false)
      setStatus({ kind: "success", message: "Photo updated" })
    } catch (e) {
      setStatus({ kind: "error", message: e instanceof Error ? e.message : "We couldn\u2019t upload that photo. Try again." })
    } finally {
      setUploading(false)
    }
  }

  const removePhoto = async () => {
    setUploading(true)
    setStatus(null)
    try {
      const d = await api<{ user: ProfileData }>("/api/profile/avatar", { method: "DELETE" })
      apply(d.user, false)
    } catch (e) {
      setStatus({ kind: "error", message: e instanceof Error ? e.message : "Could not remove photo" })
    } finally {
      setUploading(false)
    }
  }

  const saveProfile = async (event: FormEvent) => {
    event.preventDefault()
    setStatus(null)
    if (!fullName.trim()) {
      setStatus({ kind: "error", message: "Name can\u2019t be empty." })
      return
    }
    if (age && (Number(age) < 16 || Number(age) > 100)) {
      setStatus({ kind: "error", message: "Enter an age between 16 and 100." })
      return
    }
    try {
      const d = await api<{ user: ProfileData }>("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ fullName, bio: bio.trim(), age: age === "" ? null : Number(age) }),
      })
      apply(d.user)
      setStatus({ kind: "success", message: "Profile saved" })
    } catch (e) {
      setStatus({ kind: "error", message: e instanceof Error ? e.message : "Could not save" })
    }
  }

  const avatar = (
    <span className="profile-avatar" aria-label={`${fullName || "User"} profile photo`}>
      {avatarUrl ? <img src={avatarUrl} alt="" /> : initials(fullName)}
      <span className="profile-avatar__badge"><Icon name="camera" size={14} /></span>
    </span>
  )

  return (
    <div className="profile-shell">
      <aside className="profile-sidebar">
        <div className="sidebar-user">{avatar}</div>

        <nav className="profile-nav" aria-label="Primary navigation">
          <button type="button" onClick={() => onNavigate("home")}>
            <Icon name="home" />
            <span>Home</span>
          </button>
          <button type="button" onClick={() => onNavigate("board")}>
            <Icon name="board" />
            <span>Board</span>
          </button>
          <button type="button" onClick={() => onNavigate("create")}>
            <Icon name="plus" />
            <span>Create Workout</span>
          </button>
          <button className="active" type="button" aria-current="page">
            <Icon name="user" />
            <span>Profile</span>
          </button>
          <button type="button" onClick={onLogout}>
            <Icon name="logout" />
            <span>Sign out</span>
          </button>
        </nav>

        <div className="profile-wordmark">
          <i />
          CO-LIFT
        </div>
      </aside>

      <main className="profile-main">
        <header className="profile-heading">
          <span>YOUR PROFILE</span>
          <h1>Profile</h1>
        </header>

        <section className="profile-hero" aria-label="Profile overview">
          {avatar}
          <div className="profile-identity">
            <h2>{fullName || "Your name"}</h2>
            <p>{handle}</p>
            <div className="profile-stats">
              <span><strong>{profile?.followerCount ?? 0}</strong> followers</span>
              <span><strong>{profile?.followingCount ?? 0}</strong> following</span>
            </div>
            <div className="photo-actions">
              <button className="photo-primary" type="button" disabled={uploading} onClick={pickPhoto}>
                {uploading ? "Working..." : "Change photo"}
              </button>
              <button
                className="photo-secondary"
                type="button"
                disabled={uploading || !avatarUrl}
                onClick={removePhoto}
              >
                Remove
              </button>
              <input ref={fileInput} type="file" accept="image/jpeg,image/png,image/webp" onChange={uploadPhoto} />
            </div>
          </div>
        </section>

        <form className="profile-form" onSubmit={saveProfile}>
          <div className="profile-field">
            <label htmlFor="profile-name">NAME</label>
            <input id="profile-name" value={fullName} onChange={(event) => setFullName(event.target.value)} />
          </div>
          <div className="profile-field profile-field--age">
            <label htmlFor="profile-age">AGE</label>
            <input
              id="profile-age"
              type="number"
              min="16"
              max="100"
              inputMode="numeric"
              value={age}
              placeholder="Your age"
              onChange={(event) => setAge(event.target.value)}
            />
          </div>
          <div className="profile-field">
            <label htmlFor="profile-bio">BIO</label>
            <div className="bio-input">
              <textarea
                id="profile-bio"
                maxLength={300}
                value={bio}
                placeholder="What do you train? When do you lift?"
                onChange={(event) => setBio(event.target.value)}
              />
              <span>{bio.length}/300</span>
            </div>
          </div>

          <div className="save-row">
            <button className="save-button" type="submit">Save changes</button>
            <span className={`profile-status${status ? ` profile-status--${status.kind}` : ""}`} role="status">
              {status?.kind === "success" && <Icon name="check" size={15} />}
              {status?.message}
            </span>
          </div>
        </form>
      </main>
    </div>
  )
}
