import React from "react";
export const PickupTabStatic = () => {
    return (
        <div className="space-y-8 animate-in fade-in duration-300">
            {/* Header Section */}
            <div className="flex justify-between items-end mt-2">
                <div>
                    <h1 className="text-3xl font-bold text-primary">Ready for Pickup</h1>
                    <p className="text-base text-muted-foreground max-w-2xl mt-1">Manage approved borrowing requests that are waiting for member pickup at the front desk.</p>
                </div>
                <div className="flex gap-3">
                    <button className="px-5 py-2.5 bg-muted/30 text-foreground border border-border rounded-xl font-semibold flex items-center gap-2 hover:bg-muted/50 transition-colors">
                        <span className="material-symbols-outlined text-[20px]">download</span>
                        <span className="text-sm">Export</span>
                    </button>
                    <button className="px-5 py-2.5 bg-primary text-primary-foreground rounded-xl font-semibold flex items-center gap-2 shadow-lg shadow-primary/20 hover:scale-[1.02] active:scale-95 transition-all">
                        <span className="material-symbols-outlined text-[20px]">send</span>
                        <span className="text-sm">New Request</span>
                    </button>
                </div>
            </div>

            {/* Summary Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                <div className="bg-card border border-border rounded-xl p-5 flex items-center gap-4 group hover:border-primary transition-colors">
                    <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center text-primary group-hover:scale-110 transition-transform">
                        <span className="material-symbols-outlined">hourglass_top</span>
                    </div>
                    <div>
                        <span className="text-xs text-muted-foreground uppercase font-bold tracking-wider">Waiting for Pickup</span>
                        <h3 className="text-3xl font-bold text-foreground leading-tight">24</h3>
                    </div>
                </div>
                <div className="bg-card border border-border rounded-xl p-5 flex items-center gap-4 group hover:border-primary transition-colors">
                    <div className="w-12 h-12 rounded-xl bg-blue-500/10 flex items-center justify-center text-blue-600 group-hover:scale-110 transition-transform">
                        <span className="material-symbols-outlined">today</span>
                    </div>
                    <div>
                        <span className="text-xs text-muted-foreground uppercase font-bold tracking-wider">Picking Up Today</span>
                        <h3 className="text-3xl font-bold text-foreground leading-tight">12</h3>
                    </div>
                </div>
                <div className="bg-card border border-border rounded-xl p-5 flex items-center gap-4 group hover:border-primary transition-colors">
                    <div className="w-12 h-12 rounded-xl bg-destructive/10 flex items-center justify-center text-destructive group-hover:scale-110 transition-transform">
                        <span className="material-symbols-outlined">error</span>
                    </div>
                    <div>
                        <span className="text-xs text-muted-foreground uppercase font-bold tracking-wider">Expired Pickups</span>
                        <h3 className="text-3xl font-bold text-foreground leading-tight">03</h3>
                    </div>
                </div>
                <div className="bg-card border border-border rounded-xl p-5 flex items-center gap-4 group hover:border-primary transition-colors">
                    <div className="w-12 h-12 rounded-xl bg-emerald-500/10 flex items-center justify-center text-emerald-600 group-hover:scale-110 transition-transform">
                        <span className="material-symbols-outlined">task_alt</span>
                    </div>
                    <div>
                        <span className="text-xs text-muted-foreground uppercase font-bold tracking-wider">Completed Today</span>
                        <h3 className="text-3xl font-bold text-foreground leading-tight">08</h3>
                    </div>
                </div>
            </div>

            {/* Search & Filters */}
            <div className="bg-card border border-border rounded-xl p-4 flex flex-wrap lg:flex-nowrap gap-4 items-center">
                <div className="flex-1 relative min-w-[300px]">
                    <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground">search</span>
                    <input className="w-full h-14 pl-12 pr-4 rounded-xl border border-border focus:border-primary focus:ring-1 focus:ring-primary text-base bg-background" placeholder="Search by Name, Member ID, Loan ID, ISBN, Barcode..." type="text"/>
                </div>
                <div className="flex gap-3 items-center w-full lg:w-auto">
                    <select className="h-14 px-4 pr-10 rounded-xl border border-border focus:border-primary focus:ring-1 focus:ring-primary text-sm font-medium bg-background appearance-none">
                        <option>Pickup Status</option>
                        <option>Ready</option>
                        <option>Pending</option>
                        <option>Delayed</option>
                    </select>
                    <select className="h-14 px-4 pr-10 rounded-xl border border-border focus:border-primary focus:ring-1 focus:ring-primary text-sm font-medium bg-background appearance-none">
                        <option>Pickup Date</option>
                        <option>Today</option>
                        <option>Tomorrow</option>
                        <option>This Week</option>
                    </select>
                    <button className="h-14 px-6 bg-primary text-primary-foreground rounded-xl font-bold hover:bg-primary/90 transition-colors shadow-sm whitespace-nowrap">Search</button>
                    <button className="h-14 px-6 bg-muted/30 text-muted-foreground border border-border rounded-xl font-bold hover:bg-muted/50 transition-colors whitespace-nowrap">Reset</button>
                </div>
            </div>

            {/* Request Table */}
            <div className="bg-card border border-border rounded-xl overflow-hidden shadow-sm">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse min-w-[800px]">
                        <thead>
                            <tr className="bg-muted/30">
                                <th className="p-4 text-xs text-muted-foreground uppercase font-bold border-b border-border">Loan ID</th>
                                <th className="p-4 text-xs text-muted-foreground uppercase font-bold border-b border-border">Member</th>
                                <th className="p-4 text-xs text-muted-foreground uppercase font-bold border-b border-border">Book Titles</th>
                                <th className="p-4 text-xs text-muted-foreground uppercase font-bold border-b border-border">Copies</th>
                                <th className="p-4 text-xs text-muted-foreground uppercase font-bold border-b border-border">Deadline</th>
                                <th className="p-4 text-xs text-muted-foreground uppercase font-bold border-b border-border">Waiting</th>
                                <th className="p-4 text-xs text-muted-foreground uppercase font-bold border-b border-border">Status</th>
                                <th className="p-4 text-xs text-muted-foreground uppercase font-bold border-b border-border text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-border">
                            {/* Row 1 */}
                            <tr className="hover:bg-muted/10 transition-colors group">
                                <td className="p-4 text-sm text-primary font-bold">#L-9021</td>
                                <td className="p-4">
                                    <div className="flex items-center gap-3">
                                        <div className="w-9 h-9 rounded-full bg-primary/10 text-primary flex items-center justify-center font-bold text-sm">JM</div>
                                        <div className="flex flex-col">
                                            <span className="text-sm font-bold text-foreground">James Miller</span>
                                            <span className="text-xs text-muted-foreground">#0042 • Gold Member</span>
                                        </div>
                                    </div>
                                </td>
                                <td className="p-4 max-w-[240px]">
                                    <div className="flex flex-col gap-0.5">
                                        <span className="text-sm font-semibold truncate">Clean Code, Refactoring</span>
                                        <span className="text-xs text-muted-foreground italic">Engineering, Dev Productivity</span>
                                    </div>
                                </td>
                                <td className="p-4">
                                    <span className="bg-muted/50 px-2 py-1 rounded text-xs font-bold border border-border">2 Units</span>
                                </td>
                                <td className="p-4">
                                    <span className="text-sm">Oct 24, 2023</span>
                                </td>
                                <td className="p-4">
                                    <span className="inline-flex items-center gap-1 bg-muted px-2 py-1 rounded-full text-xs font-bold text-muted-foreground">
                                        <span className="material-symbols-outlined text-[14px]">schedule</span> 2 hours
                                    </span>
                                </td>
                                <td className="p-4">
                                    <span className="bg-emerald-100 text-emerald-800 px-3 py-1 rounded-full text-xs font-extrabold uppercase border border-emerald-200">Ready</span>
                                </td>
                                <td className="p-4 text-right">
                                    <div className="flex justify-end gap-2">
                                        <button className="p-2 text-muted-foreground hover:text-primary hover:bg-primary/10 rounded-lg transition-all" onClick={() => window.dispatchEvent(new CustomEvent('openPickupDrawer'))}>
                                            <span className="material-symbols-outlined">visibility</span>
                                        </button>
                                        <button className="px-4 py-2 bg-primary text-primary-foreground rounded-lg font-bold text-xs hover:opacity-90 active:scale-95 transition-all shadow-sm" onClick={() => window.dispatchEvent(new CustomEvent('openPickupModal'))}>Complete Pickup</button>
                                    </div>
                                </td>
                            </tr>
                            {/* Row 2 */}
                            <tr className="hover:bg-muted/10 transition-colors group">
                                <td className="p-4 text-sm text-primary font-bold">#L-9025</td>
                                <td className="p-4">
                                    <div className="flex items-center gap-3">
                                        <img className="w-9 h-9 rounded-full object-cover" src="https://lh3.googleusercontent.com/aida-public/AB6AXuAimebTmTGV-mTGcL8CxlgFg-RLWLnPqzN_217IeAm2-hsLq0cxwPppsqxlfSSxJH_BTRx5ukeIa6SNbrLo5Vx55xTbSAnmOAiHz3gcUnAO-s8RntTOLnjwWR9pUGHCZtLiUmRCYGYjX9MlxjbqgmVTraIfTdfmz4yFVdEJFDH-b03w0fO0eu0hG6-F7o-FqEG_1jSfYPWGZFLLvCp-9WZtzkfNTYU0fMwSVdL2GYMvTKPNfUGc7NSNDA" alt=""/>
                                        <div className="flex flex-col">
                                            <span className="text-sm font-bold text-foreground">Dr. Elena Rossi</span>
                                            <span className="text-xs text-muted-foreground">#0219 • Faculty</span>
                                        </div>
                                    </div>
                                </td>
                                <td className="p-4 max-w-[240px]">
                                    <span className="text-sm font-semibold truncate">The Pragmatic Programmer</span>
                                </td>
                                <td className="p-4">
                                    <span className="bg-muted/50 px-2 py-1 rounded text-xs font-bold border border-border">1 Unit</span>
                                </td>
                                <td className="p-4 text-sm">Oct 24, 2023</td>
                                <td className="p-4">
                                    <span className="inline-flex items-center gap-1 bg-muted px-2 py-1 rounded-full text-xs font-bold text-muted-foreground">
                                        <span className="material-symbols-outlined text-[14px]">schedule</span> 15 mins
                                    </span>
                                </td>
                                <td className="p-4">
                                    <span className="bg-emerald-100 text-emerald-800 px-3 py-1 rounded-full text-xs font-extrabold uppercase border border-emerald-200">Ready</span>
                                </td>
                                <td className="p-4 text-right">
                                    <div className="flex justify-end gap-2">
                                        <button className="p-2 text-muted-foreground hover:text-primary hover:bg-primary/10 rounded-lg transition-all" onClick={() => window.dispatchEvent(new CustomEvent('openPickupDrawer'))}>
                                            <span className="material-symbols-outlined">visibility</span>
                                        </button>
                                        <button className="px-4 py-2 bg-primary text-primary-foreground rounded-lg font-bold text-xs hover:opacity-90 active:scale-95 transition-all shadow-sm" onClick={() => window.dispatchEvent(new CustomEvent('openPickupModal'))}>Complete Pickup</button>
                                    </div>
                                </td>
                            </tr>
                            {/* Row 3 */}
                            <tr className="hover:bg-muted/10 transition-colors group">
                                <td className="p-4 text-sm text-primary font-bold">#L-8998</td>
                                <td className="p-4">
                                    <div className="flex items-center gap-3">
                                        <div className="w-9 h-9 rounded-full bg-blue-500/10 text-blue-600 flex items-center justify-center font-bold text-sm">SW</div>
                                        <div className="flex flex-col">
                                            <span className="text-sm font-bold text-foreground">Sarah Williams</span>
                                            <span className="text-xs text-muted-foreground">#1104 • Student</span>
                                        </div>
                                    </div>
                                </td>
                                <td className="p-4 max-w-[240px]">
                                    <span className="text-sm font-semibold truncate">Design Patterns</span>
                                </td>
                                <td className="p-4">
                                    <span className="bg-muted/50 px-2 py-1 rounded text-xs font-bold border border-border">1 Unit</span>
                                </td>
                                <td className="p-4 text-sm text-destructive font-bold">Oct 23, 2023</td>
                                <td className="p-4">
                                    <span className="inline-flex items-center gap-1 bg-destructive/10 text-destructive px-2 py-1 rounded-full text-xs font-bold border border-destructive/20">
                                        <span className="material-symbols-outlined text-[14px]">history</span> 26 hours
                                    </span>
                                </td>
                                <td className="p-4">
                                    <span className="bg-destructive/10 text-destructive px-3 py-1 rounded-full text-xs font-extrabold uppercase border border-destructive/20">Expired</span>
                                </td>
                                <td className="p-4 text-right">
                                    <div className="flex justify-end gap-2">
                                        <button className="p-2 text-muted-foreground hover:text-primary hover:bg-primary/10 rounded-lg transition-all" onClick={() => window.dispatchEvent(new CustomEvent('openPickupDrawer'))}>
                                            <span className="material-symbols-outlined">visibility</span>
                                        </button>
                                        <button className="px-4 py-2 bg-muted/30 text-foreground border border-border rounded-lg font-bold text-xs hover:bg-muted/50 transition-all shadow-sm">Extend Deadline</button>
                                    </div>
                                </td>
                            </tr>
                        </tbody>
                    </table>
                </div>
                <div className="p-4 border-t border-border flex items-center justify-between">
                    <span className="text-sm text-muted-foreground font-medium">Showing 1-10 of 24 pickups</span>
                    <div className="flex gap-1">
                        <button className="w-10 h-10 flex items-center justify-center rounded-lg hover:bg-muted/50 transition-colors text-muted-foreground">
                            <span className="material-symbols-outlined">chevron_left</span>
                        </button>
                        <button className="w-10 h-10 flex items-center justify-center rounded-lg bg-primary text-primary-foreground font-bold shadow-md shadow-primary/20">1</button>
                        <button className="w-10 h-10 flex items-center justify-center rounded-lg hover:bg-muted/50 transition-colors font-bold text-muted-foreground">2</button>
                        <button className="w-10 h-10 flex items-center justify-center rounded-lg hover:bg-muted/50 transition-colors font-bold text-muted-foreground">3</button>
                        <button className="w-10 h-10 flex items-center justify-center rounded-lg hover:bg-muted/50 transition-colors text-muted-foreground">
                            <span className="material-symbols-outlined">chevron_right</span>
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
export const PickupDrawerStatic = ({ isOpen, onClose }) => {
    return (
        <>
            {/* Detail Drawer Overlay */}
            <div className={`fixed inset-0 bg-primary/20 backdrop-blur-sm z-[60] transition-opacity duration-300 ${isOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'}`} onClick={onClose}></div>
            
            {/* Detail Drawer */}
            <aside className={`fixed top-0 right-0 h-screen w-full max-w-[540px] bg-background shadow-2xl z-[70] transform transition-transform duration-300 flex flex-col ${isOpen ? 'translate-x-0' : 'translate-x-full'}`}>
                <div className="p-6 border-b border-border flex items-center justify-between">
                    <h2 className="text-2xl text-primary font-bold">Pickup Details</h2>
                    <button className="p-2 hover:bg-muted/50 rounded-full transition-colors" onClick={onClose}>
                        <span className="material-symbols-outlined">close</span>
                    </button>
                </div>
                <div className="flex-1 overflow-y-auto p-6">
                    {/* Member Header */}
                    <div className="flex items-start gap-5 p-6 bg-card border border-border rounded-xl shadow-sm">
                        <img className="w-20 h-20 rounded-full border-2 border-primary/20 object-cover" src="https://lh3.googleusercontent.com/aida-public/AB6AXuCWRGHfP3vxKSPUV8VpRjneZ5v8n4pvc6diZ193jlMUBMhzqnjN-wSjTrUd6oKrE6rNjiVszpErWiGgk83juCxQXiKOOIC2TKbjHtw61mDfYstniT9Gtbx8TOfD2xbutXfGnqheVHo4HGJS_mHtHaa1GigLFz5MCC6trpXdmZ3Hdn2fH3X0mvzlO0S7Eu2A3W5mVfgto1wWZ1bOPbkoJCVNxFL8whqGnV-y7elfmVgwNYOTF7N8zAvfmw" alt=""/>
                        <div className="flex-1">
                            <div className="flex justify-between items-start">
                                <h3 className="text-2xl font-bold text-primary">James Miller</h3>
                                <span className="bg-amber-100 text-amber-800 px-3 py-1 rounded-full text-[12px] font-bold">Gold Member</span>
                            </div>
                            <p className="text-sm text-primary font-bold mt-1">#0042</p>
                            <div className="grid grid-cols-1 gap-2 mt-4 text-muted-foreground">
                                <div className="flex items-center gap-2 text-sm">
                                    <span className="material-symbols-outlined text-[18px]">mail</span>
                                    <span>j.miller@enterprise.com</span>
                                </div>
                                <div className="flex items-center gap-2 text-sm">
                                    <span className="material-symbols-outlined text-[18px]">phone</span>
                                    <span>+1 (555) 012-3456</span>
                                </div>
                            </div>
                            <div className="mt-4 pt-4 border-t border-border flex gap-6">
                                <div className="flex flex-col">
                                    <span className="text-[12px] uppercase text-muted-foreground font-bold">Active Loans</span>
                                    <span className="text-2xl font-extrabold text-primary">03</span>
                                </div>
                                <div className="flex flex-col">
                                    <span className="text-[12px] uppercase text-muted-foreground font-bold">Overdue</span>
                                    <span className="text-2xl font-extrabold text-destructive">00</span>
                                </div>
                            </div>
                        </div>
                    </div>
                    
                    {/* Assigned Books */}
                    <div className="mt-8">
                        <h4 className="text-sm text-muted-foreground uppercase font-bold tracking-widest mb-4">Assigned Books (2)</h4>
                        <div className="space-y-4">
                            {/* Book Card 1 */}
                            <div className="flex gap-4 p-4 border border-border rounded-xl hover:border-primary transition-colors bg-card">
                                <div className="w-20 h-28 bg-muted/30 flex-shrink-0 overflow-hidden rounded-lg shadow-sm">
                                    <img className="w-full h-full object-cover" src="https://lh3.googleusercontent.com/aida-public/AB6AXuDxmmZ9eAStNl6zB7NImmBDynBQxzaxuibe1RlsaopSVfyAJV0jM8M6_oAnzfZByqk-sDv08YVo1IbjUGrtiNiPe6ECqOZVMdUDdpOuGhcWqz8BLnep8zsnhLgeypn-ZpTCsOvYSGc_37caJMQ7FylY0ZfSeLzVL2kkzL2EP_59YmBpYSws_3Rv0b5rS-DGcOpeV-vJ1MeROIRjADe_bjLmHxJM-zid-HaDPznEggXDhuzb5IbozuEhBg" alt=""/>
                                </div>
                                <div className="flex-1 flex flex-col">
                                    <div className="flex justify-between items-start">
                                        <span className="text-base font-bold text-primary">Clean Code</span>
                                        <span className="text-[10px] bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded font-extrabold uppercase">Ready</span>
                                    </div>
                                    <span className="text-sm text-muted-foreground">Robert C. Martin • 2008</span>
                                    <span className="text-[12px] text-muted-foreground mt-1">ISBN: 978-0132350884</span>
                                    <div className="mt-auto grid grid-cols-2 gap-2">
                                        <div className="bg-muted/30 px-2 py-1 rounded text-[11px]">
                                            <span className="text-muted-foreground font-bold">Barcode: </span>
                                            <span className="font-mono text-primary">ATH-CC-001</span>
                                        </div>
                                        <div className="bg-muted/30 px-2 py-1 rounded text-[11px]">
                                            <span className="text-muted-foreground font-bold">Shelf: </span>
                                            <span className="font-mono text-primary">A-12-04</span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                            {/* Book Card 2 */}
                            <div className="flex gap-4 p-4 border border-border rounded-xl hover:border-primary transition-colors bg-card">
                                <div className="w-20 h-28 bg-muted/30 flex-shrink-0 overflow-hidden rounded-lg shadow-sm">
                                    <img className="w-full h-full object-cover" src="https://lh3.googleusercontent.com/aida-public/AB6AXuBC-ofd6tMqze1UDO02XpnweA1_C9dDntyi5nDKJqgwnb6RRPD7uv2MpEFwQWuPmOhA390GeWHNwCFYvPcvb3Eaa-MTopLxw6fcVx8yYTGWSqmz4RvvuYYvFZ4G0xCnKOQebVVu1QqS40p-hCr5dDMeoHOSb9bbjJfM8hPPfwoSoFzhvvWXr_qzOXiNoElUP01rSE84J2z91uomImb6hdRiOGPh2qMlxzLyVwpMIHJADWbucFQW6Q4-EQ" alt=""/>
                                </div>
                                <div className="flex-1 flex flex-col">
                                    <div className="flex justify-between items-start">
                                        <span className="text-base font-bold text-primary">Refactoring</span>
                                        <span className="text-[10px] bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded font-extrabold uppercase">Ready</span>
                                    </div>
                                    <span className="text-sm text-muted-foreground">Martin Fowler • 2018</span>
                                    <span className="text-[12px] text-muted-foreground mt-1">ISBN: 978-0134757599</span>
                                    <div className="mt-auto grid grid-cols-2 gap-2">
                                        <div className="bg-muted/30 px-2 py-1 rounded text-[11px]">
                                            <span className="text-muted-foreground font-bold">Barcode: </span>
                                            <span className="font-mono text-primary">ATH-RF-082</span>
                                        </div>
                                        <div className="bg-muted/30 px-2 py-1 rounded text-[11px]">
                                            <span className="text-muted-foreground font-bold">Shelf: </span>
                                            <span className="font-mono text-primary">A-12-09</span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                    
                    {/* Logistics */}
                    <div className="mt-8 bg-muted/10 rounded-xl p-5 border border-border">
                        <h4 className="text-sm text-muted-foreground uppercase font-bold mb-4">Logistics Information</h4>
                        <div className="space-y-3">
                            <div className="flex justify-between text-sm">
                                <span className="text-muted-foreground">Approved At:</span>
                                <span className="font-bold">Oct 21, 2023 • 14:30</span>
                            </div>
                            <div className="flex justify-between text-sm">
                                <span className="text-muted-foreground">Pickup Deadline:</span>
                                <span className="font-bold text-primary">Oct 24, 2023</span>
                            </div>
                            <div className="flex justify-between text-sm">
                                <span className="text-muted-foreground">Waiting Time:</span>
                                <span className="font-bold">2 hours, 12 mins</span>
                            </div>
                            <div className="flex justify-between text-sm">
                                <span className="text-muted-foreground">Prepared By:</span>
                                <div className="flex items-center gap-2">
                                    <div className="w-4 h-4 rounded-full bg-primary"></div>
                                    <span className="font-bold">Librarian Sarah K.</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
                <div className="p-6 bg-card border-t border-border">
                    <button className="w-full py-4 bg-primary text-primary-foreground rounded-xl font-bold text-lg shadow-xl shadow-primary/20 transition-all hover:scale-[1.02] active:scale-95" onClick={() => {
                        window.dispatchEvent(new CustomEvent('openPickupModal'));
                        onClose();
                    }}>Complete Pickup</button>
                </div>
            </aside>
        </>
    );
};

export const PickupModalStatic = ({ isOpen, onClose }) => {
    if (!isOpen) return null;
    
    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-primary/40 backdrop-blur-md" onClick={onClose}></div>
            <div className="bg-card rounded-2xl shadow-2xl w-full max-w-md relative overflow-hidden transform scale-100 transition-transform duration-300">
                <div className="p-8 text-center">
                    <div className="w-20 h-20 bg-primary/10 text-primary rounded-full flex items-center justify-center mx-auto mb-6">
                        <span className="material-symbols-outlined text-[48px]" style={{ fontVariationSettings: "'FILL' 1" }}>inventory_2</span>
                    </div>
                    <h2 className="text-3xl text-primary font-bold mb-2">Confirm Pickup?</h2>
                    <p className="text-base text-muted-foreground mb-8">Are you sure you want to hand over the 2 selected books to <b>James Miller</b>? This action will mark the request as completed.</p>
                    <div className="flex flex-col gap-3">
                        <button className="w-full py-4 bg-primary text-primary-foreground rounded-xl font-bold shadow-lg shadow-primary/20 hover:opacity-90 transition-all" onClick={onClose}>Confirm Handover</button>
                        <button className="w-full py-4 bg-muted/50 text-muted-foreground rounded-xl font-bold hover:bg-muted transition-all" onClick={onClose}>Cancel</button>
                    </div>
                </div>
            </div>
        </div>
    );
};
