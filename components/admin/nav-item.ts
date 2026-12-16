import type { ReactNode } from "react"

export type NavItem = {
  id: string
  label: string
  icon?: ReactNode
  href?: string
  children?: { id: string; label: string }[]
}
