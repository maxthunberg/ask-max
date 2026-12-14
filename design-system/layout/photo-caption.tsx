import * as React from "react"

import { cn } from "@/design-system/lib/utils"

// Name and title next to the hero photo, with the hand-drawn swoosh
// pointing at it, in the primary color.
export function PhotoCaption({ title, subtitle, className }: { title: React.ReactNode; subtitle?: React.ReactNode; className?: string }) {
  return (
    <div className={cn("flex items-end gap-3", className)} data-name="Image details">
      <div className="flex flex-col overflow-hidden text-right text-sm">
        <p className="font-semibold text-heading">{title}</p>
        {subtitle && <p className="text-muted-foreground opacity-80">{subtitle}</p>}
      </div>
      <svg className="block h-[81.5px] w-[39px] shrink-0" fill="none" preserveAspectRatio="none" viewBox="0 0 41 87" aria-hidden="true">
        <path
          className="fill-primary"
          d="M40.3374 4.16255C40.512 3.63861 40.2289 3.07229 39.7049 2.89764L31.1668 0.0515879C30.6428 -0.12306 30.0765 0.1601 29.9019 0.684043C29.7272 1.20799 30.0104 1.77431 30.5343 1.94895L38.1238 4.47878L35.594 12.0682C35.4193 12.5922 35.7025 13.1585 36.2264 13.3332C36.7504 13.5078 37.3167 13.2246 37.4913 12.7007L40.3374 4.16255ZM0.3887 85.3463L0.7774 86.2677C16.855 79.485 24.2478 72.5562 26.83 65.3558C29.4055 58.1742 27.0647 51.0295 24.5775 44.2518C22.0397 37.3362 19.3681 30.8181 20.4988 24.3466C21.6073 18.0015 26.4632 11.4271 39.8359 4.74075L39.3887 3.84632L38.9415 2.95189C25.3142 9.76555 19.7951 16.7536 18.5286 24.0023C17.2843 31.1245 20.2378 38.2314 22.6999 44.9408C25.2127 51.7882 27.247 58.2685 24.9474 64.6806C22.6546 71.074 15.9224 77.7077 -1.42475e-08 84.425L0.3887 85.3463Z"
        />
      </svg>
    </div>
  )
}
