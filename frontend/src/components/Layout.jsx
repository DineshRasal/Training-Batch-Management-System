import { useState } from 'react'
import { Outlet } from 'react-router-dom'
import Sidebar from './Sidebar'
import Topbar from './Topbar'

export default function Layout() {
  const [collapsed, setCollapsed] = useState(false)
  const left = collapsed ? 72 : 240

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <Sidebar collapsed={collapsed} setCollapsed={setCollapsed} />
      <Topbar collapsed={collapsed} />
      <main
        style={{ marginLeft: left }}
        className="pt-16 min-h-screen transition-all duration-300"
      >
        <div className="p-6">
          <Outlet />
        </div>
      </main>
    </div>
  )
}
