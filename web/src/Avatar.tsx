import "./avatar.css";

function initials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  return ((parts[0]?.[0] ?? "?") + (parts.length > 1 ? parts[parts.length - 1][0] : "")).toUpperCase();
}

// One avatar for every spot in the app. Pass the className the spot already uses
// (e.g. "sidebar-avatar") so its existing sizing keeps working.
export default function Avatar({
  name,
  url,
  className = "",
  size,
}: {
  name: string;
  url?: string | null;
  className?: string;
  size?: number; // optional px override
}) {
  const style = size ? { width: size, height: size, fontSize: Math.round(size * 0.38) } : undefined;
  if (url) {
    return <img className={className} src={url} alt={name} style={style} loading="lazy" />;
  }
  return (
    <span className={`avatar-fallback ${className}`} style={style} role="img" aria-label={name}>
      {initials(name)}
    </span>
  );
}
