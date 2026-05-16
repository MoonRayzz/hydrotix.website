import * as React from "react"
import { cn } from "@/lib/utils"

function Input({ className, type, ...props }: React.ComponentProps<"input">) {
  return (
    <input
      type={type}
      data-slot="input"
      className={cn(
        "flex h-10 w-full rounded-lg border border-[#313949] bg-[#050e1c] px-3 py-2 text-sm text-white transition-colors file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-outline-variant focus-visible:outline-none focus-visible:border-[#97f3e2] focus-visible:ring-1 focus-visible:ring-[#97f3e2] disabled:cursor-not-allowed disabled:opacity-50 font-['Plus_Jakarta_Sans',sans-serif]",
        className
      )}
      {...props}
    />
  )
}

export { Input }