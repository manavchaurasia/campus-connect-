import React from "react";
import { cn } from "@/lib/utils";

export default function CampusLogo({ size = 30, showText = true, className = "" }) {
  return (
    <div className={cn("flex items-center gap-2.5 select-none", className)}>
      <div
        className="rounded-xl ig-gradient-full text-white flex items-center justify-center flex-none font-bold shadow-ig"
        style={{ width: size, height: size }}
      >
        <svg width={size * 0.56} height={size * 0.56} viewBox="0 0 24 24" fill="none">
          <path d="M12 3L2 8L12 13L22 8L12 3Z" fill="currentColor" />
          <path
            d="M5 11.5V16.5C5 19 8.1 21 12 21C15.9 21 19 19 19 16.5V11.5"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <path d="M22 9V16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </svg>
      </div>
      {showText && (
        <span className="font-display font-extrabold text-base tracking-tight text-foreground leading-none">
          Campus<span className="ig-gradient-text">Connect</span>
        </span>
      )}
    </div>
  );
}
