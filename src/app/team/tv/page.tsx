import { createClient } from '@/utils/supabase/server'
import { upsertTvData } from './actions'

export const dynamic = 'force-dynamic'

export default async function TvTeamPage() {
  const supabase = createClient()
  
  const { data: projects } = await supabase.from('projects').select('*').order('upload_timestamp', { ascending: false })
  const { data: tvRecords } = await supabase.from('tv_data').select('*')

  const tvMap = new Map((tvRecords || []).map(t => [t.linked_project_id, t]))

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white">Tele-verification (TV) Portal</h1>
        <p className="mt-2 text-slate-500">Track call dispositions and verified leads per project.</p>
      </div>

      <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700 overflow-hidden">
        <div className="p-6 border-b border-slate-200 dark:border-slate-700">
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">Calling Pipeline</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm whitespace-nowrap">
            <thead className="bg-slate-50 dark:bg-slate-700/50 text-slate-500 dark:text-slate-400">
              <tr>
                <th className="px-6 py-4 font-semibold">Project Details</th>
                <th className="px-6 py-4 font-semibold">Call Dispositions & Verification Updates</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-700/50">
              {projects?.map((p) => {
                const t = tvMap.get(p.id) as any || {}
                return (
                  <tr key={p.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-750/50 transition-colors">
                    <td className="px-6 py-4 align-top w-64 max-w-sm whitespace-normal">
                      <p className="font-bold text-slate-900 dark:text-white">{p.project_name}</p>
                      <p className="text-xs text-slate-500 mt-1">Target: {p.target_count} | DID: {p.did}</p>
                      {t.tv_timestamp && (
                        <p className="text-[10px] text-green-600 dark:text-green-400 mt-2 font-medium">Last updated: {new Date(t.tv_timestamp).toLocaleString()}</p>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      <form action={upsertTvData} className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-2 items-end">
                        <input type="hidden" name="projectId" value={p.id} />
                        <div>
                          <label className="block text-[10px] font-semibold text-slate-500 uppercase">Received (Called)</label>
                          <input name="totalCalled" type="number" defaultValue={t.total_called || ''} className="mt-1 w-full px-2 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded outline-none dark:bg-slate-700 dark:border-slate-600 dark:text-white" />
                        </div>
                        <div>
                          <label className="block text-[10px] font-semibold text-slate-500 uppercase">Int</label>
                          <input name="interested" type="number" defaultValue={t.interested || ''} className="mt-1 w-full px-2 py-1.5 text-xs bg-emerald-50 border border-emerald-200 rounded outline-none dark:bg-emerald-900/20 dark:border-emerald-700/50 dark:text-emerald-100" />
                        </div>
                        <div>
                          <label className="block text-[10px] font-semibold text-slate-500 uppercase">Not Int</label>
                          <input name="notInterested" type="number" defaultValue={t.not_interested || ''} className="mt-1 w-full px-2 py-1.5 text-xs bg-rose-50 border border-rose-200 rounded outline-none dark:bg-rose-900/20 dark:border-rose-700/50 dark:text-rose-100" />
                        </div>
                        <div>
                          <label className="block text-[10px] font-semibold text-slate-500 uppercase">CB</label>
                          <input name="callback" type="number" defaultValue={t.callback || ''} className="mt-1 w-full px-2 py-1.5 text-xs bg-amber-50 border border-amber-200 rounded outline-none dark:bg-amber-900/20 dark:border-amber-700/50 dark:text-amber-100" />
                        </div>
                        <div>
                          <label className="block text-[10px] font-semibold text-slate-500 uppercase">No Ans</label>
                          <input name="noResponse" type="number" defaultValue={t.no_response || ''} className="mt-1 w-full px-2 py-1.5 text-xs bg-slate-100 border border-slate-300 rounded outline-none dark:bg-slate-800 dark:border-slate-600 dark:text-white" />
                        </div>
                        <div>
                          <label className="block text-[10px] font-semibold text-purple-600 uppercase">Verified</label>
                          <input name="verifiedCount" type="number" defaultValue={t.verified_count || ''} className="mt-1 w-full px-2 py-1.5 text-xs bg-purple-50 border border-purple-200 rounded outline-none font-bold text-purple-700 dark:bg-purple-900/30 dark:border-purple-700/50 dark:text-purple-300" />
                        </div>
                        <div>
                          <label className="block text-[10px] font-semibold text-slate-500 uppercase">Notes</label>
                          <input name="comments" type="text" defaultValue={t.comments || ''} className="mt-1 w-full px-2 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded outline-none dark:bg-slate-700 dark:border-slate-600 dark:text-white" />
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
