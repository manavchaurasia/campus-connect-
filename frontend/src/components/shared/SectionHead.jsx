import React from "react";

export default function SectionHead({ title, sub, action, eyebrow }) {
  return (
    <div className="flex justify-between items-start mb-6 gap-4 flex-wrap">
      <div>
        {eyebrow && <div className="cc-eyebrow mb-1.5">{eyebrow}</div>}
        <h1 className="font-display font-extrabold text-2xl sm:text-3xl tracking-tight text-foreground leading-tight">
          {title}
        </h1>
        {sub && <p className="text-muted-foreground text-xs sm:text-sm mt-1 max-w-2xl leading-relaxed">{sub}</p>}
      </div>
      {action && <div className="flex-none pt-1">{action}</div>}
    </div>
  );
}
