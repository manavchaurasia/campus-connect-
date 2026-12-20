const IG_PALETTE = [
  "linear-gradient(135deg, #833AB4, #E1306C)",
  "linear-gradient(135deg, #E1306C, #F77737)",
  "linear-gradient(135deg, #FD1D1D, #FCAF45)",
  "linear-gradient(135deg, #833AB4, #F77737)",
  "linear-gradient(135deg, #E1306C, #833AB4)",
];

export function initials(name) {
  return (name || "?")
    .split(" ")
    .filter(Boolean)
    .map((w) => w[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

export function avatarColor(seed) {
  let h = 0;
  for (const c of seed || "?") h = (h * 31 + c.charCodeAt(0)) % IG_PALETTE.length;
  return IG_PALETTE[h];
}

export function formatRelativeTime(dateInput) {
  if (!dateInput) return "";
  const date = new Date(dateInput);
  if (Number.isNaN(date.getTime())) return String(dateInput);
  const diffSec = Math.floor((Date.now() - date.getTime()) / 1000);
  if (diffSec < 60) return "Just now";
  const mins = Math.floor(diffSec / 60);
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  if (days < 7) return `${days}d ago`;
  return date.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
}

export function uid() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}
