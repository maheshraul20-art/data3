import { createClient } from '@/utils/supabase/server'
import { upsertScrubData } from './actions'

export const dynamic = 'force-dynamic'

export default async function ScrubTeamPage() {
  const supabase = createClient()
  
  // Fetch projects and their corresponding scrubbing data
  const { data: projects } = await supabase.from('projects').select('*').order('upload_timestamp', { ascending: false })
  const { data: scrubbed } = await supabase.from('scrubbing_data').select('*')

  const scrubMap = new Map((scrubbed || []).map(s => [s.linked_project_id, s]))

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white">Scrubbing Team Portal</h1>
        <p className="mt-2 text-slate-500">Update lead qualification metrics per project.</p>
      </div>

      <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700 overflow-hidden">
        <div className="p-6 border-b border-slate-200 dark:border-slate-700">
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">Project Pipeline</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm whitespace-nowrap">
            <thead className="bg-slate-50 dark:bg-slate-700/50 text-slate-500 dark:text-slate-400">
              <tr>
                <th className="px-6 py-4 font-semibold">Project</th>
                <th className="px-6 py-4 font-semibold">Scrub Metrics & Update</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-700/50">
              {projects?.map((p) => {
                const s = scrubMap.get(p.id) as any || {}
                return (
                  <tr key={p.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-750/50 transition-colors">
                    <td className="px-6 py-4 align-top">
                      <p className="font-bold text-slate-900 dark:text-white">{p.project_name}</p>
                      <p className="text-xs text-slate-500 mt-1">Target: {p.target_count} | DID: {p.did}</p>
                      {s.processed_timestamp && (
                        <p className="text-[10px] text-green-600 dark:text-green-400 mt-2 font-medium">Last updated: {new Date(s.processed_timestamp).toLocaleString()}</p>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      <form action={upsertScrubData} className="grid grid-cols-2 lg:grid-cols-6 gap-2 items-end">
                        <input type="hidden" name="projectId" value={p.id} />
                        <div>
                          <label className="block text-[10px] font-semibold text-slate-500 uppercase">Received</label>
                          <input name="totalReceived" type="number" defaultValue={s.total_received || ''} className="mt-1 w-full px-2 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded outline-none dark:bg-slate-700 dark:border-slate-600 dark:text-white" />
                        </div>
                        <div>
                          <label className="block text-[10px] font-semibold text-slate-500 uppercase">Accepted</label>
                          <input name="accepted" type="number" defaultValue={s.accepted || ''} className="mt-1 w-full px-2 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded outline-none dark:bg-slate-700 dark:border-slate-600 dark:text-white" />
                        </div>
                        <div>
                          <label className="block text-[10px] font-semibold text-slate-500 uppercase">Rejected</label>
                          <input name="rejected" type="number" defaultValue={s.rejected || ''} className="mt-1 w-full px-2 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded outline-none dark:bg-slate-700 dark:border-slate-600 dark:text-white" />
                        </div>
                        <div>
                          <label className="block text-[10px] font-semibold text-slate-500 uppercase">Status</label>
                          <select name="qualificationStatus" defaultValue={s.qualification_status || ''} className="mt-1 w-full px-2 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded outline-none dark:bg-slate-700 dark:border-slate-600 dark:text-white">
                            <option value="">Select...</option>
                            <option value="InProgress">In Progress</option>
                            <option value="Completed">Completed</option>
                          </select>
                        </div>
                        <div>
                          <label className="block text-[10px] font-semibold text-slate-500 uppercase">Comments</label>
                          <input name="comments" type="text" defaultValue={s.comments || ''} className="mt-1 w-full px-2 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded outline-none dark:bg-slate-700 dark:border-slate-600 dark:text-white" />
                        </div>
                        <button type="submit" className="w-full py-1.5 px-3 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded transition-colors h-[28px] mt-1">
                          Save
                        </button>
                      </form>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
