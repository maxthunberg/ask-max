import * as React from "react"

import { cn } from "@/design-system/lib/utils"

// A small table: a header row and a few rows of short text. The first column
// names the row. Scrolls sideways on narrow screens rather than squeezing.

export function DataTable({
  columns,
  rows,
  caption,
  className,
}: {
  columns: string[]
  rows: string[][]
  /** What the table shows, read first by screen readers */
  caption?: string
  className?: string
}) {
  return (
    <div className={cn("w-full max-w-160 overflow-x-auto rounded-lg border border-border", className)}>
      <table className="w-full border-collapse text-left text-sm">
        {caption && <caption className="sr-only">{caption}</caption>}
        <thead className="bg-card">
          <tr>
            {columns.map((column, i) => (
              <th key={i} scope="col" className="whitespace-nowrap px-3 py-2 text-xs font-semibold text-muted-foreground">
                {column}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, r) => (
            <tr key={r} className="border-t border-border-subtle">
              {columns.map((_, c) =>
                c === 0 ? (
                  <th key={c} scope="row" className="px-3 py-2 align-top font-semibold text-foreground">{row[c] ?? ""}</th>
                ) : (
                  <td key={c} className="px-3 py-2 align-top text-body">{row[c] ?? ""}</td>
                )
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
