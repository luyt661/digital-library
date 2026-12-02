import React, { useState, useEffect } from 'react';
import apiClient from '@/api/apiClient';

export default function AdminSettings() {
    const [activeSection, setActiveSection] = useState('general');
    const [isDirty, setIsDirty] = useState(false);
    const [isSaving, setIsSaving] = useState(false);
    const [showConfirm, setShowConfirm] = useState(false);
    const [pendingSection, setPendingSection] = useState(null);
    const [saveStatus, setSaveStatus] = useState(null); // null | 'success'

    const [borrowingPolicy, setBorrowingPolicy] = useState({
        allowBookRenewal: true,
        maxActiveLoans: 5,
        defaultDurationDays: 14,
        maxRenewals: 2,
        maxReservations: 3,
        reservationExpirationHours: 48
    });

    const [finePolicy, setFinePolicy] = useState({
        dailyRate: 5000,
        graceDays: 3,
        maximumFine: 50000
    });

    const [generalSettings, setGeneralSettings] = useState(() => {
        try {
            const saved = localStorage.getItem('library_general_settings');
            return saved ? JSON.parse(saved) : {
                name: "Digital Sanctuary",
                email: "contact@digitalsanctuary.lib",
                phone: "+84 28 1234 5678",
                address: "123 Scholarly Way, Knowledge Heights, CA 90210",
                openingHours: "09:00 AM - 08:00 PM"
            };
        } catch {
            return {
                name: "Digital Sanctuary",
                email: "contact@digitalsanctuary.lib",
                phone: "+84 28 1234 5678",
                address: "123 Scholarly Way, Knowledge Heights, CA 90210",
                openingHours: "09:00 AM - 08:00 PM"
            };
        }
    });

    useEffect(() => {
        const fetchPolicies = async () => {
            try {
                const borrowRes = await apiClient.get('/api/admin/borrowing-policies/active');
                if (borrowRes.data) {
                    setBorrowingPolicy(borrowRes.data);
                }
                const fineRes = await apiClient.get('/api/admin/fine-policies/active');
                if (fineRes.data) {
                    setFinePolicy(fineRes.data);
                }
            } catch (error) {
                console.error("Failed to fetch policies", error);
            }
        };
        fetchPolicies();
    }, []);

    const handleInputChange = (setter, field, value) => {
        setter(prev => ({ ...prev, [field]: value }));
        if (!isDirty) setIsDirty(true);
    };

    const handleSave = async () => {
        setIsSaving(true);
        try {
            if (activeSection === 'borrowing') {
                await apiClient.put('/api/admin/borrowing-policies/active', borrowingPolicy);
            } else if (activeSection === 'fines') {
                await apiClient.put('/api/admin/fine-policies/active', finePolicy);
            } else if (activeSection === 'general') {
                localStorage.setItem('library_general_settings', JSON.stringify(generalSettings));
            }
            setIsDirty(false);
            setSaveStatus('success');
            setTimeout(() => setSaveStatus(null), 2000);
        } catch (error) {
            console.error("Failed to save policy", error);
        } finally {
            setIsSaving(false);
        }
    };

    const handleDiscard = () => {
        setShowConfirm(true);
    };

    const confirmDiscard = () => {
        setIsDirty(false);
        setShowConfirm(false);
        if (pendingSection) {
            setActiveSection(pendingSection);
            setPendingSection(null);
            window.scrollTo({ top: 0, behavior: 'smooth' });
        }
    };

    const cancelDiscard = () => {
        setShowConfirm(false);
        setPendingSection(null);
    };

    const handleNavClick = (sectionId) => {
        if (isDirty && sectionId !== activeSection) {
            setPendingSection(sectionId);
            setShowConfirm(true);
        } else {
            setActiveSection(sectionId);
            window.scrollTo({ top: 0, behavior: 'smooth' });
        }
    };

    // Warn before leaving page if dirty
    useEffect(() => {
        const handleBeforeUnload = (e) => {
            if (isDirty) {
                e.preventDefault();
                e.returnValue = '';
            }
        };
        window.addEventListener('beforeunload', handleBeforeUnload);
        return () => window.removeEventListener('beforeunload', handleBeforeUnload);
    }, [isDirty]);

    const navItems = [
        { id: 'general', icon: 'info', label: 'General' },
        { id: 'borrowing', icon: 'book', label: 'Borrowing Policies' },
        { id: 'fines', icon: 'payments', label: 'Fine Policies' },
        { id: 'notifications', icon: 'mail', label: 'Notifications' },
        { id: 'system', icon: 'dns', label: 'System' }
    ];

    return (
        <div className="relative min-h-[calc(100vh-4rem)] flex flex-col">
            {/* Unsaved Changes Banner */}
            <div className={`fixed top-16 left-0 lg:left-64 right-0 z-40 bg-amber-100 text-amber-900 dark:bg-amber-900 dark:text-amber-100 py-3 px-4 lg:px-8 flex justify-between items-center transition-transform duration-300 ${isDirty ? 'translate-y-0' : '-translate-y-full opacity-0 pointer-events-none'}`}>
                <div className="flex items-center gap-3">
                    <span className="material-symbols-outlined">warning</span>
                    <span className="text-sm font-bold">You have unsaved changes in your system settings.</span>
                </div>
                <div className="flex gap-4">
                    <button onClick={handleSave} className="bg-amber-900 text-amber-100 dark:bg-amber-100 dark:text-amber-900 py-1.5 px-4 rounded-lg text-sm font-bold hover:opacity-90 transition-opacity">
                        Save Now
                    </button>
                    <button onClick={handleDiscard} className="text-sm font-bold hover:underline">
                        Discard
                    </button>
                </div>
            </div>

            {/* Sticky Sub-Header */}
            <div className={`sticky top-16 z-30 bg-background/95 backdrop-blur border-b border-border py-6 px-0 md:px-6 flex justify-between items-end transition-all ${isDirty ? 'mt-12' : ''}`}>
                <div>
                    <h2 className="text-3xl font-bold text-primary">System Settings</h2>
                    <p className="text-muted-foreground text-sm mt-1 font-medium">Configure library policies, borrowing rules, notifications, and system preferences.</p>
                </div>
                <button 
                    onClick={handleSave} 
                    disabled={!isDirty || isSaving}
                    className={`px-8 py-3 rounded-lg text-sm font-bold flex items-center gap-2 transition-all ${saveStatus === 'success' ? 'bg-emerald-600 text-white' : isDirty ? 'bg-primary text-primary-foreground hover:opacity-90 shadow-lg' : 'bg-muted text-muted-foreground cursor-not-allowed'}`}
                >
                    {isSaving ? (
                        <><span className="material-symbols-outlined animate-spin text-[20px]">sync</span> Saving...</>
                    ) : saveStatus === 'success' ? (
                        <><span className="material-symbols-outlined text-[20px]">check_circle</span> Saved</>
                    ) : (
                        <><span className="material-symbols-outlined text-[20px]">save</span> Save Changes</>
                    )}
                </button>
            </div>

            {/* Content Layout */}
            <div className="flex flex-col md:flex-row flex-1 py-8 px-0 md:px-6 gap-8">
                {/* Left Column: Navigation */}
                <aside className="w-full md:w-[250px] shrink-0">
                    <nav className="flex flex-row md:flex-col gap-2 overflow-x-auto md:overflow-visible pb-2 md:pb-0">
                        {navItems.map(item => (
                            <button 
                                key={item.id}
                                onClick={() => handleNavClick(item.id)}
                                className={`flex items-center gap-3 px-4 py-3 rounded-lg text-left transition-all text-sm font-bold whitespace-nowrap ${activeSection === item.id ? 'bg-primary/10 text-primary' : 'text-muted-foreground hover:bg-muted/50'}`}
                            >
                                <span className="material-symbols-outlined">{item.icon}</span>
                                {item.label}
                            </button>
                        ))}
                    </nav>
                </aside>

                {/* Right Column: Forms */}
                <div className="flex-1 max-w-4xl">
                    {/* General Section */}
                    {activeSection === 'general' && (
                        <section className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-300">
                            <div className="bg-card border border-border rounded-xl p-8 shadow-sm">
                                <h3 className="text-2xl font-bold text-primary mb-6">Library Identity</h3>
                                <div className="grid grid-cols-2 gap-6">
                                    <div className="space-y-1.5 col-span-2">
                                        <label className="text-xs text-muted-foreground uppercase tracking-wider font-bold">Library Name</label>
                                        <input 
                                            value={generalSettings.name}
                                            onChange={(e) => handleInputChange(setGeneralSettings, 'name', e.target.value)} 
                                            className="w-full px-4 py-3 bg-background border border-border rounded-lg focus:ring-2 focus:ring-primary outline-none transition-all text-sm" 
                                            type="text" 
                                        />
                                        <p className="text-xs text-muted-foreground font-medium">The public-facing name of your institution.</p>
                                    </div>
                                    <div className="col-span-2 flex items-start gap-6 py-4">
                                        <div className="w-24 h-24 rounded-lg overflow-hidden border border-border bg-muted flex-shrink-0">
                                            <img className="w-full h-full object-cover" src="https://lh3.googleusercontent.com/aida/AP1WRLsDKOyTo-a-z5jrr73T9E8T7HnaXkYVAGfJDc4Qej-ZC-O3ZolPc0q-_cUcK77hSpgbCOI-GYRrvioVffgwqwhopSJV3LouBFZQoQwm7E_qhUfkYx11TmOeXUys8FlmQ4KJcUSGZOOZEzTmJeUx0D_4SO6mYlrU90ZMkEsn54xmZFGOriyXvRRhv-_TEm5a3iy9_EA7-z24eNglRqZsyFlnTbItIrJpKoEQm-0MDXoxfKt-L3TffaUU-l0" alt="Logo" />
                                        </div>
                                        <div className="space-y-3">
                                            <label className="text-xs text-muted-foreground uppercase tracking-wider font-bold block">Institution Logo</label>
                                            <div className="flex gap-3">
                                                <button type="button" className="bg-primary text-primary-foreground px-4 py-2 rounded-lg text-sm font-bold hover:opacity-90 transition-colors">Upload New</button>
                                                <button type="button" className="border border-border px-4 py-2 rounded-lg text-sm font-bold hover:bg-muted transition-colors">Remove</button>
                                            </div>
                                            <p className="text-xs text-muted-foreground font-medium">Recommended size: 512x512px. SVG or PNG preferred.</p>
                                        </div>
                                    </div>
                                    <div className="space-y-1.5 col-span-2 md:col-span-1">
                                        <label className="text-xs text-muted-foreground uppercase tracking-wider font-bold">Contact Email</label>
                                        <input 
                                            value={generalSettings.email} 
                                            onChange={(e) => handleInputChange(setGeneralSettings, 'email', e.target.value)} 
                                            className="w-full px-4 py-3 bg-background border border-border rounded-lg focus:ring-2 focus:ring-primary outline-none text-sm" 
                                            type="email" 
                                        />
                                    </div>
                                    <div className="space-y-1.5 col-span-2 md:col-span-1">
                                        <label className="text-xs text-muted-foreground uppercase tracking-wider font-bold">Phone Number</label>
                                        <input 
                                            value={generalSettings.phone} 
                                            onChange={(e) => handleInputChange(setGeneralSettings, 'phone', e.target.value)} 
                                            placeholder="+1 (555) 123-4567" 
                                            className="w-full px-4 py-3 bg-background border border-border rounded-lg focus:ring-2 focus:ring-primary outline-none text-sm" 
                                            type="tel" 
                                        />
                                    </div>
                                    <div className="space-y-1.5 col-span-2">
                                        <label className="text-xs text-muted-foreground uppercase tracking-wider font-bold">Physical Address</label>
                                        <textarea 
                                            value={generalSettings.address} 
                                            onChange={(e) => handleInputChange(setGeneralSettings, 'address', e.target.value)} 
                                            className="w-full px-4 py-3 bg-background border border-border rounded-lg focus:ring-2 focus:ring-primary outline-none resize-none text-sm" 
                                            rows="3"
                                        ></textarea>
                                    </div>
                                </div>
                            </div>
                            <div className="bg-card border border-border rounded-xl p-8 shadow-sm">
                                <h3 className="text-2xl font-bold text-primary mb-6">Regional Settings</h3>
                                <div className="grid grid-cols-2 gap-6">
                                    <div className="space-y-1.5 col-span-2 md:col-span-1">
                                        <label className="text-xs text-muted-foreground uppercase tracking-wider font-bold">Opening Hours</label>
                                        <input 
                                            value={generalSettings.openingHours} 
                                            onChange={(e) => handleInputChange(setGeneralSettings, 'openingHours', e.target.value)} 
                                            className="w-full px-4 py-3 bg-background border border-border rounded-lg focus:ring-2 focus:ring-primary outline-none text-sm" 
                                            type="text" 
                                        />
                                    </div>
                                </div>
                            </div>
                        </section>
                    )}

                    {/* Borrowing Policies */}
                    {activeSection === 'borrowing' && (
                        <section className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-300">
                            <div className="bg-card border border-border rounded-xl p-8 shadow-sm">
                                <div className="flex justify-between items-center mb-8">
                                    <h3 className="text-2xl font-bold text-primary">Loan Rules</h3>
                                    <label className="relative inline-flex items-center cursor-pointer">
                                        <input type="checkbox" onChange={(e) => handleInputChange(setBorrowingPolicy, 'allowBookRenewal', e.target.checked)} checked={borrowingPolicy.allowBookRenewal} className="sr-only peer" />
                                        <div className="w-11 h-6 bg-muted peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                                        <span className="ml-3 text-sm font-bold text-foreground">Allow Book Renewal</span>
                                    </label>
                                </div>
                                <div className="grid grid-cols-2 gap-x-8 gap-y-6">
                                    <div className="space-y-1.5 col-span-2 md:col-span-1">
                                        <label className="text-xs text-muted-foreground uppercase tracking-wider font-bold">Max Active Loans</label>
                                        <input onChange={(e) => handleInputChange(setBorrowingPolicy, 'maxActiveLoans', Number(e.target.value))} value={borrowingPolicy.maxActiveLoans} className="w-full px-4 py-3 bg-background border border-border rounded-lg focus:ring-2 focus:ring-primary outline-none text-sm" type="number" />
                                        <p className="text-xs text-muted-foreground font-medium">Max books per user.</p>
                                    </div>
                                    <div className="space-y-1.5 col-span-2 md:col-span-1">
                                        <label className="text-xs text-muted-foreground uppercase tracking-wider font-bold">Default Duration</label>
                                        <div className="flex items-center gap-3">
                                            <input onChange={(e) => handleInputChange(setBorrowingPolicy, 'defaultDurationDays', Number(e.target.value))} value={borrowingPolicy.defaultDurationDays} className="flex-1 px-4 py-3 bg-background border border-border rounded-lg focus:ring-2 focus:ring-primary outline-none text-sm" type="number" />
                                            <span className="text-muted-foreground text-sm font-bold">Days</span>
                                        </div>
                                    </div>
                                    <div className="space-y-1.5 col-span-2 md:col-span-1">
                                        <label className="text-xs text-muted-foreground uppercase tracking-wider font-bold">Max Renewals</label>
                                        <input onChange={(e) => handleInputChange(setBorrowingPolicy, 'maxRenewals', Number(e.target.value))} value={borrowingPolicy.maxRenewals} className="w-full px-4 py-3 bg-background border border-border rounded-lg focus:ring-2 focus:ring-primary outline-none text-sm" type="number" />
                                    </div>
                                    <div className="space-y-1.5 col-span-2 md:col-span-1">
                                        <label className="text-xs text-muted-foreground uppercase tracking-wider font-bold">Max Reservations</label>
                                        <input onChange={(e) => handleInputChange(setBorrowingPolicy, 'maxReservations', Number(e.target.value))} value={borrowingPolicy.maxReservations} className="w-full px-4 py-3 bg-background border border-border rounded-lg focus:ring-2 focus:ring-primary outline-none text-sm" type="number" />
                                    </div>
                                    <div className="space-y-1.5 col-span-2 md:col-span-1">
                                        <label className="text-xs text-muted-foreground uppercase tracking-wider font-bold">Reservation Expiration</label>
                                        <div className="flex items-center gap-3">
                                            <input onChange={(e) => handleInputChange(setBorrowingPolicy, 'reservationExpirationHours', Number(e.target.value))} value={borrowingPolicy.reservationExpirationHours} className="flex-1 px-4 py-3 bg-background border border-border rounded-lg focus:ring-2 focus:ring-primary outline-none text-sm" type="number" />
                                            <span className="text-muted-foreground text-sm font-bold">Hours</span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </section>
                    )}

                    {/* Fine Policies */}
                    {activeSection === 'fines' && (
                        <section className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-300">
                            <div className="bg-card border border-border rounded-xl p-8 shadow-sm">
                                <div className="flex justify-between items-center mb-8">
                                    <h3 className="text-2xl font-bold text-primary">Financial Rules</h3>
                                    <label className="relative inline-flex items-center cursor-pointer">
                                        <input type="checkbox" onChange={handleInputChange} defaultChecked className="sr-only peer" />
                                        <div className="w-11 h-6 bg-muted peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                                        <span className="ml-3 text-sm font-bold text-foreground">Automatically Calculate Fines</span>
                                    </label>
                                </div>
                                <div className="grid grid-cols-2 gap-x-8 gap-y-6">
                                    <div className="space-y-1.5 col-span-2 md:col-span-1">
                                        <label className="text-xs text-muted-foreground uppercase tracking-wider font-bold">Grace Period</label>
                                        <div className="flex items-center gap-3">
                                            <input onChange={(e) => handleInputChange(setFinePolicy, 'graceDays', Number(e.target.value))} value={finePolicy.graceDays} className="flex-1 px-4 py-3 bg-background border border-border rounded-lg focus:ring-2 focus:ring-primary outline-none text-sm" type="number" />
                                            <span className="text-muted-foreground text-sm font-bold">Days</span>
                                        </div>
                                    </div>
                                    <div className="space-y-1.5 col-span-2 md:col-span-1">
                                        <label className="text-xs text-muted-foreground uppercase tracking-wider font-bold">Daily Fine Rate</label>
                                        <div className="relative">
                                            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground font-bold">₫</span>
                                            <input onChange={(e) => handleInputChange(setFinePolicy, 'dailyRate', Number(e.target.value))} value={finePolicy.dailyRate} className="w-full pl-8 pr-4 py-3 bg-background border border-border rounded-lg focus:ring-2 focus:ring-primary outline-none text-sm" type="number" step="1000" />
                                        </div>
                                    </div>
                                    <div className="space-y-1.5 col-span-2 md:col-span-1">
                                        <label className="text-xs text-muted-foreground uppercase tracking-wider font-bold">Maximum Fine Cap</label>
                                        <div className="relative">
                                            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground font-bold">₫</span>
                                            <input onChange={(e) => handleInputChange(setFinePolicy, 'maximumFine', Number(e.target.value))} value={finePolicy.maximumFine} className="w-full pl-8 pr-4 py-3 bg-background border border-border rounded-lg focus:ring-2 focus:ring-primary outline-none text-sm" type="number" step="1000" />
                                        </div>
                                        <p className="text-xs text-muted-foreground font-medium">Maximum penalty per individual item.</p>
                                    </div>
                                </div>
                            </div>
                        </section>
                    )}

                    {/* Notifications */}
                    {activeSection === 'notifications' && (
                        <section className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-300">
                            <div className="bg-card border border-border rounded-xl p-8 shadow-sm">
                                <h3 className="text-2xl font-bold text-primary mb-6">User Notifications</h3>
                                <div className="space-y-6">
                                    <div className="flex items-center justify-between py-2">
                                        <div className="flex flex-col">
                                            <span className="text-base font-bold text-foreground">Email Notifications</span>
                                            <span className="text-sm text-muted-foreground font-medium">Global switch for all library-to-user emails.</span>
                                        </div>
                                        <label className="relative inline-flex items-center cursor-pointer">
                                            <input type="checkbox" onChange={handleInputChange} defaultChecked className="sr-only peer" />
                                            <div className="w-11 h-6 bg-muted peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                                        </label>
                                    </div>
                                    <div className="border-t border-border pt-6">
                                        <div className="grid grid-cols-1 gap-6">
                                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                                                <div className="flex items-center gap-3">
                                                    <span className="material-symbols-outlined text-blue-600">event</span>
                                                    <span className="text-sm font-bold text-foreground">Due Date Reminders</span>
                                                </div>
                                                <div className="flex items-center gap-4">
                                                    <select onChange={handleInputChange} defaultValue="3 Days Before" className="px-3 py-1.5 border border-border rounded text-sm font-bold bg-background">
                                                        <option>1 Day Before</option>
                                                        <option>3 Days Before</option>
                                                        <option>7 Days Before</option>
                                                    </select>
                                                    <label className="relative inline-flex items-center cursor-pointer">
                                                        <input type="checkbox" onChange={handleInputChange} defaultChecked className="sr-only peer" />
                                                        <div className="w-11 h-6 bg-muted peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                                                    </label>
                                                </div>
                                            </div>
                                            <div className="flex items-center justify-between">
                                                <div className="flex items-center gap-3">
                                                    <span className="material-symbols-outlined text-blue-600">bookmark_added</span>
                                                    <span className="text-sm font-bold text-foreground">Reservation Ready</span>
                                                </div>
                                                <label className="relative inline-flex items-center cursor-pointer">
                                                    <input type="checkbox" onChange={handleInputChange} defaultChecked className="sr-only peer" />
                                                    <div className="w-11 h-6 bg-muted peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                                                </label>
                                            </div>
                                            <div className="flex items-center justify-between">
                                                <div className="flex items-center gap-3">
                                                    <span className="material-symbols-outlined text-destructive">priority_high</span>
                                                    <span className="text-sm font-bold text-foreground">Overdue Reminders</span>
                                                </div>
                                                <label className="relative inline-flex items-center cursor-pointer">
                                                    <input type="checkbox" onChange={handleInputChange} defaultChecked className="sr-only peer" />
                                                    <div className="w-11 h-6 bg-muted peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                                                </label>
                                            </div>
                                            <div className="flex items-center justify-between">
                                                <div className="flex items-center gap-3">
                                                    <span className="material-symbols-outlined text-blue-600">campaign</span>
                                                    <span className="text-sm font-bold text-foreground">System Announcements</span>
                                                </div>
                                                <label className="relative inline-flex items-center cursor-pointer">
                                                    <input type="checkbox" onChange={handleInputChange} className="sr-only peer" />
                                                    <div className="w-11 h-6 bg-muted peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                                                </label>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </section>
                    )}

                    {/* System Section */}
                    {activeSection === 'system' && (
                        <section className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-300">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                                <div className="bg-muted/30 border border-border rounded-xl p-6 flex items-center gap-4">
                                    <div className="w-12 h-12 rounded-full bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center text-blue-600 dark:text-blue-400">
                                        <span className="material-symbols-outlined">verified</span>
                                    </div>
                                    <div>
                                        <h4 className="text-xs text-muted-foreground uppercase tracking-wider font-bold">System Version</h4>
                                        <p className="text-2xl font-bold text-primary">v2.4.0</p>
                                    </div>
                                </div>
                                <div className="bg-muted/30 border border-border rounded-xl p-6 flex items-center gap-4">
                                    <div className="w-12 h-12 rounded-full bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center text-emerald-600 dark:text-emerald-400">
                                        <span className="material-symbols-outlined">health_and_safety</span>
                                    </div>
                                    <div>
                                        <h4 className="text-xs text-muted-foreground uppercase tracking-wider font-bold">Database Status</h4>
                                        <p className="text-2xl font-bold text-emerald-600 dark:text-emerald-400">Healthy</p>
                                    </div>
                                </div>
                            </div>
                            <div className="bg-card border border-border rounded-xl p-8 shadow-sm">
                                <h3 className="text-2xl font-bold text-primary mb-6">Maintenance & Reliability</h3>
                                <div className="space-y-6">
                                    <div className="flex items-center justify-between">
                                        <div className="flex flex-col">
                                            <span className="text-sm font-bold text-foreground">Maintenance Mode</span>
                                            <span className="text-xs text-muted-foreground font-medium">Disable public access for scheduled updates.</span>
                                        </div>
                                        <label className="relative inline-flex items-center cursor-pointer">
                                            <input type="checkbox" onChange={handleInputChange} className="sr-only peer" />
                                            <div className="w-11 h-6 bg-muted peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-destructive"></div>
                                        </label>
                                    </div>
                                    <div className="grid grid-cols-2 gap-6 pt-4 border-t border-border">
                                        <div className="space-y-1.5 col-span-2 md:col-span-1">
                                            <label className="text-xs text-muted-foreground uppercase tracking-wider font-bold">Backup Frequency</label>
                                            <select onChange={handleInputChange} defaultValue="Daily" className="w-full px-4 py-3 bg-background border border-border rounded-lg focus:ring-2 focus:ring-primary outline-none text-sm font-medium">
                                                <option>Every 6 Hours</option>
                                                <option>Every 12 Hours</option>
                                                <option>Daily</option>
                                                <option>Weekly</option>
                                            </select>
                                        </div>
                                        <div className="space-y-1.5 col-span-2 md:col-span-1">
                                            <label className="text-xs text-muted-foreground uppercase tracking-wider font-bold">Audit Log Retention</label>
                                            <select onChange={handleInputChange} defaultValue="90 Days" className="w-full px-4 py-3 bg-background border border-border rounded-lg focus:ring-2 focus:ring-primary outline-none text-sm font-medium">
                                                <option>30 Days</option>
                                                <option>90 Days</option>
                                                <option>180 Days</option>
                                                <option>365 Days</option>
                                            </select>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </section>
                    )}
                </div>
            </div>

            {/* Modal Backdrop */}
            {showConfirm && (
                <div className="fixed inset-0 bg-background/80 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
                    <div className="bg-card rounded-2xl shadow-2xl border border-border max-w-md w-full overflow-hidden animate-in zoom-in-95 duration-200">
                        <div className="p-8">
                            <div className="w-12 h-12 rounded-full bg-destructive/10 text-destructive flex items-center justify-center mb-6">
                                <span className="material-symbols-outlined">warning</span>
                            </div>
                            <h3 className="text-2xl font-bold text-primary mb-2">Unsaved Changes</h3>
                            <p className="text-muted-foreground text-sm font-medium">You have modifications that haven't been saved yet. If you leave now, your changes will be lost permanently.</p>
                        </div>
                        <div className="bg-muted/30 px-8 py-6 flex flex-col sm:flex-row-reverse gap-3 border-t border-border">
                            <button onClick={cancelDiscard} className="flex-1 bg-primary text-primary-foreground py-3 rounded-lg text-sm font-bold hover:opacity-90 transition-colors">Return to Settings</button>
                            <button onClick={confirmDiscard} className="flex-1 border border-border bg-background py-3 rounded-lg text-sm font-bold hover:bg-destructive/10 hover:text-destructive hover:border-destructive/30 transition-all">Discard Changes</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
