'use server'

import { createClient } from '@/utils/supabase/server'
import { revalidatePath } from 'next/cache'

export async function upsertScrubData(formData: FormData) {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Unauthorized' }

  const projectId = formData.get('projectId') as string
  const totalReceived = parseInt(formData.get('totalReceived') as string || '0', 10)
  const accepted = parseInt(formData.get('accepted') as string || '0', 10)
  const rejected = parseInt(formData.get('rejected') as string || '0', 10)
  const qualificationStatus = formData.get('qualificationStatus') as string
  const comments = formData.get('comments') as string

  const { data: existing } = await supabase.from('scrubbing_data').select('id').eq('linked_project_id', projectId).single()

  if (existing) {
    const { error } = await supabase.from('scrubbing_data').update({
      total_received: totalReceived, accepted, rejected, qualification_status: qualificationStatus,
      comments, processed_by: user.id, processed_timestamp: new Date().toISOString()
    }).eq('id', existing.id)
    if (error) return { error: error.message }
  } else {
    const { error } = await supabase.from('scrubbing_data').insert({
      linked_project_id: projectId, total_received: totalReceived, accepted, rejected,
      qualification_status: qualificationStatus, comments, processed_by: user.id
    })
    if (error) return { error: error.message }
  }

  await supabase.from('audit_logs').insert({ user_id: user.id, action: 'UPSERT SCRUB DATA', table_affected: 'scrubbing_data', record_id: projectId })
  revalidatePath('/team/scrub')
  return { success: true }
}
