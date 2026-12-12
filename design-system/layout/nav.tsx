import * as React from "react"
import { Slot } from "@radix-ui/react-slot"
import { ExternalLink } from "lucide-react"

import { cn } from "@/design-system/lib/utils"

// The site's navigation: the name that leads home, the links in the navbar
// and the rows in the mobile menu. NavBrand and MenuItem take asChild to
// render a link instead of a button.

type NavProps = React.ButtonHTMLAttributes<HTMLButtonElement> & { asChild?: boolean }

const NavBrand = React.forwardRef<HTMLButtonElement, NavProps>(({ asChild, className, ...props }, ref) => {
  const Comp = asChild ? Slot : "button"
  return (
    <Comp
      ref={ref}
      className={cn(
        "shrink-0 whitespace-nowrap rounded-md text-base font-semibold text-foreground transition-opacity duration-base hover:opacity-80 active:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50",
        className
      )}
      {...props}
    />
  )
})
NavBrand.displayName = "NavBrand"

const NavLink = React.forwardRef<HTMLButtonElement, React.ButtonHTMLAttributes<HTMLButtonElement> & { external?: boolean }>(
  ({ external, className, children, ...props }, ref) => (
    <button
      ref={ref}
      className={cn(
        "group flex min-h-11 shrink-0 items-center justify-center gap-1.5 rounded-md px-2 py-1 text-base whitespace-nowrap text-muted-foreground opacity-80 transition-opacity duration-base hover:opacity-100 active:opacity-100 active:text-foreground focus-visible:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50",
        className
      )}
      {...props}
    >
      <span className="group-hover:underline">{children}</span>
      {external && <ExternalLink className="h-4 w-4" aria-hidden="true" />}
    </button>
  )
)
NavLink.displayName = "NavLink"

const MenuItem = React.forwardRef<HTMLButtonElement, NavProps & { external?: boolean }>(
  ({ asChild, external, className, children, ...props }, ref) => {
    const Comp = asChild ? Slot : "button"
    return (
      <Comp
        ref={ref}
        className={cn(
          "flex min-h-14 w-full items-center justify-between gap-2.5 rounded-md bg-foreground/5 px-4 py-3 text-left text-lg font-medium text-foreground transition-colors duration-base hover:bg-foreground/10 active:bg-foreground/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50",
          className
        )}
        {...props}
      >
        {children}
        {external && <ExternalLink className="h-5 w-5 text-muted-foreground" aria-hidden="true" />}
      </Comp>
    )
  }
)
MenuItem.displayName = "MenuItem"

export { NavBrand, NavLink, MenuItem }
