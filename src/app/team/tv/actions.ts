'use server'

import { createClient } from '@/utils/supabase/server'
import { revalidatePath } from 'next/cache'

export async function upsertTvData(formData: FormData) {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Unauthorized' }

  const projectId = formData.get('projectId') as string
  const totalCalled = parseInt(formData.get('totalCalled') as string || '0', 10)
  const interested = parseInt(formData.get('interested') as string || '0', 10)
  const notInterested = parseInt(formData.get('notInterested') as string || '0', 10)
  const callback = parseInt(formData.get('callback') as string || '0', 10)
  const noResponse = parseInt(formData.get('noResponse') as string || '0', 10)
  const verifiedCount = parseInt(formData.get('verifiedCount') as string || '0', 10)
  const comments = formData.get('comments') as string

  const { data: existing } = await supabase.from('tv_data').select('id').eq('linked_project_id', projectId).single()

  if (existing) {
    const { error } = await supabase.from('tv_data').update({
      total_called: totalCalled, interested, not_interested: notInterested,
      callback, no_response: noResponse, verified_count: verifiedCount,
      comments, processed_by: user.id, tv_timestamp: new Date().toISOString()
    }).eq('id', existing.id)
    if (error) return { error: error.message }
  } else {
    const { error } = await supabase.from('tv_data').insert({
      linked_project_id: projectId, total_called: totalCalled, interested,
      not_interested: notInterested, callback, no_response: noResponse,
      verified_count: verifiedCount, comments, processed_by: user.id
    })
    if (error) return { error: error.message }
  }

  await supabase.from('audit_logs').insert({ user_id: user.id, action: 'UPSERT TV DATA', table_affected: 'tv_data', record_id: projectId })
  revalidatePath('/team/tv')
  return { success: true }
}
