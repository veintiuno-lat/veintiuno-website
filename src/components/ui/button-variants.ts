import { cva } from "class-variance-authority"

/** shadcn API on top of the brand buttons (.btn-* in index.css). */
export const buttonVariants = cva(
  "btn [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default: "btn-primary",
        destructive: "bg-coral-500 text-ink-800 shadow-sm hover:bg-coral-600",
        outline: "btn-secondary",
        secondary: "btn-secondary",
        dark: "btn-dark",
        ghost: "font-medium text-gray-700 hover:bg-ink-800/[0.06] hover:text-ink-800",
        link: "btn-link min-h-0 rounded-none",
      },
      size: {
        default: "px-6 py-2.5 text-base",
        sm: "btn-sm",
        lg: "btn-md",
        icon: "h-11 w-11 p-0",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)
