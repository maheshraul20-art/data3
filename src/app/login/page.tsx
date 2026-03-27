import { login } from './actions'

export default function LoginPage({
  searchParams,
}: {
  searchParams: { message: string }
}) {
  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-900 px-4">
      <div className="max-w-md w-full p-8 bg-white dark:bg-slate-800 rounded-2xl shadow-xl border border-slate-100 dark:border-slate-700">
        <div className="text-center mb-8">
          <h2 className="text-3xl font-extrabold text-slate-900 dark:text-white">StranX Portal</h2>
          <p className="text-slate-500 mt-2 text-sm">Lead Management & WFM Tracking</p>
        </div>
        
        <form action={login} className="space-y-5">
          <div>
            <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300">Email Address</label>
            <input name="email" type="email" required className="mt-1 block w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-slate-700 dark:border-slate-600 dark:text-white transition-all outline-none" placeholder="e.g. admin@stranx.com" />
          </div>
          <div>
            <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300">Password</label>
            <input name="password" type="password" required className="mt-1 block w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-slate-700 dark:border-slate-600 dark:text-white transition-all outline-none" placeholder="••••••••" />
          </div>
          {searchParams?.message && (
            <p className="p-4 bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400 text-sm text-center rounded-xl">
              {searchParams.message}
            </p>
          )}
          <button type="submit" className="w-full py-3 px-4 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl shadow-md shadow-blue-500/30 transition-all active:scale-95">
            Sign In to Portal
          </button>
        </form>
        
        <div className="mt-8 pt-6 border-t border-slate-100 dark:border-slate-700 text-sm text-slate-500 dark:text-slate-400">
          <p className="font-semibold text-slate-700 dark:text-slate-300 text-center mb-2">Seed Users (for testing):</p>
          <div className="text-xs space-y-1 text-center bg-slate-100 dark:bg-slate-750 p-3 rounded-lg border border-slate-200 dark:border-slate-700">
            <p>admin@stranx.com (Admin123!)</p>
            <p>wfm@stranx.com (Manager123!)</p>
            <p>database@stranx.com (Team123!)</p>
            <p className="opacity-75">Also: scrub, tv, qc, delivery @stranx.com</p>
          </div>
        </div>
      </div>
    </div>
  )
}
