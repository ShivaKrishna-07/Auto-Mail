import { mergeProps } from "@base-ui/react/merge-props"
import { useRender } from "@base-ui/react/use-render"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"

const badgeVariants = cva(
  "group/badge inline-flex h-6 w-fit shrink-0 items-center justify-center gap-1.5 overflow-hidden rounded-full border border-transparent px-2.5 text-[11px] font-bold whitespace-nowrap transition-colors focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/30 [&>svg]:pointer-events-none [&>svg]:size-3 [&>svg]:stroke-[2.4]",
  {
    variants: {
      variant: {
        // The video's badge tones: soft tints with their own ink
        default: "bg-primary-soft text-primary-ink [a]:hover:bg-primary/15",
        secondary:
          "bg-secondary text-muted-foreground [a]:hover:bg-muted",
        destructive:
          "bg-danger-soft text-destructive focus-visible:ring-destructive/20 [a]:hover:bg-destructive/15",
        success: "bg-success-soft text-success",
        warn: "bg-warn-soft text-warn",
        ink: "bg-foreground text-background",
        outline:
          "border-border bg-card text-foreground [a]:hover:bg-secondary",
        ghost:
          "hover:bg-secondary hover:text-foreground",
        link: "text-primary underline-offset-4 hover:underline",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
)

function Badge({
  className,
  variant = "default",
  render,
  ...props
}: useRender.ComponentProps<"span"> & VariantProps<typeof badgeVariants>) {
  return useRender({
    defaultTagName: "span",
    props: mergeProps<"span">(
      {
        className: cn(badgeVariants({ variant }), className),
      },
      props
    ),
    render,
    state: {
      slot: "badge",
      variant,
    },
  })
}

export { Badge, badgeVariants }
