import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@repo/ui/lib/utils"

const widgetBackgroundVariants = cva(
  "relative overflow-hidden",
  {
    variants: {
      rounded: {
        none: "rounded-none",
        sm: "rounded-sm",
        md: "rounded-md",
        lg: "rounded-lg",
        xl: "rounded-xl",
        full: "rounded-3xl",
      },
    },
    defaultVariants: {
      rounded: "lg",
    },
  }
)

interface WidgetBackgroundProps
  extends React.ComponentProps<"div">,
    VariantProps<typeof widgetBackgroundVariants> {
  gridSize?: number
  backgroundColor?: string
  gridColor?: string
}

function WidgetBackground({
  className,
  rounded,
  gridSize = 20,
  backgroundColor = "#1e1e2e",
  gridColor = "#313244",
  children,
  ...props
}: WidgetBackgroundProps) {
  const patternId = React.useId()

  return (
    <div
      data-slot="widget-background"
      className={cn(widgetBackgroundVariants({ rounded, className }))}
      {...props}
    >
      <svg
        className="absolute inset-0 size-full"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <pattern
            id={patternId}
            width={gridSize}
            height={gridSize}
            patternUnits="userSpaceOnUse"
          >
            <path
              d={`M ${gridSize} 0 L 0 0 0 ${gridSize}`}
              fill="none"
              stroke={gridColor}
              strokeWidth="1"
            />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill={backgroundColor} />
        <rect width="100%" height="100%" fill={`url(#${patternId})`} />
      </svg>
      {children && (
        <div className="relative z-10 size-full">{children}</div>
      )}
    </div>
  )
}

export { WidgetBackground, widgetBackgroundVariants }
export type { WidgetBackgroundProps }
