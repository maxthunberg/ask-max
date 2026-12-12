import { cn } from "@/design-system/lib/utils"

// The dashed guide lines that frame the page, like a sketch. Covers its
// positioned parent; `sides` picks which edges get a line.
export function Guides({ sides = "x", className }: { sides?: "x" | "bottom" | "all"; className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        "pointer-events-none absolute inset-0 border-dashed border-border-guide",
        sides === "x" && "border-x",
        sides === "bottom" && "border-b",
        sides === "all" && "border",
        className
      )}
    />
  )
}
