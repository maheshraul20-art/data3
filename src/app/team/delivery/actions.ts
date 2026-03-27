'use server'

import { createClient } from '@/utils/supabase/server'
import { revalidatePath } from 'next/cache'

export async function upsertDeliveryData(formData: FormData) {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Unauthorized' }

  const projectId = formData.get('projectId') as string
  const finalDelivered = parseInt(formData.get('finalDelivered') as string || '0', 10)
  const rejected = parseInt(formData.get('rejected') as string || '0', 10)
  const comments = formData.get('comments') as string

  const { data: existing } = await supabase.from('delivery_data').select('id').eq('linked_project_id', projectId).single()

  if (existing) {
    const { error } = await supabase.from('delivery_data').update({
      final_delivered: finalDelivered,
      rejected,
      comments,
      processed_by: user.id,
      delivery_timestamp: new Date().toISOString()
    }).eq('id', existing.id)
    if (error) return { error: error.message }
  } else {
    const { error } = await supabase.from('delivery_data').insert({
      linked_project_id: projectId,
      final_delivered: finalDelivered,
      rejected,
      comments,
      processed_by: user.id
    })
    if (error) return { error: error.message }
  }

  await supabase.from('audit_logs').insert({ user_id: user.id, action: 'UPSERT DELIVERY DATA', table_affected: 'delivery_data', record_id: projectId })
  revalidatePath('/team/delivery')
  return { success: true }
}
