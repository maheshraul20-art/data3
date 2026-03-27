'use server'

import { supabaseAdmin } from '@/utils/supabase/admin'
import { revalidatePath } from 'next/cache'

export async function createUser(formData: FormData) {
  const email = formData.get('email') as string
  const password = formData.get('password') as string
  const role = formData.get('role') as string

  // 1. Create auth user
  const { data: authData, error: authError } = await supabaseAdmin.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
  })

  if (authError || !authData.user) {
    return { error: authError?.message || 'Failed to create user' }
  }

  // 2. Add to user_roles table
  const { error: roleError } = await supabaseAdmin
    .from('user_roles')
    .insert({ user_id: authData.user.id, role })

  if (roleError) {
    // rollback
    await supabaseAdmin.auth.admin.deleteUser(authData.user.id)
    return { error: 'Failed to assign role to user' }
  }

  revalidatePath('/admin')
  return { success: true }
}

export async function resetUserPassword(formData: FormData) {
  const userId = formData.get('userId') as string
  const newPassword = formData.get('newPassword') as string

  const { error } = await supabaseAdmin.auth.admin.updateUserById(userId, {
    password: newPassword,
  })

  if (error) return { error: error.message }
  revalidatePath('/admin')
  return { success: true }
}

export async function addAllowedIp(formData: FormData) {
  const ipAddress = formData.get('ipAddress') as string
  const description = formData.get('description') as string

  const { error } = await supabaseAdmin.from('allowed_ips').insert({
    ip_address: ipAddress,
    description: description || null,
    is_active: true,
  })

  if (error) return { error: error.message }
  revalidatePath('/admin')
  return { success: true }
}

export async function deleteAllowedIp(formData: FormData) {
  const id = formData.get('id') as string

  const { error } = await supabaseAdmin.from('allowed_ips').delete().eq('id', id)

  if (error) return { error: error.message }
  revalidatePath('/admin')
  return { success: true }
}

export async function addNotification(formData: FormData) {
  const message = formData.get('message') as string
  const targetRole = formData.get('targetRole') as string // "all" or role
  const type = formData.get('type') as string

  const { error } = await supabaseAdmin.from('notifications').insert({
    message,
    target_role: targetRole === 'all' ? null : targetRole,
    type,
    is_active: true,
  })

  if (error) return { error: error.message }
  revalidatePath('/admin')
  return { success: true }
}
