import { handleLogout } from '@/app/actions/auth'
import Link from 'next/link'
import { LayoutDashboard, LogOut, Shield } from 'lucide-react'

export default function Navbar({ currentRole }: { currentRole: string }) {
  if (!currentRole) return null

  return (
    <nav className="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 sticky top-0 z-50 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex items-center">
            <Shield className="h-6 w-6 text-blue-600 mr-2" />
            <span className="font-bold text-xl text-slate-800 dark:text-white">StranX Portal</span>
            
            <div className="hidden md:ml-10 md:flex md:space-x-4">
              <Link href={['super_admin', 'wfm_manager'].includes(currentRole) ? '/wfm' : '/'} className="text-slate-600 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400 px-3 py-2 rounded-md text-sm font-medium flex items-center">
                <LayoutDashboard className="h-4 w-4 mr-1" />
                Dashboard
              </Link>
              {['database', 'scrubbing', 'tv', 'qc', 'delivery'].includes(currentRole) && (
                <Link href={`/team/${currentRole === 'scrubbing' ? 'scrub' : currentRole}`} className="text-slate-600 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400 px-3 py-2 rounded-md text-sm font-medium">
                  My Team Area
                </Link>
              )}
            </div>
          </div>
          
          <div className="flex items-center space-x-4">
            <span className="text-sm font-medium text-slate-500 dark:text-slate-400">
              Role: <strong className="text-indigo-600 dark:text-indigo-400 uppercase tracking-wider">{currentRole.replace('_', ' ')}</strong>
            </span>
            <form action={handleLogout}>
              <button type="submit" title="Logout" className="text-red-500 hover:text-red-700 dark:text-red-400 dark:hover:text-red-300 p-2 rounded-full hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors">
                <LogOut className="h-5 w-5" />
              </button>
            </form>
          </div>
        </div>
      </div>
    </nav>
  )
}
