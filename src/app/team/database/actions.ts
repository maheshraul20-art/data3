'use server'

import { createClient } from '@/utils/supabase/server'
import { revalidatePath } from 'next/cache'

export async function addProject(formData: FormData) {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  
  if (!user) return { error: 'Unauthorized' }

  const projectName = formData.get('projectName') as string
  const did = formData.get('did') as string
  const targetCount = parseInt(formData.get('targetCount') as string || '0', 10)
  const source = formData.get('source') as string
  const comments = formData.get('comments') as string

  const { error } = await supabase.from('projects').insert({
    project_name: projectName,
    did,
    target_count: targetCount,
    source,
    comments,
    created_by: user.id
  })

  if (error) return { error: error.message }
  
  // Audit log
  await supabase.from('audit_logs').insert({
    user_id: user.id,
    action: 'CREATE PROJECT',
    table_affected: 'projects',
  })

  revalidatePath('/team/database')
  return { success: true }
}

export async function updateBatches(formData: FormData) {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Unauthorized' }

  const projectId = formData.get('projectId') as string
  const batch1 = parseInt(formData.get('b1') as string || '0', 10)
  const batch2 = parseInt(formData.get('b2') as string || '0', 10)
  const batch3 = parseInt(formData.get('b3') as string || '0', 10)
  const batch4 = parseInt(formData.get('b4') as string || '0', 10)
  const batch5 = parseInt(formData.get('b5') as string || '0', 10)

  const { error } = await supabase.from('projects').update({
    batch_1_count: batch1,
    batch_2_count: batch2,
    batch_3_count: batch3,
    batch_4_count: batch4,
    batch_5_count: batch5,
  }).eq('id', projectId)

  if (error) return { error: error.message }
  
  await supabase.from('audit_logs').insert({
    user_id: user.id,
    action: 'UPDATE BATCHES',
    table_affected: 'projects',
    record_id: projectId
  })

  revalidatePath('/team/database')
  return { success: true }
}
