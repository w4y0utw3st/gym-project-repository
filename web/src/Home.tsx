import { useCallback, useEffect, useState, type ReactNode } from "react"
import "./home.css";
import Avatar from "./Avatar";
import CreatePostModal from "./CreatePostModal";
import { fetchPosts, likePost, unlikePost, deletePost, joinWorkout, leaveWorkout, formatWhen, timeAgo, type Post, type FeedWorkout } from "./posts";
import "./createpost.css";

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
  user: { id: string; fullName: string; email: string; profilePicUrl?: string | null };
  onLogout: () => void;
  onNavigate: (destination: string) => void;
}) {
  const [posts, setPosts] = useState<Post[]>([])
  const [feedLoading, setFeedLoading] = useState(true)
  const [feedError, setFeedError] = useState<string | null>(null)
  const [postOpen, setPostOpen] = useState(false)

  const loadFeed = useCallback(async () => {
    try {
      setPosts(await fetchPosts())
      setFeedError(null)
    } catch (err) {
      setFeedError(err instanceof Error ? err.message : "Could not load posts")
    } finally {
      setFeedLoading(false)
    }
  }, [])

  useEffect(() => { void loadFeed() }, [loadFeed])

  // Optimistic like: flip it on screen immediately, then tell the server; reload if it fails
  async function toggleLike(post: Post) {
    setPosts((items) => items.map((p) => p.id === post.id
      ? { ...p, likedByMe: !p.likedByMe, likeCount: p.likeCount + (p.likedByMe ? -1 : 1) }
      : p))
    try {
      await (post.likedByMe ? unlikePost(post.id) : likePost(post.id))
    } catch {
      void loadFeed()
    }
  }

  async function toggleJoin(w: FeedWorkout) {
    try {
      await (w.joinedByMe ? leaveWorkout(w.id) : joinWorkout(w.id))
    } catch (err) {
      window.alert(err instanceof Error ? err.message : "Could not update your spot")
    }
    await loadFeed()
  }

  async function removePost(post: Post) {
    if (!window.confirm("Delete this post?")) return
    setPosts((items) => items.filter((p) => p.id !== post.id))
    try { await deletePost(post.id) } catch { void loadFeed() }
  }
  const [following, setFollowing] = useState<number[]>([])

  const handle = "@" + user.email.split("@")[0]

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <Avatar className="sidebar-avatar" name={user.fullName} url={user.profilePicUrl} />

        <nav className="main-nav" aria-label="Primary navigation">
          <button className="active" type="button"><Icon name="home" /><span>Home</span></button>
          <button type="button" onClick={() => onNavigate("board")}><Icon name="board" /><span>Board</span><b>B</b></button>
          <button type="button" onClick={() => onNavigate("create")}><Icon name="plus" /><span>Create Workout</span></button>  
          <button type="button" onClick={() => onNavigate("profile")}><Icon name="user" /><span>Profile</span></button>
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
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <button className="new-post-button" type="button" onClick={() => setPostOpen(true)}>+ New post</button>
              <button className="activity-button" type="button" aria-label="Activity">
              <Icon name="bolt" size={18} />
            </button>
            </div>
          </div>

          <div className="stories" aria-label="Stories">
            {stories.map((story) => (
              <button className="story" type="button" key={story.name}>
                <span className={`story-ring${story.own ? " own" : ""}`}>
                  {story.own
                    ? <Avatar name={user.fullName} url={user.profilePicUrl} />
                    : <img src={story.image} alt="" />}
                  {story.own && <i>+</i>}
                </span>
                <span>{story.name}</span>
              </button>
            ))}
          </div>

          {feedError && <div className="feed-empty" role="alert">{feedError} <button type="button" onClick={() => void loadFeed()}>Retry</button></div>}
          {!feedError && feedLoading && <div className="feed-empty">Loading posts...</div>}
          {!feedError && !feedLoading && posts.length === 0 && (
            <div className="feed-empty">No posts yet. Be the first to share your workout.</div>
          )}

          <div className="post-list">
            {posts.map((post) => {
              const mine = post.author.id === user.id
              return (
                <article className="post-card" key={post.id}>
                  <header className="post-header">
                    <Avatar name={post.author.fullName} url={post.author.profilePicUrl} size={42} />
                    <div>
                      <strong>{post.author.fullName}</strong>
                      <span>{post.author.handle} · {timeAgo(post.createdAt)}</span>
                    </div>
                    {mine && (
                      <button type="button" aria-label="Delete post" onClick={() => void removePost(post)}>
                        <Icon name="more" size={20} />
                      </button>
                    )}
                  </header>

                  {post.imageUrl && (
                    <img className="post-image" src={post.imageUrl} alt={`Photo from ${post.author.fullName}`} />
                  )}

                  {post.workout && (
                    <div className="post-workout">
                      <div>
                        <strong>{post.workout.title}</strong>
                        <span>{formatWhen(post.workout.startsAt)} · {post.workout.location}</span>
                        <span>{post.workout.capacity - post.workout.spotsLeft}/{post.workout.capacity} spots filled</span>
                      </div>
                      {post.workout.hosting ? (
                        <button type="button" disabled>Hosting</button>
                      ) : post.workout.joinedByMe ? (
                        <button className="is-joined" type="button" onClick={() => void toggleJoin(post.workout!)}>Joined</button>
                      ) : post.workout.spotsLeft <= 0 ? (
                        <button type="button" disabled>Full</button>
                      ) : (
                        <button type="button" onClick={() => void toggleJoin(post.workout!)}>Join workout</button>
                      )}
                    </div>
                  )}

                  <div className="post-content">
                    <div className="post-actions">
                      <button
                        className={post.likedByMe ? "liked" : ""}
                        type="button"
                        aria-label={post.likedByMe ? "Unlike post" : "Like post"}
                        onClick={() => void toggleLike(post)}
                      >
                        <Icon name="heart" filled={post.likedByMe} />
                      </button>
                      <button type="button" aria-label="Comments (coming soon)"><Icon name="comment" /></button>
                      <button type="button" aria-label="Share post"><Icon name="share" /></button>
                    </div>
                    <strong className="like-count">{post.likeCount} {post.likeCount === 1 ? "like" : "likes"}</strong>
                    {post.caption && <p><strong>{post.author.handle}</strong> {post.caption}</p>}
                  </div>
                </article>
              )
            })}
          </div>
        </section>

        <aside className="suggestions" aria-label="Suggested people">
          <div className="mini-profile">
            <Avatar name={user.fullName} url={user.profilePicUrl} size={48} />
            <div><strong>{user.fullName}</strong><span>{handle}</span></div>
            <button type="button" onClick={() => onNavigate("profile")}>View</button>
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

      {postOpen && (
        <CreatePostModal
          onClose={() => setPostOpen(false)}
          onCreated={(post) => setPosts((items) => [post, ...items])}
        />
      )}
    </div>
  )
}
