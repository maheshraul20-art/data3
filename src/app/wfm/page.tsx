import { createClient } from '@/utils/supabase/server'
import { Activity, AlertTriangle, CheckCircle, Clock } from 'lucide-react'

export const dynamic = 'force-dynamic'

export default async function WfmDashboardPage() {
  const supabase = createClient()

  const [
    { data: projects },
    { data: scrubData },
    { data: tvData },
    { data: qcData },
    { data: deliveryData },
    { data: auditLogs }
  ] = await Promise.all([
    supabase.from('projects').select('*').order('upload_timestamp', { ascending: false }),
    supabase.from('scrubbing_data').select('*'),
    supabase.from('tv_data').select('*'),
    supabase.from('qc_data').select('*'),
    supabase.from('delivery_data').select('*'),
    supabase.from('audit_logs').select(`*, auth_users:user_id(email)`).order('timestamp', { ascending: false }).limit(50)
  ])

  // Lookup maps for O(1) matching
  const scrubMap = new Map((scrubData || []).map(s => [s.linked_project_id, s]))
  const tvMap = new Map((tvData || []).map(t => [t.linked_project_id, t]))
  const qcMap = new Map((qcData || []).map(q => [q.linked_project_id, q]))
  const delMap = new Map((deliveryData || []).map(d => [d.linked_project_id, d]))

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white">WFM Analytics Dashboard</h1>
        <p className="mt-2 text-slate-500">Master overview of all project pipelines and team productivity.</p>
      </div>

      {/* SLA & Alert Strip */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
         <div className="bg-white dark:bg-slate-800 p-4 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 flex items-center gap-4">
           <div className="p-3 bg-blue-100 dark:bg-blue-900/40 text-blue-600 dark:text-blue-400 rounded-lg"><Activity className="w-6 h-6" /></div>
           <div>
             <p className="text-xs text-slate-500 font-bold uppercase tracking-wide">Total Projects</p>
             <p className="text-2xl font-black text-slate-800 dark:text-slate-100">{projects?.length || 0}</p>
           </div>
         </div>
         <div className="bg-white dark:bg-slate-800 p-4 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 flex items-center gap-4">
           <div className="p-3 bg-emerald-100 dark:bg-emerald-900/40 text-emerald-600 dark:text-emerald-400 rounded-lg"><CheckCircle className="w-6 h-6" /></div>
           <div>
             <p className="text-xs text-slate-500 font-bold uppercase tracking-wide">Delivered Today</p>
             <p className="text-2xl font-black text-slate-800 dark:text-slate-100">
               {deliveryData?.filter(d => new Date(d.delivery_timestamp).toDateString() === new Date().toDateString())
                 .reduce((acc, curr) => acc + curr.final_delivered, 0) || 0}
             </p>
           </div>
         </div>
         <div className="bg-white dark:bg-slate-800 p-4 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 flex items-center gap-4">
           <div className="p-3 bg-amber-100 dark:bg-amber-900/40 text-amber-600 dark:text-amber-400 rounded-lg"><Clock className="w-6 h-6" /></div>
           <div>
             <p className="text-xs text-slate-500 font-bold uppercase tracking-wide">QC Pending/WIP</p>
             <p className="text-2xl font-black text-slate-800 dark:text-slate-100">
               {qcData?.filter(q => q.qc_status !== 'Completed').length || 0} Projects
             </p>
           </div>
         </div>
         <div className="bg-white dark:bg-slate-800 p-4 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 flex items-center gap-4">
           <div className="p-3 bg-rose-100 dark:bg-rose-900/40 text-rose-600 dark:text-rose-400 rounded-lg"><AlertTriangle className="w-6 h-6" /></div>
           <div>
             <p className="text-xs text-slate-500 font-bold uppercase tracking-wide">High Rejections</p>
             <p className="text-2xl font-black text-slate-800 dark:text-slate-100">
               {deliveryData?.filter(d => Number(d.rejection_percentage) > 15).length || 0} Flags
             </p>
           </div>
         </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
        {/* Project View (takes 2/3 width) */}
        <div className="xl:col-span-2 space-y-8">
          <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700">
            <div className="p-6 border-b border-slate-200 dark:border-slate-700">
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">Active Project Funnels</h2>
            </div>
            <div className="p-6 space-y-6">
              {projects?.slice(0, 10).map((p) => {
                const s = scrubMap.get(p.id) || { accepted: 0 }
                const t = tvMap.get(p.id) || { verified_count: 0 }
                const q = qcMap.get(p.id) || { accepted_count: 0 }
                const d = delMap.get(p.id) || { final_delivered: 0 }
                
                const target = p.target_count || 1; // avoid /0
                const deliveredPct = Math.min(((d.final_delivered || 0) / target) * 100, 100);

                return (
                  <div key={p.id} className="border border-slate-100 dark:border-slate-750 p-4 rounded-xl bg-slate-50/50 dark:bg-slate-800/50">
                    <div className="flex justify-between items-center mb-3">
                      <div>
                        <h3 className="font-bold text-slate-800 dark:text-slate-100">{p.project_name}</h3>
                        <p className="text-xs text-slate-500">Target: {p.target_count} | DID: {p.did}</p>
                      </div>
                      <div className="text-right">
                         <span className="text-lg font-black text-emerald-600 dark:text-emerald-400">{deliveredPct.toFixed(1)}%</span>
                         <p className="text-[10px] text-slate-400 uppercase font-bold">Goal Acheived</p>
                      </div>
                    </div>
                    {/* Funnel Progress Bar */}
                    <div className="relative w-full h-12 bg-slate-200 dark:bg-slate-700 rounded-lg overflow-hidden flex font-bold text-[10px] text-white tracking-wider">
                       <div style={{ width: `${(s.accepted / target) * 100}%` }} className="bg-blue-400 h-full flex items-center justify-center min-w-[40px] border-r border-white/20 transition-all">Scrub ({s.accepted})</div>
                       <div style={{ width: `${(t.verified_count / target) * 100}%` }} className="bg-indigo-400 h-full flex items-center justify-center min-w-[40px] border-r border-white/20 transition-all">TV ({t.verified_count})</div>
                       <div style={{ width: `${(q.accepted_count / target) * 100}%` }} className="bg-purple-400 h-full flex items-center justify-center min-w-[40px] border-r border-white/20 transition-all">QC ({q.accepted_count})</div>
                       <div style={{ width: `${(d.final_delivered / target) * 100}%` }} className="bg-emerald-500 h-full flex items-center justify-center min-w-[40px] transition-all">DEL ({d.final_delivered})</div>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        </div>

        {/* Audit Logs Sidebar (takes 1/3 width) */}
        <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700 flex flex-col h-[800px]">
          <div className="p-6 border-b border-slate-200 dark:border-slate-700">
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">Productivity Logs</h2>
            <p className="text-xs text-slate-500 mt-1">Real-time system updates</p>
          </div>
          <div className="p-4 flex-1 overflow-y-auto space-y-3">
             {auditLogs?.map((log) => {
               const userEmail = (log.auth_users && (log.auth_users as any).email) || 'Unknown User'
               return (
                <div key={log.id} className="text-sm p-3 rounded-lg border border-slate-100 dark:border-slate-700/60 bg-slate-50 dark:bg-slate-800/80">
                  <div className="flex justify-between items-start mb-1">
                    <span className="font-semibold text-slate-800 dark:text-slate-200 text-xs truncate max-w-[150px]" title={userEmail}>
                      {userEmail}
                    </span>
                    <span className="text-[10px] text-slate-400 whitespace-nowrap ml-2">
                       {new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute:'2-digit' })}
                    </span>
                  </div>
                  <p className="text-slate-600 dark:text-slate-400 text-xs">
                    <span className="font-bold text-indigo-600 dark:text-indigo-400">{log.action}</span>
                  </p>
                  <p className="text-[10px] text-slate-400 mt-1 uppercase tracking-wide truncate">Table: {log.table_affected}</p>
                </div>
               )
             })}
          </div>
        </div>
      </div>
    </div>
  )
}
