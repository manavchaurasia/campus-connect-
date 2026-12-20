import * as React from "react"
import { cva } from "class-variance-authority"
import { cn } from "@/lib/utils"

const badgeVariants = cva(
  "inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2",
  {
    variants: {
      variant: {
        default:
          "border-transparent ig-gradient text-white",
        secondary:
          "border-transparent bg-secondary text-secondary-foreground hover:bg-secondary/80",
        destructive:
          "border-transparent bg-[#FD1D1D]/15 text-[#FD1D1D] border-[#FD1D1D]/30",
        outline: "text-foreground border-border bg-muted/40",
        student: "border-[#833AB4]/30 bg-[#833AB4]/10 text-[#833AB4] dark:border-[#833AB4]/50 dark:bg-[#833AB4]/20 dark:text-purple-300",
        faculty: "border-[#E1306C]/30 bg-[#E1306C]/10 text-[#E1306C] dark:border-[#E1306C]/50 dark:bg-[#E1306C]/20 dark:text-pink-300",
        club: "border-[#FD1D1D]/30 bg-[#FD1D1D]/10 text-[#FD1D1D] dark:border-[#FD1D1D]/50 dark:bg-[#FD1D1D]/20 dark:text-red-300",
        placement: "border-[#F77737]/30 bg-[#F77737]/10 text-[#F77737] dark:border-[#F77737]/50 dark:bg-[#F77737]/20 dark:text-orange-300",
        admin: "border-[#FCAF45]/40 bg-[#FCAF45]/15 text-amber-800 dark:border-[#FCAF45]/50 dark:bg-[#FCAF45]/20 dark:text-amber-300",
        success: "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
        warning: "border-[#F77737]/30 bg-[#F77737]/10 text-[#F77737] dark:text-orange-300",
        tag: "border-border bg-muted/50 text-muted-foreground font-medium",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
)

function Badge({ className, variant, ...props }) {
  return (
    <div className={cn(badgeVariants({ variant }), className)} {...props} />
  )
}

export { Badge, badgeVariants }
