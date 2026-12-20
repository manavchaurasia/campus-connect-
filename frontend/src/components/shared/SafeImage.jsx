import React, { useState, useEffect } from "react";
import { ImageOff } from "lucide-react";
import { cn } from "@/lib/utils";

function resolveMediaUrl(src) {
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

export default function SafeImage({
  src,
  alt = "Campus image",
  className = "",
  fallbackClassName = "",
  onClick,
}) {
  const [failed, setFailed] = useState(false);
  const resolvedSrc = resolveMediaUrl(src);

  useEffect(() => {
    setFailed(false);
  }, [resolvedSrc]);

  if (!resolvedSrc || failed) {
    return (
      <div
        className={cn(
          "flex flex-col items-center justify-center bg-muted/60 text-muted-foreground gap-1 select-none",
          fallbackClassName || className
        )}
      >
        <ImageOff size={20} className="opacity-60" />
        <span className="text-[10px] font-medium opacity-75">Image unavailable</span>
      </div>
    );
  }

  return (
    <img
      src={resolvedSrc}
      alt={alt}
      onError={() => setFailed(true)}
      onClick={onClick}
      className={cn(onClick && "cursor-zoom-in", className)}
      loading="lazy"
    />
  );
}
