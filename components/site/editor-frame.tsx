import type { ReactNode } from "react"

/** Wraps the editor. Add your own sidebars or banners here. */
export function EditorFrame({ children }: { children: ReactNode }) {
  return <div className="h-screen">{children}</div>
}
