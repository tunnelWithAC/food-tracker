import type { ReactNode } from 'react'
import { WebToolbar } from './WebToolbar'
import { BottomNav } from './BottomNav'

export function AppShell({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-dvh md:mx-auto md:max-w-6xl">
      <WebToolbar className="hidden md:flex" />
      <main className="pb-20 md:pb-0">{children}</main>
      <BottomNav className="md:hidden" />
    </div>
  )
}
