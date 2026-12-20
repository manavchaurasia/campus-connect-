import React, { useEffect } from "react";
import { X } from "lucide-react";
import SafeImage from "./SafeImage";

export default function ImageLightbox({ src, title, onClose }) {
  useEffect(() => {
    if (!src) return;
    const onKey = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [src, onClose]);

  if (!src) return null;

  return (
    <div
      className="fixed inset-0 z-[1000] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in"
      onClick={onClose}
    >
      <div
        className="relative max-w-4xl w-full max-h-[90vh] flex flex-col items-center"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          className="absolute -top-10 right-0 w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors"
          aria-label="Close preview"
        >
          <X size={18} />
        </button>
        <SafeImage
          src={src}
          alt={title || "Full view"}
          className="max-h-[82vh] w-auto max-w-full rounded-2xl object-contain shadow-2xl border border-white/10"
        />
        {title && (
          <div className="mt-3 text-xs font-medium text-white/90 bg-black/50 px-3.5 py-1.5 rounded-full">
            {title}
          </div>
        )}
      </div>
    </div>
  );
}
