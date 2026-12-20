import React from "react";
import CampusLogo from "../shared/CampusLogo";

export default function SplashScreen() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-background text-foreground relative">
      <div className="flex flex-col items-center gap-5 z-10 p-6 text-center max-w-sm">
        <CampusLogo size={52} showText={false} />
        <div>
          <div className="text-2xl font-extrabold tracking-tight text-foreground">
            Campus<span className="ig-gradient-text">Connect</span>
          </div>
          <div className="text-xs text-muted-foreground mt-1">
            Unified Institutional Network & Campus Services
          </div>
        </div>
        <div className="w-44 h-1.5 rounded-full bg-muted overflow-hidden relative">
          <div
            className="h-full ig-gradient-full rounded-full"
            style={{ animation: "ccSplashLoad 0.8s ease forwards" }}
          />
        </div>
      </div>
      <style>{`@keyframes ccSplashLoad { from{width:0%} to{width:100%} }`}</style>
    </div>
  );
}
