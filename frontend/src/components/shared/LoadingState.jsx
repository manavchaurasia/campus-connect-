import React from "react";
import { AlertCircle, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";

export function LoadingState({ label = "Loading from MongoDB..." }) {
  return (
    <div className="flex flex-col items-center justify-center py-12 gap-3 text-center">
      <div className="w-8 h-8 rounded-full border-2 border-[#E1306C] border-t-transparent animate-spin" />
      <span className="text-xs font-medium text-muted-foreground">{label}</span>
    </div>
  );
}

export function ErrorState({ message = "Failed to load data.", onRetry }) {
  return (
    <div className="rounded-2xl border border-[#FD1D1D]/25 bg-[#FD1D1D]/5 p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
      <div className="flex items-start gap-3">
        <AlertCircle size={18} className="text-[#FD1D1D] flex-none mt-0.5" />
        <div>
          <div className="text-sm font-semibold text-foreground">Unable to fetch live data</div>
          <div className="text-xs text-muted-foreground mt-0.5">{message}</div>
        </div>
      </div>
      {onRetry && (
        <Button variant="outline" size="sm" onClick={onRetry} className="gap-1.5 text-xs">
          <RefreshCw size={13} />
          Retry
        </Button>
      )}
    </div>
  );
}
