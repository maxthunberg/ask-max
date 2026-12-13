import { clsx, type ClassValue } from "clsx"
import { extendTailwindMerge } from "tailwind-merge"

// tailwind-merge only knows Tailwind's own names. Ours: text-display is a
// font size (styles/globals.css), not a color. Without this, text-display
// and a color like text-heading count as the same kind of class and one of
// them is dropped. Colors need no entry: unknown text-* are taken as colors.
const twMerge = extendTailwindMerge({
  extend: {
    theme: {
      text: ["display"],
    },
  },
})

// Joins class names and lets later Tailwind classes win over earlier ones
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}
