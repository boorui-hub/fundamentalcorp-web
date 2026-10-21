'use client'

import React from 'react'
import { AdminHeader } from './AdminHeader'
import { AdminLinks } from './AdminLinks'

export function AdminShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="ic-admin-shell">
      <AdminHeader />
      <div className="ic-admin-shell__body">
        <aside className="ic-admin-shell__sidebar" aria-label="后台侧边栏导航">
          <AdminLinks />
        </aside>
        <div className="ic-admin-shell__content">
          {children}
        </div>
      </div>
    </div>
  )
}
