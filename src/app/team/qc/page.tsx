import { createClient } from '@/utils/supabase/server'
import { upsertQcData } from './actions'

export const dynamic = 'force-dynamic'

export default async function QcTeamPage() {
  const supabase = createClient()
  
  const { data: projects } = await supabase.from('projects').select('*').order('upload_timestamp', { ascending: false })
  const { data: qcRecords } = await supabase.from('qc_data').select('*')

  const qcMap = new Map((qcRecords || []).map(q => [q.linked_project_id, q]))

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white">Quality Control (QC) Portal</h1>
        <p className="mt-2 text-slate-500">Track email ingestion, manage priorities, and qualify lead deliveries.</p>
      </div>

      <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700 overflow-hidden">
        <div className="p-6 border-b border-slate-200 dark:border-slate-700">
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">QC Pipeline</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm whitespace-nowrap">
            <thead className="bg-slate-50 dark:bg-slate-700/50 text-slate-500 dark:text-slate-400">
              <tr>
                <th className="px-6 py-4 font-semibold">Project Details</th>
                <th className="px-6 py-4 font-semibold">QC Progress & Operations</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-700/50">
              {projects?.map((p) => {
                const q = qcMap.get(p.id) as any || {}
                // Ensure date format for datetime-local
                let defaultEmailTime = ""
                if (q.email_received_time) {
                  const d = new Date(q.email_received_time)
                  defaultEmailTime = new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16)
                }

                return (
                  <tr key={p.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-750/50 transition-colors">
                    <td className="px-6 py-4 align-top w-64 max-w-sm whitespace-normal">
                      <p className="font-bold text-slate-900 dark:text-white">{p.project_name}</p>
                      <p className="text-xs text-slate-500 mt-1">Target: {p.target_count} | DID: {p.did}</p>
                      {q.qc_timestamp && (
                        <p className="text-[10px] text-green-600 dark:text-green-400 mt-2 font-medium">Last updated: {new Date(q.qc_timestamp).toLocaleString()}</p>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      <form action={upsertQcData} className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-2 items-end">
                        <input type="hidden" name="projectId" value={p.id} />
                        
                        <div className="col-span-2 md:col-span-1 lg:col-span-1">
                          <label className="block text-[10px] font-semibold text-slate-500 uppercase">Received At</label>
                          <input name="emailReceivedTime" type="datetime-local" defaultValue={defaultEmailTime} className="mt-1 w-full px-2 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded outline-none dark:bg-slate-700 dark:border-slate-600 dark:text-white" />
                        </div>
                        
                        <div>
                          <label className="block text-[10px] font-semibold text-slate-500 uppercase">Priority</label>
                          <select name="priority" defaultValue={q.priority || 'Medium'} className="mt-1 w-full px-2 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded outline-none dark:bg-slate-700 dark:border-slate-600 dark:text-white">
                            <option value="Low">Low</option>
                            <option value="Medium">Medium</option>
                            <option value="High">High</option>
                          </select>
                        </div>

                        <div>
                          <label className="block text-[10px] font-semibold text-slate-500 uppercase">Status</label>
                          <select name="qcStatus" defaultValue={q.qc_status || 'Pending'} className={`mt-1 w-full px-2 py-1.5 text-xs border rounded outline-none ${q.qc_status === 'Completed' ? 'bg-green-50 border-green-200 text-green-800 dark:bg-green-900/30 dark:border-green-700 dark:text-green-300' : 'bg-slate-50 border-slate-200 dark:bg-slate-700 dark:border-slate-600 dark:text-white'}`}>
                            <option value="Pending">Pending</option>
                            <option value="WIP">WIP</option>
                            <option value="Completed">Completed</option>
                          </select>
                        </div>

                        <div>
                          <label className="block text-[10px] font-semibold text-slate-500 uppercase">Total</label>
                          <input name="totalCount" type="number" defaultValue={q.total_count || ''} className="mt-1 w-full px-2 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded outline-none dark:bg-slate-700 dark:border-slate-600 dark:text-white" />
                        </div>

                        <div>
                          <label className="block text-[10px] font-semibold text-emerald-600 uppercase">Accepted</label>
                          <input name="acceptedCount" type="number" defaultValue={q.accepted_count || ''} className="mt-1 w-full px-2 py-1.5 text-xs bg-emerald-50 border border-emerald-200 rounded outline-none dark:bg-emerald-900/20 dark:border-emerald-700/50 dark:text-emerald-100" />
                        </div>
                        
                        <div>
                          <label className="block text-[10px] font-semibold text-rose-600 uppercase">Rejected</label>
                          <input name="rejectedCount" type="number" defaultValue={q.rejected_count || ''} className="mt-1 w-full px-2 py-1.5 text-xs bg-rose-50 border border-rose-200 rounded outline-none dark:bg-rose-900/20 dark:border-rose-700/50 dark:text-rose-100" />
                        </div>

                        <div>
                          <label className="block text-[10px] font-semibold text-slate-500 uppercase">Notes</label>
                          <input name="comments" type="text" defaultValue={q.comments || ''} className="mt-1 w-full px-2 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded outline-none dark:bg-slate-700 dark:border-slate-600 dark:text-white" />
                        </div>

                        <button type="submit" className="w-full lg:col-span-1 py-1.5 px-3 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded transition-colors h-[28px] mt-1">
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
