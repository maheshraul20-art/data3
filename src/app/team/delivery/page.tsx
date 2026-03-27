import { createClient } from '@/utils/supabase/server'
import { caps } from 'node:crypto' // unused?
import { upsertDeliveryData } from './actions'

export const dynamic = 'force-dynamic'

export default async function DeliveryTeamPage() {
  const supabase = createClient()
  
  const { data: projects } = await supabase.from('projects').select('*').order('upload_timestamp', { ascending: false })
  const { data: deliveryRecords } = await supabase.from('delivery_data').select('*')

  const delMap = new Map((deliveryRecords || []).map(d => [d.linked_project_id, d]))

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white">Delivery Team Portal</h1>
        <p className="mt-2 text-slate-500">Track final deliveries, client rejections, and compute end-to-end metrics.</p>
      </div>

      <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700 overflow-hidden">
        <div className="p-6 border-b border-slate-200 dark:border-slate-700">
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">Final Output & Delivery Pipeline</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm whitespace-nowrap">
            <thead className="bg-slate-50 dark:bg-slate-700/50 text-slate-500 dark:text-slate-400">
              <tr>
                <th className="px-6 py-4 font-semibold">Project Details</th>
                <th className="px-6 py-4 font-semibold">Final Output Recording</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-700/50">
              {projects?.map((p) => {
                const d = delMap.get(p.id) as any || {}
                return (
                  <tr key={p.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-750/50 transition-colors">
                    <td className="px-6 py-4 align-top w-64 max-w-sm whitespace-normal">
                      <p className="font-bold text-slate-900 dark:text-white">{p.project_name}</p>
                      <p className="text-xs text-slate-500 mt-1">Target: {p.target_count} | DID: {p.did}</p>
                      {d.delivery_timestamp && (
                        <p className="text-[10px] text-green-600 dark:text-green-400 mt-2 font-medium">Last updated: {new Date(d.delivery_timestamp).toLocaleString()}</p>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      <form action={upsertDeliveryData} className="grid grid-cols-2 lg:grid-cols-5 gap-4 items-end">
                        <input type="hidden" name="projectId" value={p.id} />
                        
                        <div>
                          <label className="block text-[10px] font-semibold text-emerald-600 uppercase">Final Delivered</label>
                          <input name="finalDelivered" type="number" defaultValue={d.final_delivered || ''} className="mt-1 w-full px-3 py-2 text-sm bg-emerald-50 border border-emerald-200 rounded outline-none font-bold text-emerald-800 dark:bg-emerald-900/20 dark:border-emerald-700/50 dark:text-emerald-300" />
                        </div>
                        
                        <div>
                          <label className="block text-[10px] font-semibold text-rose-600 uppercase">Client Rejected</label>
                          <input name="rejected" type="number" defaultValue={d.rejected || ''} className="mt-1 w-full px-3 py-2 text-sm bg-rose-50 border border-rose-200 rounded outline-none font-bold text-rose-800 dark:bg-rose-900/20 dark:border-rose-700/50 dark:text-rose-300" />
                        </div>

                        <div>
                           <label className="block text-[10px] font-semibold text-slate-500 uppercase">Rejection %</label>
                           <div className="mt-1 w-full px-3 py-2 text-sm bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded text-slate-500 dark:text-slate-400 font-mono">
                             {d.rejection_percentage ? `${Number(d.rejection_percentage).toFixed(2)}%` : '0.00%'}
                           </div>
                        </div>

                        <div>
                          <label className="block text-[10px] font-semibold text-slate-500 uppercase">Delivery Comments</label>
                          <input name="comments" type="text" defaultValue={d.comments || ''} className="mt-1 w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded outline-none dark:bg-slate-700 dark:border-slate-600 dark:text-white" />
                        </div>

                        <button type="submit" className="w-full py-2 px-3 bg-blue-600 hover:bg-blue-700 text-white text-sm font-bold rounded transition-colors h-[38px] mt-1">
                          Update Ledger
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
