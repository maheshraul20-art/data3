'use server'

import { createClient } from '@/utils/supabase/server'
import { revalidatePath } from 'next/cache'

export async function upsertQcData(formData: FormData) {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Unauthorized' }

  const projectId = formData.get('projectId') as string
  const emailReceivedTime = formData.get('emailReceivedTime') as string
  const qcStatus = formData.get('qcStatus') as string
  const priority = formData.get('priority') as string
  const totalCount = parseInt(formData.get('totalCount') as string || '0', 10)
  const acceptedCount = parseInt(formData.get('acceptedCount') as string || '0', 10)
  const rejectedCount = parseInt(formData.get('rejectedCount') as string || '0', 10)
  const comments = formData.get('comments') as string

  const { data: existing } = await supabase.from('qc_data').select('id').eq('linked_project_id', projectId).single()

  if (existing) {
    const { error } = await supabase.from('qc_data').update({
      email_received_time: emailReceivedTime || null,
      qc_status: qcStatus,
      priority,
      total_count: totalCount,
      accepted_count: acceptedCount,
      rejected_count: rejectedCount,
      comments,
      processed_by: user.id,
      qc_timestamp: new Date().toISOString()
    }).eq('id', existing.id)
    if (error) return { error: error.message }
  } else {
    const { error } = await supabase.from('qc_data').insert({
      linked_project_id: projectId,
      email_received_time: emailReceivedTime || null,
      qc_status: qcStatus,
      priority,
      total_count: totalCount,
      accepted_count: acceptedCount,
      rejected_count: rejectedCount,
      comments,
      processed_by: user.id
    })
    if (error) return { error: error.message }
  }

  await supabase.from('audit_logs').insert({ user_id: user.id, action: 'UPSERT QC DATA', table_affected: 'qc_data', record_id: projectId })
  revalidatePath('/team/qc')
  return { success: true }
}
