// Links and images can come from the model, which visitors and job listings
// can steer, so only web and mail links are ever used. Anything else
// (javascript:, data: ...) gives null and is shown as text or left out.
//   http: also allow plain http:// (the chat's own answers), A2UI is https only
//   mail: allow mailto: (not for images)
export function safeUrl(value: string, { http = false, mail = true }: { http?: boolean; mail?: boolean } = {}): string | null {
  const v = value.trim()
  if ((http ? /^https?:\/\//i : /^https:\/\//i).test(v)) return v
  if (mail && /^mailto:/i.test(v)) return v
  return null
}
