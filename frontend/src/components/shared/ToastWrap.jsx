import React from "react";

export default function ToastWrap({ toasts }) {
  return (
    <div className="fixed bottom-6 right-6 z-[999] flex flex-col gap-2.5 items-end pointer-events-none max-w-sm w-full px-4 sm:px-0">
      {toasts.map((t) => (
        <div key={t.id} className="cc-toast pointer-events-auto">
          <div className="w-2.5 h-2.5 rounded-full ig-gradient-full flex-none" />
          <span className="flex-1 text-xs sm:text-[13px] font-medium leading-snug">{t.msg}</span>
        </div>
      ))}
    </div>
  );
}
