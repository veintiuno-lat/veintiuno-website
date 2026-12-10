import { cva } from "class-variance-authority"

/** Badges are brand chips (.chip-* in index.css). */
export const badgeVariants = cva("chip", {
  variants: {
    variant: {
      default: "chip-orange",
      secondary: "",
      success: "chip-teal",
      destructive: "chip-coral",
      outline: "border border-gray-300 bg-transparent",
    },
  },
  defaultVariants: {
    variant: "default",
  },
})
