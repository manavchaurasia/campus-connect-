import React from "react";
import { Sparkles } from "lucide-react";

export default function Empty({ title = "Nothing here yet", icon: Icon = Sparkles, action, children }) {
  return (
    <div className="cc-empty">
      <div className="w-12 h-12 rounded-2xl ig-gradient-soft flex items-center justify-center text-[#E1306C] mb-1">
        <Icon size={22} />
      </div>
      <div className="font-display font-bold text-base text-foreground">{title}</div>
      {children && <div className="text-muted-foreground text-xs max-w-md leading-relaxed">{children}</div>}
      {action && <div className="mt-2">{action}</div>}
    </div>
  );
}
