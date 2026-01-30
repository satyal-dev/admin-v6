
import React, { useState } from 'react';
import { Card, Button, Input, Badge, Modal, Table, PageContainer, PageHeader } from '../components/UI';
import { ICONS } from '../constants';

type SettingsTab = 'general' | 'users' | 'notifications' | 'billing' | 'security';

const SettingsPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<SettingsTab>('general');
  const [isInviteModalOpen, setIsInviteModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<any>(null);
  const [toast, setToast] = useState<{message: string, type: 'success' | 'error'} | null>(null);

  const showToast = (message: string) => {
    setToast({ message, type: 'success' });
    setTimeout(() => setToast(null), 3000);
  };

  const navItems = [
    { id: 'general', label: 'General', icon: <ICONS.Globe size={18} /> },
    { id: 'users', label: 'Users & Permissions', icon: <ICONS.Users size={18} /> },
    { id: 'notifications', label: 'Notifications', icon: <ICONS.Bell size={18} /> },
    { id: 'billing', label: 'Billing & Plan', icon: <ICONS.CreditCard size={18} /> },
    { id: 'security', label: 'Security', icon: <ICONS.ShieldCheck size={18} /> },
  ];

  // Mock Users Data
  const [teamMembers, setTeamMembers] = useState([
    { id: 'U-1', name: 'Admin User', email: 'admin@driveadmin.com', role: 'Owner', status: 'Active' },
    { id: 'U-2', name: 'Sarah Connor', email: 'sarah@driveadmin.com', role: 'Manager', status: 'Active' },
    { id: 'U-3', name: 'Kyle Reese', email: 'kyle@driveadmin.com', role: 'Staff', status: 'Pending' },
  ]);

  const removeUser = (id: string) => {
    if(confirm('Remove this user from your team?')) {
      setTeamMembers(teamMembers.filter(u => u.id !== id));
      showToast('User removed successfully');
    }
  };

  const handleEditUser = (user: any) => {
    setEditingUser(user);
  };

  return (
    <PageContainer variant="list">
      {/* Toast Notification */}
      {toast && (
        <div className="fixed top-20 right-8 z-50 animate-in fade-in slide-in-from-right-4">
          <div className="bg-slate-900 text-white px-6 py-3 rounded-xl shadow-2xl flex items-center gap-3">
            <ICONS.ShieldCheck size={18} className="text-emerald-400" />
            <span className="text-base font-bold">{toast.message}</span>
          </div>
        </div>
      )}

      <PageHeader 
        title="Settings" 
        description="Global configuration and account management." 
      />

      <div className="flex flex-col lg:flex-row gap-8">
        {/* Navigation Sidebar */}
        <div className="w-full lg:w-64 shrink-0">
          <nav className="flex lg:flex-col overflow-x-auto lg:overflow-visible gap-1 pb-4 lg:pb-0 scrollbar-hide">
            {navItems.map((item) => (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id as SettingsTab)}
                className={`
                  flex items-center gap-3 px-4 py-2.5 rounded-xl text-base font-bold transition-all whitespace-nowrap
                  ${activeTab === item.id 
                    ? 'bg-slate-900 border border-slate-800 text-slate-100 shadow-sm' 
                    : 'text-slate-500 hover:bg-slate-800 hover:text-slate-100'}
                `}
              >
                {item.icon}
                {item.label}
              </button>
            ))}
          </nav>
        </div>

        {/* Content Area */}
        <div className="flex-1 space-y-6">
          {activeTab === 'general' && (
            <Card className="p-6">
              <div className="flex items-center justify-between mb-8">
                <div>
                  <h3 className="text-xl font-bold text-slate-100">Organization Profile</h3>
                  <p className="text-base text-slate-500">Update your company details and branding.</p>
                </div>
              </div>
              
              <div className="space-y-8">
                <div className="flex flex-col sm:flex-row items-center gap-6 pb-6 border-b border-slate-800">
                  <div className="relative group cursor-pointer">
                    <div className="w-24 h-24 rounded-2xl bg-slate-800 flex items-center justify-center border-2 border-dashed border-slate-700 group-hover:bg-slate-800 transition-colors">
                      <ICONS.Camera size={32} className="text-slate-500" />
                    </div>
                    <div className="absolute -bottom-2 -right-2 bg-slate-900 p-1.5 rounded-lg shadow-md border border-slate-800">
                      <ICONS.Plus size={14} className="text-slate-100" />
                    </div>
                  </div>
                  <div className="flex-1 text-center sm:text-left">
                    <h4 className="text-base font-bold text-slate-100 mb-1">Company Logo</h4>
                    <p className="text-sm text-slate-500 max-w-xs">Upload your company logo for invoices and portal branding. Recommended 512x512px SVG or PNG.</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <Input label="Organization Name" defaultValue="DriveAdmin Car Rentals" />
                  <Input label="Business Email" type="email" defaultValue="ops@driveadmin.com" />
                  <Input label="Support Phone" defaultValue="+1 (555) 012-3456" />
                  <Input label="Website" defaultValue="https://driveadmin.com" />
                </div>

                <div className="pt-6">
                  <h4 className="text-base font-bold text-slate-100 mb-4">Localization</h4>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                    <div className="space-y-1.5">
                      <label className="text-base font-semibold text-slate-200">Currency</label>
                      <select className="flex h-10 w-full rounded-lg border border-slate-800 bg-slate-900 px-3 text-base focus:outline-none focus:ring-2 focus:ring-slate-400">
                        <option>USD ($)</option>
                        <option>EUR (€)</option>
                        <option>GBP (£)</option>
                      </select>
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-base font-semibold text-slate-200">Timezone</label>
                      <select className="flex h-10 w-full rounded-lg border border-slate-800 bg-slate-900 px-3 text-base focus:outline-none focus:ring-2 focus:ring-slate-400">
                        <option>(GMT-05:00) Eastern Time</option>
                        <option>(GMT+00:00) London</option>
                        <option>(GMT+01:00) Berlin</option>
                      </select>
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-base font-semibold text-slate-200">Language</label>
                      <select className="flex h-10 w-full rounded-lg border border-slate-800 bg-slate-900 px-3 text-base focus:outline-none focus:ring-2 focus:ring-slate-400">
                        <option>English (US)</option>
                        <option>Spanish</option>
                        <option>French</option>
                      </select>
                    </div>
                  </div>
                </div>

                <div className="flex justify-end gap-3 pt-6 border-t border-slate-800">
                  <Button variant="ghost">Discard</Button>
                  <Button onClick={() => showToast('Changes saved successfully')}>Save Changes</Button>
                </div>
              </div>
            </Card>
          )}

          {activeTab === 'users' && (
            <div className="space-y-6">
              <Card>
                <div className="p-6 border-b border-slate-800 flex items-center justify-between">
                  <div>
                    <h3 className="text-xl font-bold text-slate-100">Team Members</h3>
                    <p className="text-base text-slate-500">Manage access for your organization staff.</p>
                  </div>
                  <Button size="sm" icon={<ICONS.UserPlus size={16} />} onClick={() => setIsInviteModalOpen(true)}>Invite User</Button>
                </div>
                <Table headers={['User', 'Role', 'Status', 'Actions']}>
                  {teamMembers.map((user) => (
                    <tr key={user.id}>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-full bg-slate-800 flex items-center justify-center font-bold text-slate-500">
                            {user.name[0]}
                          </div>
                          <div>
                            <p className="text-base font-bold text-slate-100">{user.name}</p>
                            <p className="text-sm text-slate-500">{user.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <Badge variant="info">{user.role}</Badge>
                      </td>
                      <td className="px-6 py-4">
                        <Badge variant={user.status === 'Active' ? 'success' : 'warning'}>{user.status}</Badge>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex gap-1">
                          {/* Fixed ICONS.Edit2 -> ICONS.Edit */}
                          <Button variant="ghost" size="sm" className="p-2 h-auto text-blue-600" onClick={() => handleEditUser(user)}><ICONS.Edit size={16} /></Button>
                          {/* Fixed ICONS.Trash2 -> ICONS.Trash */}
                          <Button variant="ghost" size="sm" className="p-2 h-auto text-red-600" onClick={() => removeUser(user.id)}><ICONS.Trash size={16} /></Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </Table>
              </Card>

              <Modal isOpen={isInviteModalOpen || !!editingUser} onClose={() => { setIsInviteModalOpen(false); setEditingUser(null); }} title={editingUser ? "Edit Team Member" : "Invite Team Member"}>
                <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); setIsInviteModalOpen(false); setEditingUser(null); showToast(editingUser ? 'User updated' : 'Invitation sent'); }}>
                  <Input label="Full Name" placeholder="e.g. John Wick" defaultValue={editingUser?.name} required />
                  <Input label="Email Address" type="email" placeholder="john@driveadmin.com" defaultValue={editingUser?.email} required />
                  <div className="space-y-1.5">
                    <label className="text-base font-semibold text-slate-200">Assign Role</label>
                    <select className="flex h-10 w-full rounded-lg border border-slate-800 bg-slate-900 px-3 text-base focus:outline-none focus:ring-2 focus:ring-slate-400" defaultValue={editingUser?.role}>
                      <option>Staff (View Bookings)</option>
                      <option>Manager (Create & Edit)</option>
                      <option>Admin (Full Control)</option>
                    </select>
                  </div>
                  <div className="flex gap-3 pt-4">
                    <Button variant="secondary" className="flex-1" type="button" onClick={() => { setIsInviteModalOpen(false); setEditingUser(null); }}>Cancel</Button>
                    <Button type="submit" className="flex-1">{editingUser ? 'Save Changes' : 'Send Invite'}</Button>
                  </div>
                </form>
              </Modal>
            </div>
          )}

          {activeTab === 'notifications' && (
            <Card className="p-6">
              <h3 className="text-xl font-bold text-slate-100 mb-6">Notification Preferences</h3>
              
              <div className="space-y-8">
                <div>
                  <h4 className="flex items-center gap-2 text-base font-black uppercase tracking-widest text-slate-500 mb-4">
                    <ICONS.Mail size={14} /> Email Notifications
                  </h4>
                  <div className="space-y-4">
                    {[
                      { id: 'e1', label: 'New Bookings', desc: 'Get notified when a customer makes a reservation.' },
                      { id: 'e2', label: 'Invoices Paid', desc: 'Receive confirmation when an invoice is marked as paid.' },
                      { id: 'e3', label: 'Weekly Summary', desc: 'A bird\'s eye view of your business performance every Monday.' },
                    ].map((item) => (
                      <div key={item.id} className="flex items-start justify-between p-4 rounded-xl border border-slate-800 bg-slate-900/50">
                        <div>
                          <p className="text-base font-bold text-slate-100">{item.label}</p>
                          <p className="text-sm text-slate-500 mt-1">{item.desc}</p>
                        </div>
                        <label className="relative inline-flex items-center cursor-pointer">
                          <input type="checkbox" defaultChecked className="sr-only peer" />
                          <div className="w-11 h-6 bg-slate-800 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-slate-900 after:border-slate-700 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-slate-900"></div>
                        </label>
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <h4 className="flex items-center gap-2 text-base font-black uppercase tracking-widest text-slate-500 mb-4">
                    <ICONS.Smartphone size={14} /> Push Notifications
                  </h4>
                  <div className="space-y-4">
                    {[
                      { id: 'p1', label: 'Late Returns', desc: 'Alert when a vehicle hasn\'t been returned on time.' },
                      { id: 'p2', label: 'Security Alerts', desc: 'Suspicious login attempts or unauthorized access.' },
                    ].map((item) => (
                      <div key={item.id} className="flex items-start justify-between p-4 rounded-xl border border-slate-800 bg-slate-900/50">
                        <div>
                          <p className="text-base font-bold text-slate-100">{item.label}</p>
                          <p className="text-sm text-slate-500 mt-1">{item.desc}</p>
                        </div>
                        <label className="relative inline-flex items-center cursor-pointer">
                          <input type="checkbox" className="sr-only peer" />
                          <div className="w-11 h-6 bg-slate-800 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-slate-900 after:border-slate-700 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-slate-900"></div>
                        </label>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </Card>
          )}

          {activeTab === 'billing' && (
            <div className="space-y-6">
              <Card className="p-6 bg-slate-900 text-white relative overflow-hidden">
                <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
                  <div>
                    <Badge variant="info">Current Plan</Badge>
                    <h3 className="text-4xl font-black mt-2 tracking-tight">Enterprise Pro</h3>
                    <p className="text-base text-slate-500 mt-2">Billed annually. Next renewal on Oct 12, 2024.</p>
                  </div>
                  <div className="flex gap-3">
                    <Button variant="secondary">View Benefits</Button>
                    <Button variant="outline" className="border-white text-white hover:bg-slate-900 hover:text-slate-100">Manage Plan</Button>
                  </div>
                </div>
                <ICONS.CreditCard className="absolute right-[-20px] bottom-[-20px] text-white/5 w-64 h-64 rotate-[-15deg]" />
              </Card>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Card className="p-6">
                  <h4 className="text-base font-bold text-slate-100 mb-4">Payment Method</h4>
                  <div className="flex items-center gap-4 p-4 border border-slate-800 rounded-xl bg-slate-900/50">
                    <div className="w-12 h-8 bg-slate-900 rounded-md flex items-center justify-center">
                      <ICONS.CreditCard className="text-white" size={20} />
                    </div>
                    <div className="flex-1">
                      <p className="text-base font-bold text-slate-100">Visa ending in 4242</p>
                      <p className="text-sm text-slate-500">Expires 12/26</p>
                    </div>
                    <Button variant="ghost" size="sm">Edit</Button>
                  </div>
                </Card>

                <Card className="p-6">
                  <h4 className="text-base font-bold text-slate-100 mb-4">Usage Limits</h4>
                  <div className="space-y-4">
                    <div className="space-y-1">
                      <div className="flex justify-between text-sm">
                        <span className="text-slate-500">Active Bookings</span>
                        <span className="font-bold">42 / 500</span>
                      </div>
                      <div className="h-2 bg-slate-800 rounded-full overflow-hidden">
                        <div className="h-full bg-slate-900 w-[8.4%]"></div>
                      </div>
                    </div>
                    <div className="space-y-1">
                      <div className="flex justify-between text-sm">
                        <span className="text-slate-500">Team Seats</span>
                        <span className="font-bold">3 / 10</span>
                      </div>
                      <div className="h-2 bg-slate-800 rounded-full overflow-hidden">
                        <div className="h-full bg-slate-900 w-[30%]"></div>
                      </div>
                    </div>
                  </div>
                </Card>
              </div>

              <Card>
                <div className="p-6 border-b border-slate-800">
                  <h4 className="text-base font-bold text-slate-100">Billing History</h4>
                </div>
                <Table headers={['Date', 'Amount', 'Invoice', 'Status']}>
                  {[
                    { date: 'Sep 12, 2023', amount: '$1,200.00', id: '#INV-001', status: 'Paid' },
                    { date: 'Aug 12, 2023', amount: '$1,200.00', id: '#INV-002', status: 'Paid' },
                  ].map((row, i) => (
                    <tr key={i}>
                      <td className="px-6 py-4 text-base text-slate-300 font-medium">{row.date}</td>
                      <td className="px-6 py-4 text-base font-bold text-slate-100">{row.amount}</td>
                      <td className="px-6 py-4 text-base text-slate-500 font-mono underline cursor-pointer">{row.id}</td>
                      <td className="px-6 py-4"><Badge variant="success">{row.status}</Badge></td>
                    </tr>
                  ))}
                </Table>
              </Card>
            </div>
          )}

          {activeTab === 'security' && (
            <Card className="p-6">
              <h3 className="text-xl font-bold text-slate-100 mb-6">Security Settings</h3>
              
              <div className="space-y-8">
                <div className="space-y-4">
                  <h4 className="text-base font-bold text-slate-100">Password Management</h4>
                  <div className="grid grid-cols-1 gap-4 max-w-md">
                    <Input label="Current Password" type="password" />
                    <Input label="New Password" type="password" />
                    <Input label="Confirm New Password" type="password" />
                  </div>
                  <Button onClick={() => showToast('Password updated successfully')}>Update Password</Button>
                </div>

                <div className="pt-8 border-t border-slate-800 space-y-4">
                  <h4 className="text-base font-bold text-slate-100">Two-Factor Authentication</h4>
                  <p className="text-sm text-slate-500 max-w-lg">Add an extra layer of security to your account by requiring more than just a password to log in.</p>
                  <Button variant="outline" icon={<ICONS.ShieldCheck size={18} />}>Enable 2FA</Button>
                </div>

                <div className="pt-8 border-t border-slate-800">
                  <h4 className="text-base font-bold text-red-600 mb-2">Danger Zone</h4>
                  <p className="text-sm text-slate-500 mb-6">Deleting your organization data is permanent and cannot be undone.</p>
                  <div className="flex gap-4">
                    <Button variant="outline" className="text-red-300 border-red-500/30 hover:bg-red-500/10">Archive Data</Button>
                    {/* Fixed ICONS.Trash2 -> ICONS.Trash */}
                    <Button variant="danger" icon={<ICONS.Trash size={18} />}>Delete All Data</Button>
                  </div>
                </div>
              </div>
            </Card>
          )}
        </div>
      </div>
    </PageContainer>
  );
};

export default SettingsPage;
