import { createClient } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'

export default async function Home() {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  const { data: roleData } = await supabase
    .from('user_roles')
    .select('role')
    .eq('user_id', user.id)
    .single()

  if (roleData) {
    if (roleData.role === 'super_admin') redirect('/admin')
    if (roleData.role === 'wfm_manager') redirect('/wfm')
    if (['database', 'scrubbing', 'tv', 'qc', 'delivery'].includes(roleData.role)) {
      const t = roleData.role === 'scrubbing' ? 'scrub' : roleData.role;
      redirect(`/team/${t}`)
    }
  }

  redirect('/login')
}
