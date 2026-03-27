import { createClient } from '@/utils/supabase/server'
import Navbar from '@/components/Navbar'

export const metadata = {
  title: 'WFM Dashboard | StranX Portal',
}

export default async function WfmLayout({ children }: { children: React.ReactNode }) {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  let currentRole = 'unknown'

  if (user) {
    const { data: roleData } = await supabase.from('user_roles').select('role').eq('user_id', user.id).single()
    if (roleData) currentRole = roleData.role
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900">
      <Navbar currentRole={currentRole} />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">
        {children}
      </main>
    </div>
  )
}
