import { useState, type ReactNode } from "react"
import "./home.css";

type IconName =
  | "home"
  | "board"
  | "plus"
  | "user"
  | "settings"
  | "heart"
  | "comment"
  | "share"
  | "more"
  | "bolt"

function Icon({ name, size = 21, filled = false }: { name: IconName; size?: number; filled?: boolean }) {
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
    settings: (
      <>
        <circle cx="12" cy="12" r="3" />
        <path d="M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1-2.8 2.8-.1-.1a1.7 1.7 0 0 0-1.9-.3 1.7 1.7 0 0 0-1 1.6v.2h-4V21a1.7 1.7 0 0 0-1-1.6 1.7 1.7 0 0 0-1.9.3l-.1.1L4.2 17l.1-.1a1.7 1.7 0 0 0 .3-1.9A1.7 1.7 0 0 0 3 14H2.8v-4H3a1.7 1.7 0 0 0 1.6-1 1.7 1.7 0 0 0-.3-1.9L4.2 7 7 4.2l.1.1a1.7 1.7 0 0 0 1.9.3A1.7 1.7 0 0 0 10 3v-.2h4V3a1.7 1.7 0 0 0 1 1.6 1.7 1.7 0 0 0 1.9-.3l.1-.1L19.8 7l-.1.1a1.7 1.7 0 0 0-.3 1.9 1.7 1.7 0 0 0 1.6 1h.2v4H21a1.7 1.7 0 0 0-1.6 1Z" />
      </>
    ),
    heart: <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1.1L12 21l7.8-7.5 1.1-1.1a5.5 5.5 0 0 0-.1-7.8Z" />,
    comment: <path d="M21 11.5a8.3 8.3 0 0 1-9 8.3 9.2 9.2 0 0 1-3.6-.9L3 21l1.8-5a8.5 8.5 0 1 1 16.2-4.5Z" />,
    share: (
      <>
        <circle cx="18" cy="5" r="2.5" />
        <circle cx="6" cy="12" r="2.5" />
        <circle cx="18" cy="19" r="2.5" />
        <path d="m8.2 10.8 7.6-4.5M8.2 13.2l7.6 4.5" />
      </>
    ),
    more: (
      <>
        <circle cx="5" cy="12" r="1" fill="currentColor" stroke="none" />
        <circle cx="12" cy="12" r="1" fill="currentColor" stroke="none" />
        <circle cx="19" cy="12" r="1" fill="currentColor" stroke="none" />
      </>
    ),
    bolt: <path d="m13 2-8 12h7l-1 8 8-12h-7l1-8Z" />,
  }

  return (
    <svg
      aria-hidden="true"
      fill={filled ? "currentColor" : "none"}
      height={size}
      viewBox="0 0 24 24"
      width={size}
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="1.8"
    >
      {paths[name]}
    </svg>
  )
}

const avatars = {
  ava: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=160&q=80",
  marcus: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=160&q=80",
  nia: "https://images.unsplash.com/photo-1531123897727-8f129e1688ce?auto=format&fit=crop&w=160&q=80",
  theo: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=160&q=80",
  maya: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=160&q=80",
  jordan: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=160&q=80",
}

const stories = [
  { name: "Your story", image: avatars.ava, own: true },
  { name: "Marcus", image: avatars.marcus },
  { name: "Nia", image: avatars.nia },
  { name: "Theo", image: avatars.theo },
  { name: "Maya", image: avatars.maya },
  { name: "Jordan", image: avatars.jordan },
]

const posts = [
  {
    id: 1,
    name: "Nia Thompson",
    handle: "@niat",
    avatar: avatars.nia,
    time: "18 min",
    image: "https://images.unsplash.com/photo-1722925541142-5db2668ca492?auto=format&fit=crop&w=1100&q=88",
    imagePosition: "center 40%",
    likes: 128,
    comments: 14,
    caption: "Leg day at the CoRec, come join Thursday 6pm!",
    workout: true,
    liked: true,
  },
  {
    id: 2,
    name: "Marcus Lee",
    handle: "@marcuslifts",
    avatar: avatars.marcus,
    time: "1 hr",
    image: "https://images.unsplash.com/photo-1517963879433-6ad2b056d712?auto=format&fit=crop&w=1100&q=88",
    imagePosition: "center",
    likes: 94,
    comments: 8,
    caption: "New bench PR. The 225 club is getting closer every week.",
    workout: false,
    liked: false,
  },
  {
    id: 3,
    name: "Theo Wilson",
    handle: "@theow",
    avatar: avatars.theo,
    time: "3 hr",
    image: "https://images.unsplash.com/photo-1605296867724-fa87a8ef53fd?auto=format&fit=crop&w=1100&q=88",
    imagePosition: "center",
    likes: 211,
    comments: 19,
    caption: "Pull day crew showed up. Same time next Saturday?",
    workout: true,
    liked: false,
  },
]

const suggestions = [
  { id: 1, name: "Maya Chen", detail: "14 mutuals", image: avatars.maya },
  { id: 2, name: "Jordan Bell", detail: "Purdue '26", image: avatars.jordan },
  { id: 3, name: "Eli Harper", detail: "8 mutuals", image: avatars.marcus },
]

export default function Home({
  user,
  onLogout,
  onNavigate,
}: {
  user: { id: string; fullName: string; email: string };
  onLogout: () => void;
  onNavigate: (destination: string) => void;
}) {
  const [liked, setLiked] = useState<number[]>([1])
  const [joined, setJoined] = useState<number[]>([])
  const [following, setFollowing] = useState<number[]>([])

  const handle = "@" + user.email.split("@")[0]

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <img className="sidebar-avatar" src={avatars.ava} alt={user.fullName} />

        <nav className="main-nav" aria-label="Primary navigation">
          <button className="active" type="button"><Icon name="home" /><span>Home</span></button>
          <button type="button" onClick={() => onNavigate("board")}><Icon name="board" /><span>Board</span><b>B</b></button>
          <button type="button" onClick={() => onNavigate("board")}><Icon name="plus" /><span>Create Workout</span></button>  
          <button type="button"><Icon name="user" /><span>Profile</span></button>
          <button type="button" onClick={onLogout}><Icon name="settings" /><span>Sign out</span></button>
        </nav>

        <div className="wordmark"><span className="mark-dot" /> CO-LIFT</div>
      </aside>

      <main className="home">
        <section className="feed" aria-label="Home feed">
          <div className="feed-heading">
            <div>
              <span className="eyebrow">PURDUE COREC</span>
              <h1>Home</h1>
            </div>
            <button className="activity-button" type="button" aria-label="Activity">
              <Icon name="bolt" size={18} />
            </button>
          </div>

          <div className="stories" aria-label="Stories">
            {stories.map((story) => (
              <button className="story" type="button" key={story.name}>
                <span className={`story-ring${story.own ? " own" : ""}`}>
                  <img src={story.image} alt="" />
                  {story.own && <i>+</i>}
                </span>
                <span>{story.name}</span>
              </button>
            ))}
          </div>

          <div className="post-list">
            {posts.map((post) => {
              const isLiked = liked.includes(post.id)
              const isJoined = joined.includes(post.id)
              return (
                <article className="post-card" key={post.id}>
                  <header className="post-header">
                    <img src={post.avatar} alt="" />
                    <div>
                      <strong>{post.name}</strong>
                      <span>{post.handle} · {post.time}</span>
                    </div>
                    <button type="button" aria-label={`More options for ${post.name}`}>
                      <Icon name="more" size={20} />
                    </button>
                  </header>

                  <img
                    className="post-image"
                    src={post.image}
                    alt={`${post.name} strength training at the gym`}
                    style={{ objectPosition: post.imagePosition }}
                  />

                  <div className="post-content">
                    <div className="post-actions">
                      <button
                        className={isLiked ? "liked" : ""}
                        type="button"
                        aria-label={isLiked ? "Unlike post" : "Like post"}
                        onClick={() => setLiked((items) => isLiked ? items.filter((id) => id !== post.id) : [...items, post.id])}
                      >
                        <Icon name="heart" filled={isLiked} />
                      </button>
                      <button type="button" aria-label={`View ${post.comments} comments`}><Icon name="comment" /></button>
                      <button type="button" aria-label="Share post"><Icon name="share" /></button>
                      {post.workout && (
                        <button
                          className={`join-pill${isJoined ? " joined" : ""}`}
                          type="button"
                          onClick={() => setJoined((items) => isJoined ? items.filter((id) => id !== post.id) : [...items, post.id])}
                        >
                          {isJoined ? "Joined" : "Join workout"}
                        </button>
                      )}
                    </div>
                    <strong className="like-count">{post.likes + (isLiked ? 1 : 0)} likes</strong>
                    <p><strong>{post.handle}</strong> {post.caption}</p>
                    <button className="comments-link" type="button">View all {post.comments} comments</button>
                  </div>
                </article>
              )
            })}
          </div>
        </section>

        <aside className="suggestions" aria-label="Suggested people">
          <div className="mini-profile">
            <img src={avatars.ava} alt="" />
            <div><strong>{user.fullName}</strong><span>{handle}</span></div>
            <button type="button">View</button>
          </div>

          <div className="suggestion-card">
            <div className="suggestion-title"><strong>Suggested people</strong><button type="button">See all</button></div>
            {suggestions.map((person) => {
              const isFollowing = following.includes(person.id)
              return (
                <div className="suggestion-person" key={person.id}>
                  <img src={person.image} alt="" />
                  <div><strong>{person.name}</strong><span>{person.detail}</span></div>
                  <button
                    className={isFollowing ? "following" : ""}
                    type="button"
                    onClick={() => setFollowing((items) => isFollowing ? items.filter((id) => id !== person.id) : [...items, person.id])}
                  >
                    {isFollowing ? "Following" : "Follow"}
                  </button>
                </div>
              )
            })}
          </div>

          <p className="legal">ABOUT · HELP · PRIVACY · TERMS<br />© 2025 CO-LIFT</p>
        </aside>
      </main>
    </div>
  )
}



