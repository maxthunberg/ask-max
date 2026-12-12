// Reads a color token at runtime, for canvas and WebGL drawing that can't use
// CSS variables directly. Resolves through the browser, so any CSS color works.
export function tokenRgb(name: string): [number, number, number] {
  if (typeof document === "undefined") return [0, 0, 0]
  const probe = document.createElement("span")
  probe.style.color = `var(--color-${name})`
  probe.style.display = "none"
  document.body.appendChild(probe)
  const parts = getComputedStyle(probe).color.match(/[\d.]+/g)
  probe.remove()
  return parts ? [Number(parts[0]), Number(parts[1]), Number(parts[2])] : [0, 0, 0]
}

export function tokenCss(name: string): string {
  const [r, g, b] = tokenRgb(name)
  return `rgb(${r}, ${g}, ${b})`
}
