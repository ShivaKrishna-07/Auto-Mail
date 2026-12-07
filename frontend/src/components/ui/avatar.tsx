import * as React from "react"

import { cn } from "@/lib/utils"

// The pitch video's sender colours, picked by the initial so a sender keeps one colour
const COLORS = ["#1a73e8", "#e8710a", "#188038", "#a142f4", "#d93025", "#12b5cb", "#c26401"]

/** A sender's initial in a coloured circle */
function Avatar({
  initial,
  size = 36,
  className,
}: {
  initial: string
  size?: number
  className?: string
}) {
  const letter = initial || "?"
  return (
    <span
      aria-hidden
      className={cn(
        "inline-grid shrink-0 place-items-center rounded-full font-extrabold text-white select-none",
        className
      )}
      style={{
        width: size,
        height: size,
        fontSize: size * 0.42,
        background: COLORS[letter.charCodeAt(0) % COLORS.length],
      }}
    >
      {letter}
    </span>
  )
}

export { Avatar }
