import React from "react";
import CampusLogo from "../shared/CampusLogo";

export default function BootScreen() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-background text-foreground font-sans gap-4">
      <CampusLogo size={42} showText={false} />
      <div className="w-7 h-7 border-2 border-[#E1306C] border-t-transparent rounded-full animate-spin" />
      <span className="text-xs text-muted-foreground font-medium">Connecting to CampusConnect workspace…</span>
    </div>
  );
}
