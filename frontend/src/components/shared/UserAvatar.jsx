import React, { useState, useEffect } from "react";
import { cn } from "@/lib/utils";
import { avatarColor, initials } from "@/utils";

function resolveAvatarUrl(src) {
  if (!src || typeof src !== "string") return src;
  if (
    typeof window !== "undefined" &&
    window.location.hostname !== "localhost" &&
    src.startsWith("http://localhost:5000/uploads/")
  ) {
    return src.replace("http://localhost:5000", "");
  }
  return src;
}

export default function UserAvatar({
  name,
  src,
  size = 36,
  ring = false,
  className = "",
}) {
  const [imgError, setImgError] = useState(false);
  const resolvedSrc = resolveAvatarUrl(src);

  useEffect(() => {
    setImgError(false);
  }, [resolvedSrc]);

  const showImg = Boolean(resolvedSrc) && !imgError;

  const inner = (
    <div
      className={cn(
        "rounded-full overflow-hidden flex items-center justify-center flex-none select-none font-display font-bold text-white",
        ring && "border-2 border-card",
        !ring && className
      )}
      style={{
        width: size,
        height: size,
        background: showImg ? "transparent" : avatarColor(name),
        fontSize: Math.max(10, Math.round(size * 0.36)),
      }}
    >
      {showImg ? (
        <img
          src={resolvedSrc}
          alt={name || "User avatar"}
          className="w-full h-full object-cover"
          onError={() => setImgError(true)}
        />
      ) : (
        <span>{initials(name)}</span>
      )}
    </div>
  );

  if (!ring) return inner;

  return (
    <div
      className={cn("rounded-full ig-ring flex-none inline-flex items-center justify-center", className)}
      style={{ width: size + 4, height: size + 4 }}
    >
      {inner}
    </div>
  );
}
