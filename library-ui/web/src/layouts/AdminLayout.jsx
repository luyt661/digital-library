import React, { useState, useEffect } from 'react';
import { LogOut } from 'lucide-react';
import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '@/auth/AuthContext';
import AddBookModal from '@/components/admin/AddBookModal';
import NotificationBell from '@/components/common/NotificationBell';

export default function AdminLayout() {
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [isAddBookOpen, setIsAddBookOpen] = useState(false);
    const location = useLocation();
    const navigate = useNavigate();
    const { user, logout } = useAuth();

    // Close sidebar on route change on mobile
    useEffect(() => {
        setSidebarOpen(false);
    }, [location]);

    const toggleSidebar = () => {
        setSidebarOpen(!sidebarOpen);
    };

    const handleLogout = () => {
        logout();
        navigate('/login', { replace: true });
    };

    return (
        <div className="bg-background text-foreground font-sans min-h-screen">
            {/* SideNavBar (Fixed Left) */}
            <aside 
                className={`bg-card h-screen w-64 fixed left-0 top-0 flex flex-col p-4 gap-2 z-50 transform transition-transform duration-300 ${sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'} border-r border-border`}
            >
                {/* Brand */}
                <div className="mb-8 px-2 flex justify-between items-center">
                    <div>
                        <h1 className="text-xl font-bold text-primary tracking-tight">Digital Sanctuary</h1>
                        <p className="text-sm font-medium text-muted-foreground uppercase tracking-wider mt-1">Enterprise Admin</p>
                    </div>
                    {/* Mobile Close Button */}
                    <button className="lg:hidden text-muted-foreground hover:bg-muted p-1 rounded-full" onClick={toggleSidebar}>
                        <span className="material-symbols-outlined">close</span>
                    </button>
                </div>
                
                {/* Navigation Links */}
                <nav className="flex flex-col gap-1 overflow-y-auto flex-grow">
                    <Link to="/dashboard" className={`flex items-center gap-3 px-4 py-3 rounded-full font-bold transition-all duration-200 ${location.pathname === '/dashboard' ? 'bg-primary/10 text-primary' : 'text-muted-foreground hover:bg-muted'}`}>
                        <span className="material-symbols-outlined">dashboard</span>
                        <span className="text-sm">Dashboard</span>
                    </Link>
                    
                    <Link to="/dashboard/catalog" className={`flex items-center gap-3 px-4 py-3 rounded-full font-bold transition-all duration-200 ${location.pathname.startsWith('/dashboard/catalog') ? 'bg-primary/10 text-primary' : 'text-muted-foreground hover:bg-muted'}`}>
                        <span className="material-symbols-outlined">menu_book</span>
                        <span className="text-sm">Catalog</span>
                    </Link>
                    
                    <Link to="/dashboard/borrowers" className={`flex items-center gap-3 px-4 py-3 rounded-full font-bold transition-all duration-200 ${location.pathname.startsWith('/dashboard/borrowers') ? 'bg-primary/10 text-primary' : 'text-muted-foreground hover:bg-muted'}`}>
                        <span className="material-symbols-outlined">group</span>
                        <span className="text-sm">Borrowers</span>
                    </Link>

                    <Link to="/dashboard/requests" className={`flex items-center gap-3 px-4 py-3 rounded-full font-bold transition-all duration-200 ${location.pathname.startsWith('/dashboard/requests') ? 'bg-primary/10 text-primary' : 'text-muted-foreground hover:bg-muted'}`}>
                        <span className="material-symbols-outlined">pending_actions</span>
                        <span className="text-sm">Requests</span>
                    </Link>

                    <Link to="/dashboard/analytics" className={`flex items-center gap-3 px-4 py-3 rounded-full font-bold transition-all duration-200 ${location.pathname.startsWith('/dashboard/analytics') ? 'bg-primary/10 text-primary' : 'text-muted-foreground hover:bg-muted'}`}>
                        <span className="material-symbols-outlined">analytics</span>
                        <span className="text-sm">Analytics</span>
                    </Link>
                    
                    <Link to="/dashboard/settings" className={`flex items-center gap-3 px-4 py-3 rounded-full font-bold transition-all duration-200 ${location.pathname.startsWith('/dashboard/settings') ? 'bg-primary/10 text-primary' : 'text-muted-foreground hover:bg-muted'}`}>
                        <span className="material-symbols-outlined">settings</span>
                        <span className="text-sm">Settings</span>
                    </Link>
                </nav>
                
                {/* Bottom Account Section */}
                <div className="mt-auto flex flex-col gap-2">
                    <div className="p-2 bg-muted/50 border border-border rounded-lg flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center text-sm font-bold text-primary shrink-0">
                            {user?.email ? user.email[0].toUpperCase() : '?'}
                        </div>
                        <div className="overflow-hidden flex-1">
                            <p className="text-sm font-bold truncate">{user?.email || 'Admin'}</p>
                            <p className="text-[10px] text-muted-foreground truncate">{user?.role || 'Unknown role'}</p>
                        </div>
                    </div>
                    <button
                        type="button"
                        onClick={handleLogout}
                        className="w-full h-10 px-3 flex items-center justify-center gap-2 rounded-lg border border-border text-sm font-bold text-muted-foreground hover:bg-destructive/10 hover:border-destructive/30 hover:text-destructive transition-colors"
                    >
                        <LogOut size={17} aria-hidden="true" />
                        <span>Logout</span>
                    </button>
                </div>
            </aside>

            {/* Main Wrapper (Offsets Sidebar on Large Screens) */}
            <div className="lg:ml-64 min-h-screen flex flex-col transition-all duration-300">
                {/* TopNavBar (Sticky) */}
                <header className="bg-background/80 backdrop-blur-md border-b border-border sticky top-0 z-40 h-16 flex justify-between items-center w-full px-4 lg:px-8">
                    <div className="flex items-center gap-4 flex-1">
                        {/* Mobile Toggle */}
                        <button className="lg:hidden p-2 hover:bg-muted rounded-full text-foreground" onClick={toggleSidebar}>
                            <span className="material-symbols-outlined">menu</span>
                        </button>
                        
                        {/* Search Bar */}
                        <div className="relative w-full max-w-md hidden md:block">
                            <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">search</span>
                            <input 
                                className="w-full h-10 pl-10 pr-4 bg-muted/50 border border-border rounded-full text-sm focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all" 
                                placeholder="Search books, authors, or IDs..." 
                                type="text" 
                            />
                        </div>
                    </div>
                    
                    {/* Actions Cluster */}
                    <div className="flex items-center gap-4 lg:gap-6 ml-4">
                        <div className="flex items-center gap-2">
                            <NotificationBell />
                            <button className="material-symbols-outlined text-muted-foreground hover:bg-muted p-2 rounded-full transition-colors hidden sm:block">
                                help_outline
                            </button>
                        </div>
                        
                        <div className="h-8 w-px bg-border hidden sm:block"></div>
                        
                        <button 
                            className="flex items-center gap-2 bg-primary text-primary-foreground px-4 py-2 rounded-full text-sm font-bold hover:opacity-90 transition-all active:scale-95 shadow-sm"
                            onClick={() => setIsAddBookOpen(true)}
                        >
                            <span className="material-symbols-outlined text-[18px]">add</span>
                            <span className="hidden sm:inline">Add Book</span>
                        </button>
                    </div>
                </header>

                {/* Central Main Content Area (Outlet) */}
                <main className="flex-grow p-4 lg:p-8 w-full mx-auto max-w-7xl">
                    <Outlet context={{ openAddBookModal: () => setIsAddBookOpen(true) }} />
                </main>

                {/* Footer Overlay for Small Screens */}
                {sidebarOpen && (
                    <div 
                        className="fixed inset-0 bg-black/50 z-40 lg:hidden transition-opacity duration-300"
                        onClick={() => setSidebarOpen(false)}
                    ></div>
                )}
                
                {/* Global Modals */}
                <AddBookModal isOpen={isAddBookOpen} onClose={() => setIsAddBookOpen(false)} />
            </div>
        </div>
    );
}
