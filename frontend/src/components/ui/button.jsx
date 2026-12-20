import * as React from "react"
import { cva } from "class-variance-authority"
import { cn } from "@/lib/utils"

const buttonVariants = cva(
  "inline-flex items-center justify-center whitespace-nowrap rounded-xl text-sm font-semibold ring-offset-background transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 active:scale-[0.98]",
  {
    variants: {
      variant: {
        default:
          "ig-gradient text-white shadow-sm hover:shadow-ig hover:-translate-y-px hover:brightness-105",
        destructive:
          "bg-[#FD1D1D]/10 text-[#FD1D1D] border border-[#FD1D1D]/30 hover:bg-[#FD1D1D]/15 hover:-translate-y-px",
        outline:
          "border border-input bg-card hover:bg-accent hover:text-accent-foreground hover:border-[#E1306C]/40 hover:-translate-y-px",
        secondary:
          "bg-secondary text-secondary-foreground hover:bg-secondary/80 hover:-translate-y-px",
        ghost: "hover:bg-accent hover:text-accent-foreground",
        link: "text-[#E1306C] underline-offset-4 hover:underline",
        accent:
          "bg-gradient-to-r from-[#E1306C] via-[#FD1D1D] to-[#F77737] text-white shadow-sm hover:shadow-ig hover:-translate-y-px",
        logout:
          "bg-[#FD1D1D]/10 text-[#FD1D1D] border border-[#FD1D1D]/25 hover:bg-[#FD1D1D]/15 rounded-full hover:-translate-y-px",
      },
      size: {
        default: "h-10 px-4 py-2",
        sm: "h-8 rounded-lg px-3 text-xs",
        lg: "h-11 rounded-xl px-8",
        icon: "h-9 w-9 rounded-xl",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

const Button = React.forwardRef(({ className, variant, size, ...props }, ref) => {
  return (
    <button
      className={cn(buttonVariants({ variant, size, className }))}
      ref={ref}
      {...props}
    />
  )
})
Button.displayName = "Button"

export { Button, buttonVariants }
