import { supabaseAdmin } from '@/utils/supabase/admin'
import {
  createUser,
  resetUserPassword,
  addAllowedIp,
  deleteAllowedIp,
  addNotification,
} from './actions'

export const dynamic = 'force-dynamic'

export default async function AdminConsole() {
  const { data: usersData } = await supabaseAdmin.auth.admin.listUsers()
  const { data: rolesData } = await supabaseAdmin.from('user_roles').select('*')
  const { data: ipsData } = await supabaseAdmin.from('allowed_ips').select('*').order('created_at', { ascending: false })
  const { data: notificationsData } = await supabaseAdmin.from('notifications').select('*').order('created_at', { ascending: false })

  const users = usersData?.users || []
  const roles = rolesData || []
  const allowedIps = ipsData || []
  const notifications = notificationsData || []

  // Combine user info with their role
  const usersWithRoles = users.map((u) => {
    const roleMatch = roles.find((r) => r.user_id === u.id)
    return {
      id: u.id,
      email: u.email,
      role: roleMatch ? roleMatch.role : 'No Role Assigned',
      lastSignIn: u.last_sign_in_at,
    }
  })

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white">Admin Console</h1>
        <p className="mt-2 text-slate-500">Manage users, security, and system notifications.</p>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
        {/* User Management */}
        <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700 p-6">
          <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-6">User Management</h2>
          
          <div className="mb-8">
            <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-wider mb-4">Add New User</h3>
            <form action={createUser} className="flex gap-4 items-end flex-wrap">
              <div className="flex-1 min-w-[200px]">
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">Email</label>
                <input name="email" type="email" required className="mt-1 block w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg dark:bg-slate-700 dark:border-slate-600 dark:text-white outline-none" />
              </div>
              <div className="flex-1 min-w-[200px]">
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">Password</label>
                <input name="password" type="password" required className="mt-1 block w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg dark:bg-slate-700 dark:border-slate-600 dark:text-white outline-none" />
              </div>
              <div className="flex-1 min-w-[150px]">
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">Role</label>
                <select name="role" required className="mt-1 block w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg dark:bg-slate-700 dark:border-slate-600 dark:text-white outline-none">
                  <option value="database">Database</option>
                  <option value="scrubbing">Scrubbing</option>
                  <option value="tv">TV</option>
                  <option value="qc">QC</option>
                  <option value="delivery">Delivery</option>
                  <option value="wfm_manager">WFM Manager</option>
                  <option value="super_admin">Super Admin</option>
                </select>
              </div>
              <button type="submit" className="py-2 px-4 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-lg transition-all h-[42px]">
                Create
              </button>
            </form>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm whitespace-nowrap">
              <thead className="bg-slate-50 dark:bg-slate-700/50 text-slate-500 dark:text-slate-400">
                <tr>
                  <th className="px-4 py-3 font-semibold rounded-l-lg">User Email</th>
                  <th className="px-4 py-3 font-semibold">Assigned Role</th>
                  <th className="px-4 py-3 font-semibold">Last Login</th>
                  <th className="px-4 py-3 font-semibold rounded-r-lg">Actions (Reset Pass)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-700/50">
                {usersWithRoles.map((u) => (
                  <tr key={u.id} className="text-slate-700 dark:text-slate-300">
                    <td className="px-4 py-3 font-medium">{u.email}</td>
                    <td className="px-4 py-3">
                      <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-indigo-100 text-indigo-800 dark:bg-indigo-900/30 dark:text-indigo-300">
                        {u.role.replace('_', ' ').toUpperCase()}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-slate-500 text-xs">
                      {u.lastSignIn ? new Date(u.lastSignIn).toLocaleString() : 'Never'}
                    </td>
                    <td className="px-4 py-3">
                      <form action={resetUserPassword} className="flex gap-2">
                        <input type="hidden" name="userId" value={u.id} />
                        <input name="newPassword" type="password" required placeholder="New Pwd" className="w-24 px-2 py-1 text-xs border border-slate-200 rounded dark:bg-slate-700 dark:border-slate-600 outline-none" />
                        <button type="submit" className="px-2 py-1 text-xs bg-red-100 hover:bg-red-200 text-red-700 dark:bg-red-900/30 dark:hover:bg-red-900/50 dark:text-red-400 rounded transition-colors">
                          Reset
                        </button>
                      </form>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="space-y-8">
          {/* IP Restrictions */}
          <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700 p-6">
            <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-6">IP Address Restrictions</h2>
            
            <form action={addAllowedIp} className="flex gap-4 items-end mb-6">
              <div className="flex-1">
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">IP Address (IPv4 / IPv6)</label>
                <input name="ipAddress" type="text" required placeholder="e.g. 192.168.1.100" className="mt-1 block w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg dark:bg-slate-700 dark:border-slate-600 outline-none" />
              </div>
              <div className="flex-1">
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">Description</label>
                <input name="description" type="text" placeholder="Office Network" className="mt-1 block w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg dark:bg-slate-700 dark:border-slate-600 outline-none" />
              </div>
              <button type="submit" className="py-2 px-4 bg-slate-800 hover:bg-slate-700 dark:bg-slate-600 dark:hover:bg-slate-500 text-white font-bold rounded-lg transition-all h-[42px]">
                Whitelist
              </button>
            </form>

            <ul className="divide-y divide-slate-100 dark:divide-slate-700/50">
              {allowedIps.map((ip) => (
                <li key={ip.id} className="py-3 flex items-center justify-between">
                  <div>
                    <p className="font-mono text-sm font-semibold text-slate-900 dark:text-slate-100">{ip.ip_address}</p>
                    <p className="text-xs text-slate-500">{ip.description || 'No description'}</p>
                  </div>
                  <form action={deleteAllowedIp}>
                    <input type="hidden" name="id" value={ip.id} />
                    <button type="submit" className="text-red-500 hover:text-red-700 text-sm font-semibold">Remove</button>
                  </form>
                </li>
              ))}
              {allowedIps.length === 0 && (
                <li className="py-4 text-center text-slate-500 text-sm">No IP restrictions active. System is open.</li>
              )}
            </ul>
          </div>

          {/* Broadcast Notifications */}
          <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700 p-6">
            <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-6">System Notifications</h2>
            
            <form action={addNotification} className="flex gap-4 items-end mb-6">
              <div className="flex-[2]">
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">Message</label>
                <input name="message" type="text" required placeholder="Alert message..." className="mt-1 block w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg dark:bg-slate-700 dark:border-slate-600 outline-none" />
              </div>
              <div className="flex-1">
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">Target Role</label>
                <select name="targetRole" className="mt-1 block w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg dark:bg-slate-700 dark:border-slate-600 outline-none">
                  <option value="all">Broadcast (All)</option>
                  <option value="database">Database</option>
                  <option value="tv">Tele-verification</option>
                  <option value="qc">QC</option>
                  <option value="delivery">Delivery</option>
                </select>
              </div>
              <div className="flex-[0.8]">
                 <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">Type</label>
                 <select name="type" className="mt-1 block w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg dark:bg-slate-700 dark:border-slate-600 outline-none">
                  <option value="info">Info</option>
                  <option value="alert">Alert</option>
                  <option value="sla_breach">SLA Breach</option>
                </select>
              </div>
              <button type="submit" className="py-2 px-4 bg-orange-600 hover:bg-orange-700 text-white font-bold rounded-lg transition-all h-[42px]">
                Send
              </button>
            </form>

            <div className="space-y-3 max-h-60 overflow-y-auto">
              {notifications.map((notif) => (
                <div key={notif.id} className="p-3 bg-slate-50 dark:bg-slate-750 border border-slate-200 dark:border-slate-700 rounded-lg flex items-center justify-between">
                   <div>
                    <span className={`inline-block px-2 py-0.5 rounded text-[10px] font-bold uppercase mb-1 ${notif.type === 'alert' || notif.type === 'sla_breach' ? 'bg-red-100 text-red-700' : 'bg-blue-100 text-blue-700'}`}>
                      {notif.type.replace('_', ' ')}
                    </span>
                    <p className="text-sm font-medium text-slate-800 dark:text-slate-200">{notif.message}</p>
                    <p className="text-xs text-slate-500 mt-1">Target: {notif.target_role || 'All Users'} • {new Date(notif.created_at).toLocaleDateString()}</p>
                   </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
