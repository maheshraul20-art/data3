'use server'

import { redirect } from 'next/navigation'
import { createClient } from '@/utils/supabase/server'

export async function login(formData: FormData) {
  const supabase = createClient()
  
  const email = formData.get('email') as string
  const password = formData.get('password') as string

  const { error } = await supabase.auth.signInWithPassword({
    email,
    password,
  })

  if (error) {
    redirect('/login?message=Could not authenticate user')
  }

  const { data: { user } } = await supabase.auth.getUser()
  if (user) {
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
  }

  redirect('/')
}
