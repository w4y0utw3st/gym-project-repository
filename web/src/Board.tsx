import { useMemo, useState, type FormEvent, type ReactNode } from "react"
import "./board.css";

export type MuscleGroup =
  | "CHEST"
  | "BACK"
  | "LEGS"
  | "ARMS"
  | "SHOULDERS"
  | "CORE"
  | "CARDIO"
  | "FULL_BODY"

export type Person = { id: string; fullName: string; profilePicUrl: string | null }

export type Workout = {
  id: string
  title: string
  muscleGroup: MuscleGroup
  startsAt: string
  location: string
  capacity: number
  description: string | null
  host: Person
  participants: { userId: string; user: Person }[]
  spotsLeft: number
}

export type CreateWorkoutInput = {
  title: string
  muscleGroup: MuscleGroup
  startsAt: string
  location: string
  capacity: number
  description: string | null
}

type BoardProps = {
  currentUser: Person & { email?: string }
  workouts: Workout[]
  loading: boolean
  error: string | null
  onJoin: (workoutId: string) => void
  onLeave: (workoutId: string) => void
  onCreate: (workout: CreateWorkoutInput) => void
  onCancel: (workoutId: string) => void
  onNavigate: (destination: string) => void
  onLogout: () => void
  onRetry: () => void
}

type IconName =
  | "logo"
  | "home"
  | "board"
  | "plus"
  | "user"
  | "settings"
  | "logout"
  | "search"
  | "arrow"
  | "check"
  | "pin"
  | "clock"
  | "people"
  | "dumbbell"
  | "close"
  | "more"

const MUSCLE_GROUPS: MuscleGroup[] = ["CHEST", "BACK", "LEGS", "ARMS", "SHOULDERS", "CORE", "CARDIO", "FULL_BODY"]
const FILTERS: Array<{ value: "ALL" | MuscleGroup; label: string }> = [
  { value: "ALL", label: "All" },
  ...MUSCLE_GROUPS.map((value) => ({ value, label: formatGroup(value) })),
]
const LOCATIONS = ["Feature Gym", "Upper Gym", "Lower Gym", "Cardio Floor"]

function formatGroup(group: MuscleGroup) {
  return group
    .toLowerCase()
    .split("_")
    .map((word) => word[0].toUpperCase() + word.slice(1))
    .join(" ")
}

function initials(person: Person) {
  return person.fullName
    .split(/\s+/)
    .map((part) => part[0])
    .slice(0, 2)
    .join("")
    .toUpperCase()
}

function formatTime(value: string) {
  const date = new Date(value)
  const today = new Date()
  const tomorrow = new Date()
  tomorrow.setDate(today.getDate() + 1)
  const sameDay = (a: Date, b: Date) =>
    a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate()
  const prefix = sameDay(date, today)
    ? "Today"
    : sameDay(date, tomorrow)
      ? "Tomorrow"
      : date.toLocaleDateString("en-US", { weekday: "short" })
  return `${prefix}, ${date.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" })}`
}

function Icon({ name, size = 20 }: { name: IconName; size?: number }) {
  const paths: Record<IconName, ReactNode> = {
    logo: <><path d="M8.5 5v14M15.5 5v14M4 8.5h4.5M4 15.5h4.5M15.5 8.5H20M15.5 15.5H20M4 7v10M20 7v10" /></>,
    home: <><path d="m3 10 9-7 9 7" /><path d="M5 9v11h14V9M9 20v-6h6v6" /></>,
    board: <><rect x="4" y="3.5" width="16" height="17" rx="2.5" /><path d="M8 8h8M8 12h8M8 16h5" /></>,
    plus: <><circle cx="12" cy="12" r="9" /><path d="M12 8v8M8 12h8" /></>,
    user: <><circle cx="12" cy="8" r="4" /><path d="M4.5 21c.7-4.2 3.2-6.3 7.5-6.3s6.8 2.1 7.5 6.3" /></>,
    settings: <><circle cx="12" cy="12" r="3" /><path d="M19 12a7 7 0 0 0-.1-1l2-1.6-2-3.4-2.5 1A7 7 0 0 0 14.7 6L14.3 3h-4.5l-.4 3A7 7 0 0 0 7.6 7L5.1 6l-2 3.4 2 1.6a7 7 0 0 0 0 2l-2 1.6 2 3.4 2.5-1a7 7 0 0 0 1.8 1l.4 3h4.5l.4-3a7 7 0 0 0 1.8-1l2.5 1 2-3.4-2-1.6a7 7 0 0 0 .1-1Z" /></>,
    logout: <><path d="M10 4H5v16h5M14 8l4 4-4 4M8 12h10" /></>,
    search: <><circle cx="10.5" cy="10.5" r="6.5" /><path d="m15.5 15.5 4.5 4.5" /></>,
    arrow: <><path d="M5 12h14M14 7l5 5-5 5" /></>,
    check: <path d="m5 12 4 4L19 6" />,
    pin: <><path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z" /><circle cx="12" cy="10" r="2.5" /></>,
    clock: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
    people: <><circle cx="9" cy="8" r="3" /><path d="M3 19c.5-4 2.5-6 6-6s5.5 2 6 6M16 5.5a3 3 0 0 1 0 5.8M17 14c2.3.4 3.6 2 4 4.5" /></>,
    dumbbell: <><path d="M7 8v8M17 8v8M4 10v4M20 10v4M7 12h10M2 11v2M22 11v2" /></>,
    close: <path d="m6 6 12 12M18 6 6 18" />,
    more: <><circle cx="5" cy="12" r="1" fill="currentColor" stroke="none" /><circle cx="12" cy="12" r="1" fill="currentColor" stroke="none" /><circle cx="19" cy="12" r="1" fill="currentColor" stroke="none" /></>,
  }
  return <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">{paths[name]}</svg>
}

function Avatar({ person, className = "" }: { person: Person; className?: string }) {
  return person.profilePicUrl ? (
    <img className={`board-avatar ${className}`} src={person.profilePicUrl} alt={person.fullName} />
  ) : (
    <span className={`board-avatar board-avatar--initials ${className}`} aria-label={person.fullName}>{initials(person)}</span>
  )
}

function WorkoutCard({
  workout,
  currentUser,
  onJoin,
  onLeave,
  onRequestCancel,
}: {
  workout: Workout
  currentUser: Person
  onJoin: (id: string) => void
  onLeave: (id: string) => void
  onRequestCancel: (workout: Workout) => void
}) {
  const [menuOpen, setMenuOpen] = useState(false)
  const hosting = workout.host.id === currentUser.id
  const joined = workout.participants.some(({ userId }) => userId === currentUser.id)
  const full = workout.spotsLeft <= 0
  const filled = workout.capacity - workout.spotsLeft
  const avatars = workout.participants.slice(0, 4)
  const extra = workout.participants.length - avatars.length

  return (
    <article className="workout-card">
      <div className="workout-card__top">
        <div className={`muscle-icon muscle-icon--${workout.muscleGroup.toLowerCase()}`}><Icon name="dumbbell" size={23} /></div>
        <span className="muscle-chip">{formatGroup(workout.muscleGroup)}</span>
        {workout.spotsLeft === 1 && <span className="last-spot">1 spot left</span>}
        {hosting && (
          <div className="host-menu">
            <button className="icon-button" type="button" aria-label="Workout options" aria-expanded={menuOpen} onClick={() => setMenuOpen((open) => !open)}><Icon name="more" /></button>
            {menuOpen && <button className="host-menu__popover" type="button" onClick={() => { setMenuOpen(false); onRequestCancel(workout) }}>Cancel workout</button>}
          </div>
        )}
      </div>

      <h2>{workout.title}</h2>
      <div className="workout-meta">
        <span><Icon name="clock" size={15} />{formatTime(workout.startsAt)}</span>
        <span><Icon name="pin" size={15} />{workout.location}</span>
      </div>
      {workout.description && <p className="workout-description">{workout.description}</p>}
      <p className="hosted-by">Hosted by <strong>{workout.host.fullName.split(" ")[0]}</strong></p>

      <div className="capacity-row"><span>Spots filled</span><strong>{filled} / {workout.capacity}</strong></div>
      <div className="progress-track"><span style={{ width: `${Math.min(100, (filled / workout.capacity) * 100)}%` }} /></div>

      <div className="card-footer">
        <div className="joined-people">
          <div className="avatar-stack">
            {avatars.map(({ user }) => <Avatar key={user.id} person={user} />)}
            {extra > 0 && <span className="board-avatar board-avatar--extra">+{extra}</span>}
          </div>
          <span>{workout.participants.length} joined</span>
        </div>
        {hosting ? (
          <button className="action-button action-button--disabled" type="button" disabled>Hosting</button>
        ) : joined ? (
          <button className="action-button action-button--joined" type="button" onClick={() => onLeave(workout.id)}><Icon name="check" size={16} />Joined</button>
        ) : full ? (
          <button className="action-button action-button--disabled" type="button" disabled>Full</button>
        ) : (
          <button className="action-button" type="button" onClick={() => onJoin(workout.id)}>Join<Icon name="arrow" size={16} /></button>
        )}
      </div>
    </article>
  )
}

export function CreateWorkoutModal({ onClose, onSubmit }: { onClose: () => void; onSubmit: (input: CreateWorkoutInput) => void }) {
  const now = new Date()
  now.setHours(now.getHours() + 1, 0, 0, 0)
  const [muscleGroup, setMuscleGroup] = useState<MuscleGroup>("CHEST")
  const [title, setTitle] = useState("")
  const [date, setDate] = useState(now.toLocaleDateString("en-CA"))
  const [time, setTime] = useState(now.toTimeString().slice(0, 5))
  const [location, setLocation] = useState(LOCATIONS[0])
  const [capacity, setCapacity] = useState(4)
  const [description, setDescription] = useState("")
  const [formError, setFormError] = useState("")

  const submit = (event: FormEvent) => {
    event.preventDefault()
    const startsAt = new Date(`${date}T${time}`)
    if (!title.trim()) return setFormError("Add a title so people know what you’re training.")
    if (!date || !time || Number.isNaN(startsAt.getTime()) || startsAt.getTime() <= Date.now()) {
      return setFormError("Choose a date and time in the future.")
    }
    onSubmit({
      title: title.trim(),
      muscleGroup,
      startsAt: startsAt.toISOString(),
      location: `CoRec · ${location}`,
      capacity,
      description: description.trim() || null,
    })
    onClose()
  }

  return (
    <div className="modal-backdrop" role="presentation" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <section className="create-modal" role="dialog" aria-modal="true" aria-labelledby="create-title">
        <div className="modal-heading">
          <div><span className="eyebrow">START A SESSION</span><h2 id="create-title">Create a workout</h2></div>
          <button className="icon-button" type="button" aria-label="Close" onClick={onClose}><Icon name="close" /></button>
        </div>
        <form onSubmit={submit}>
          <div className="form-grid">
            <label>Muscle group<select value={muscleGroup} onChange={(event) => setMuscleGroup(event.target.value as MuscleGroup)}>{MUSCLE_GROUPS.map((group) => <option key={group} value={group}>{formatGroup(group)}</option>)}</select></label>
            <label>Title<input required value={title} onChange={(event) => setTitle(event.target.value)} placeholder="e.g. Evening push day" /></label>
            <label>Date<input type="date" value={date} min={new Date().toLocaleDateString("en-CA")} onChange={(event) => setDate(event.target.value)} /></label>
            <label>Time<input type="time" value={time} onChange={(event) => setTime(event.target.value)} /></label>
            <label>Location<select value={location} onChange={(event) => setLocation(event.target.value)}>{LOCATIONS.map((item) => <option key={item}>{item}</option>)}</select></label>
            <label>Group size <span className="field-hint">includes you</span><span className="stepper"><button type="button" onClick={() => setCapacity((value) => Math.max(2, value - 1))}>−</button><output>{capacity}</output><button type="button" onClick={() => setCapacity((value) => Math.min(10, value + 1))}>+</button></span></label>
            <label className="form-grid__wide">Description <span className="field-hint">optional</span><textarea value={description} onChange={(event) => setDescription(event.target.value)} placeholder="Share the plan, experience level, or anything people should know." /></label>
          </div>
          <div className={`form-error${formError ? " is-visible" : ""}`} aria-live="polite">{formError || " "}</div>
          <div className="modal-actions"><button className="secondary-button" type="button" onClick={onClose}>Cancel</button><button className="primary-button" type="submit">Post workout<Icon name="arrow" size={17} /></button></div>
        </form>
      </section>
    </div>
  )
}

export default function Board({ currentUser, workouts, loading, error, onJoin, onLeave, onCreate, onCancel, onNavigate, onLogout, onRetry }: BoardProps) {
  const [filter, setFilter] = useState<"ALL" | MuscleGroup>("ALL")
  const [searchOpen, setSearchOpen] = useState(false)
  const [search, setSearch] = useState("")
  const [modalOpen, setModalOpen] = useState(false)
  const [cancelTarget, setCancelTarget] = useState<Workout | null>(null)
  const [toast, setToast] = useState("")

  const visibleWorkouts = useMemo(() => {
    const query = search.trim().toLowerCase()
    return workouts.filter((workout) =>
      (filter === "ALL" || workout.muscleGroup === filter) &&
      (!query || workout.title.toLowerCase().includes(query) || workout.location.toLowerCase().includes(query)),
    )
  }, [filter, search, workouts])
  const openCount = workouts.filter(({ spotsLeft }) => spotsLeft > 0).length

  const showComingSoon = () => {
    setToast("Coming soon")
    window.setTimeout(() => setToast(""), 2400)
  }

  return (
    <div className="board-shell">
      <aside className="board-sidebar">
        <button className="board-logo" type="button" onClick={() => onNavigate("home")}><span><Icon name="logo" size={23} /></span>CO-LIFT</button>
        <div className="user-card"><Avatar person={currentUser} /><div><strong>{currentUser.fullName}</strong><span>{currentUser.email || `@${currentUser.fullName.toLowerCase().replace(/\s+/g, "")}`}</span></div></div>
        <nav className="board-nav" aria-label="Primary navigation">
          <button type="button" onClick={() => onNavigate("home")}><Icon name="home" /><span>Home</span></button>
          <button className="active" type="button"><Icon name="board" /><span>Board</span><kbd>B</kbd></button>
          <button type="button" onClick={() => setModalOpen(true)}><Icon name="plus" /><span>Create Workout</span></button>
          <button type="button" onClick={() => onNavigate("profile")}><Icon name="user" /><span>Profile</span></button>
          <button type="button" onClick={showComingSoon}><Icon name="settings" /><span>Settings</span></button>
        </nav>
        <div className="lift-card"><span><Icon name="dumbbell" size={22} /></span><h3>Ready to lift?</h3><p>Post a workout and find your crew.</p><button type="button" onClick={() => setModalOpen(true)}>Create workout</button></div>
        <button className="sign-out" type="button" onClick={onLogout}><Icon name="logout" size={18} />Sign out</button>
      </aside>

      <main className="board-main">
        <header className="board-header">
          <div><span className="eyebrow">PURDUE COREC</span><h1>Workout Board</h1><p>Find a workout. Meet your people. Get stronger together.</p></div>
          <div className="header-actions">
            <div className={`search-control${searchOpen ? " is-open" : ""}`}>
              {searchOpen && <input autoFocus value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search workouts" aria-label="Search workouts" />}
              <button type="button" aria-label={searchOpen ? "Close search" : "Search workouts"} onClick={() => { if (searchOpen && search) setSearch(""); else setSearchOpen((open) => !open) }}><Icon name={searchOpen && search ? "close" : "search"} /></button>
            </div>
            <button className="primary-button" type="button" onClick={() => setModalOpen(true)}><Icon name="plus" size={18} />New workout</button>
          </div>
        </header>

        <div className="board-toolbar">
          <div className="filter-scroll">{FILTERS.map((item) => <button className={filter === item.value ? "active" : ""} type="button" key={item.value} onClick={() => setFilter(item.value)}>{item.label}</button>)}</div>
          <span className="live-count"><i />{openCount} workout{openCount === 1 ? "" : "s"} open</span>
        </div>

        {error && <div className="error-banner"><div><strong>Couldn’t load workouts</strong><span>{error}</span></div><button type="button" onClick={onRetry}>Retry</button></div>}

        {loading ? (
          <div className="workout-grid" aria-label="Loading workouts">{Array.from({ length: 6 }, (_, index) => <div className="skeleton-card" key={index}><i /><span /><span /><span /><b /></div>)}</div>
        ) : visibleWorkouts.length ? (
          <div className="workout-grid">{visibleWorkouts.map((workout) => <WorkoutCard key={workout.id} workout={workout} currentUser={currentUser} onJoin={onJoin} onLeave={onLeave} onRequestCancel={setCancelTarget} />)}</div>
        ) : (
          <div className="empty-state"><span><Icon name="dumbbell" size={32} /></span><h2>{workouts.length ? "No matching workouts" : "No workouts yet."}</h2><p>{workouts.length ? "Try a different filter or search term." : "Be the first to post one."}</p><button className="primary-button" type="button" onClick={() => setModalOpen(true)}><Icon name="plus" size={18} />New workout</button></div>
        )}
      </main>

      {modalOpen && <CreateWorkoutModal onClose={() => setModalOpen(false)} onSubmit={onCreate} />}
      {cancelTarget && <div className="modal-backdrop"><section className="confirm-modal" role="alertdialog" aria-modal="true" aria-labelledby="cancel-title"><span className="confirm-icon"><Icon name="close" /></span><h2 id="cancel-title">Cancel this workout?</h2><p>This will remove “{cancelTarget.title}” from the board for everyone.</p><div className="modal-actions"><button className="secondary-button" type="button" onClick={() => setCancelTarget(null)}>Keep workout</button><button className="danger-button" type="button" onClick={() => { onCancel(cancelTarget.id); setCancelTarget(null); setToast("Workout cancelled") }}>Cancel workout</button></div></section></div>}
      <div className={`toast${toast ? " is-visible" : ""}`} role="status"><Icon name="check" size={16} />{toast}</div>
    </div>
  )
}
