import { createClient } from '@/utils/supabase/server'
import { addProject, updateBatches } from './actions'

export const dynamic = 'force-dynamic'

export default async function DatabaseTeamPage() {
  const supabase = createClient()
  const { data: projects } = await supabase
    .from('projects')
    .select('*')
    .order('upload_timestamp', { ascending: false })

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white">Database Team Portal</h1>
        <p className="mt-2 text-slate-500">Upload new projects and manage batch distribution.</p>
      </div>

      {/* New Project Form */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700 p-6">
        <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-6">Create New Project</h2>
        <form action={addProject} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 items-end">
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">Project Name</label>
            <input name="projectName" type="text" required className="mt-1 block w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg dark:bg-slate-700 dark:border-slate-600 outline-none focus:ring-2 focus:ring-blue-500" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">DID Number</label>
            <input name="did" type="text" className="mt-1 block w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg dark:bg-slate-700 dark:border-slate-600 outline-none focus:ring-2 focus:ring-blue-500" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">Target Count</label>
            <input name="targetCount" type="number" required defaultValue="0" className="mt-1 block w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg dark:bg-slate-700 dark:border-slate-600 outline-none focus:ring-2 focus:ring-blue-500" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">Source</label>
            <input name="source" type="text" className="mt-1 block w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg dark:bg-slate-700 dark:border-slate-600 outline-none focus:ring-2 focus:ring-blue-500" />
          </div>
          <button type="submit" className="w-full py-2 px-4 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-lg transition-all h-[42px] mt-2 lg:mt-0">
            Create Project
          </button>
        </form>
      </div>

      {/* Projects List */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700 overflow-hidden">
        <div className="p-6 border-b border-slate-200 dark:border-slate-700">
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">Active Projects</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm whitespace-nowrap">
            <thead className="bg-slate-50 dark:bg-slate-700/50 text-slate-500 dark:text-slate-400">
              <tr>
                <th className="px-6 py-4 font-semibold">Project Details</th>
                <th className="px-6 py-4 font-semibold text-center">Batch Updates</th>
                <th className="px-6 py-4 font-semibold text-right">Upload Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-700/50">
              {projects?.map((p) => (
                <tr key={p.id} className="text-slate-700 dark:text-slate-300 hover:bg-slate-50/50 dark:hover:bg-slate-750/50 transition-colors">
                  <td className="px-6 py-4">
                    <p className="font-bold text-slate-900 dark:text-white mb-1">{p.project_name}</p>
                    <div className="flex gap-2 text-xs text-slate-500">
                      <span className="bg-slate-100 dark:bg-slate-700 px-2 py-0.5 rounded">DID: {p.did || 'N/A'}</span>
                      <span className="bg-slate-100 dark:bg-slate-700 px-2 py-0.5 rounded">Target: {p.target_count}</span>
                      <span className="bg-slate-100 dark:bg-slate-700 px-2 py-0.5 rounded">Src: {p.source || 'N/A'}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <form action={updateBatches} className="flex gap-2 justify-center">
                      <input type="hidden" name="projectId" value={p.id} />
                      <input name="b1" type="number" defaultValue={p.batch_1_count} className="w-16 px-2 py-1 text-center text-xs border border-slate-200 rounded dark:bg-slate-700 dark:border-slate-600 outline-none focus:ring-1 focus:ring-blue-500" title="Batch 1" />
                      <input name="b2" type="number" defaultValue={p.batch_2_count} className="w-16 px-2 py-1 text-center text-xs border border-slate-200 rounded dark:bg-slate-700 dark:border-slate-600 outline-none focus:ring-1 focus:ring-blue-500" title="Batch 2" />
                      <input name="b3" type="number" defaultValue={p.batch_3_count} className="w-16 px-2 py-1 text-center text-xs border border-slate-200 rounded dark:bg-slate-700 dark:border-slate-600 outline-none focus:ring-1 focus:ring-blue-500" title="Batch 3" />
                      <input name="b4" type="number" defaultValue={p.batch_4_count} className="w-16 px-2 py-1 text-center text-xs border border-slate-200 rounded dark:bg-slate-700 dark:border-slate-600 outline-none focus:ring-1 focus:ring-blue-500" title="Batch 4" />
                      <input name="b5" type="number" defaultValue={p.batch_5_count} className="w-16 px-2 py-1 text-center text-xs border border-slate-200 rounded dark:bg-slate-700 dark:border-slate-600 outline-none focus:ring-1 focus:ring-blue-500" title="Batch 5" />
                      <button type="submit" className="px-3 py-1 text-xs bg-slate-800 hover:bg-slate-700 dark:bg-slate-600 dark:hover:bg-slate-500 text-white rounded font-medium transition-colors">
                        Save
                      </button>
                    </form>
                  </td>
                  <td className="px-6 py-4 text-xs text-right text-slate-500">
                    {new Date(p.upload_timestamp).toLocaleDateString()}
                  </td>
                </tr>
              ))}
              {(!projects || projects.length === 0) && (
                <tr>
                  <td colSpan={3} className="px-6 py-8 text-center text-slate-500">No projects created yet.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
