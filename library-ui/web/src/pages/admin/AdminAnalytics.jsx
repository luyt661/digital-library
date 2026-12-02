import React from 'react';
import { 
    useTotalBooks, 
    useRegisteredMembers, 
    useActiveLoans, 
    useOverdueLoansCount, 
    useBookCategoriesStats 
} from '@/hooks/dashboard/useDashboard';

export default function AdminAnalytics() {
    const { data: totalBooksData } = useTotalBooks();
    const { data: registeredMembersData } = useRegisteredMembers();
    const { data: activeLoansData } = useActiveLoans();
    const { data: overdueLoansData } = useOverdueLoansCount();
    const { data: categoriesData } = useBookCategoriesStats();

    const totalBooks = totalBooksData?.count ?? 0;
    const activeMembers = registeredMembersData?.count ?? 0;
    const activeLoans = activeLoansData?.count ?? 0;
    const overdueLoans = overdueLoansData?.count ?? 0;

    const categoriesList = Array.isArray(categoriesData) ? categoriesData : [];
    const maxCategoryCount = categoriesList.reduce((max, c) => Math.max(max, c.bookCount || c.count || 0), 1);

    return (
        <div className="space-y-10 animate-in fade-in duration-500">
            {/* Page Header */}
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
                <div>
                    <h2 className="text-3xl font-bold text-primary mb-1">Analytics & Reports</h2>
                    <p className="text-base text-muted-foreground">Live library operational metrics, borrowing activity, and collection statistics.</p>
                </div>
                <div className="flex items-center gap-3">
                    <button 
                        onClick={() => window.print()}
                        className="flex items-center gap-2 bg-primary text-primary-foreground px-6 py-2.5 rounded-lg text-sm font-bold hover:opacity-90 transition-all shadow-sm"
                    >
                        <span className="material-symbols-outlined text-[18px]">download</span>
                        Export Report
                    </button>
                </div>
            </div>

            {/* KPI Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {/* Card 1: Total Books */}
                <div className="bg-card border border-border p-6 rounded-xl hover:-translate-y-1 transition-transform duration-200 hover:shadow-lg">
                    <div className="flex justify-between items-start mb-4">
                        <div className="p-2 bg-blue-100 dark:bg-blue-900/30 rounded-lg">
                            <span className="material-symbols-outlined text-blue-600">menu_book</span>
                        </div>
                        <span className="text-xs font-bold text-emerald-600 uppercase tracking-wider">Catalog</span>
                    </div>
                    <p className="text-sm font-bold text-muted-foreground mb-1">Total Catalog Books</p>
                    <h3 className="text-3xl font-bold text-primary">{totalBooks.toLocaleString()}</h3>
                </div>

                {/* Card 2: Active Members */}
                <div className="bg-card border border-border p-6 rounded-xl hover:-translate-y-1 transition-transform duration-200 hover:shadow-lg">
                    <div className="flex justify-between items-start mb-4">
                        <div className="p-2 bg-purple-100 dark:bg-purple-900/30 rounded-lg">
                            <span className="material-symbols-outlined text-purple-600">person</span>
                        </div>
                        <span className="text-xs font-bold text-emerald-600 uppercase tracking-wider">Active</span>
                    </div>
                    <p className="text-sm font-bold text-muted-foreground mb-1">Registered Members</p>
                    <h3 className="text-3xl font-bold text-primary">{activeMembers.toLocaleString()}</h3>
                </div>

                {/* Card 3: Active Loans */}
                <div className="bg-card border border-border p-6 rounded-xl hover:-translate-y-1 transition-transform duration-200 hover:shadow-lg">
                    <div className="flex justify-between items-start mb-4">
                        <div className="p-2 bg-emerald-100 dark:bg-emerald-900/30 rounded-lg">
                            <span className="material-symbols-outlined text-emerald-600">bookmark</span>
                        </div>
                        <span className="text-xs font-bold text-emerald-600 uppercase tracking-wider">Circulating</span>
                    </div>
                    <p className="text-sm font-bold text-muted-foreground mb-1">Currently Borrowed</p>
                    <h3 className="text-3xl font-bold text-primary">{activeLoans.toLocaleString()}</h3>
                </div>

                {/* Card 4: Overdue Loans */}
                <div className="bg-card border border-border p-6 rounded-xl hover:-translate-y-1 transition-transform duration-200 hover:shadow-lg border-l-4 border-l-destructive">
                    <div className="flex justify-between items-start mb-4">
                        <div className="p-2 bg-destructive/10 rounded-lg">
                            <span className="material-symbols-outlined text-destructive">history</span>
                        </div>
                        <span className="text-xs font-bold text-destructive uppercase tracking-wider">Action needed</span>
                    </div>
                    <p className="text-sm font-bold text-muted-foreground mb-1">Overdue Loans</p>
                    <h3 className="text-3xl font-bold text-destructive">{overdueLoans.toLocaleString()}</h3>
                </div>
            </div>

            {/* Charts Grid */}
            <div className="grid grid-cols-12 gap-6">
                {/* 1. Category Distribution (Half-width) */}
                <div className="col-span-12 lg:col-span-6 bg-card border border-border p-8 rounded-xl shadow-sm">
                    <h4 className="text-2xl font-bold text-primary mb-2">Category Distribution</h4>
                    <p className="text-sm text-muted-foreground mb-6">Current inventory breakdown across active categories</p>
                    
                    {categoriesList.length === 0 ? (
                        <div className="py-12 text-center text-muted-foreground text-sm">No category data available</div>
                    ) : (
                        <div className="space-y-4">
                            {categoriesList.slice(0, 6).map((cat, i) => {
                                const count = cat.bookCount || cat.count || 0;
                                const percent = Math.round((count / maxCategoryCount) * 100);
                                return (
                                    <div key={i} className="space-y-1.5">
                                        <div className="flex justify-between text-sm font-bold">
                                            <span>{cat.categoryName || cat.name || `Category ${i+1}`}</span>
                                            <span className="text-muted-foreground font-mono">{count} books</span>
                                        </div>
                                        <div className="w-full bg-muted h-2.5 rounded-full overflow-hidden">
                                            <div 
                                                className="bg-primary h-full rounded-full transition-all duration-700" 
                                                style={{ width: `${percent}%` }}
                                            ></div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>

                {/* 2. Collection Overview (Half-width) */}
                <div className="col-span-12 lg:col-span-6 bg-card border border-border p-8 rounded-xl shadow-sm flex flex-col justify-between">
                    <div>
                        <h4 className="text-2xl font-bold text-primary mb-2">Collection Status</h4>
                        <p className="text-sm text-muted-foreground mb-6">Real-time status of all catalog titles in circulation</p>
                    </div>

                    <div className="grid grid-cols-2 gap-4 my-auto">
                        <div className="bg-muted/40 p-5 rounded-xl border border-border/60">
                            <div className="flex items-center gap-2 mb-2">
                                <div className="w-3 h-3 rounded-full bg-primary"></div>
                                <span className="text-xs font-bold text-muted-foreground uppercase">In Library</span>
                            </div>
                            <span className="text-2xl font-bold text-foreground">
                                {Math.max(0, totalBooks - activeLoans).toLocaleString()}
                            </span>
                            <span className="text-xs text-muted-foreground block mt-1">Available for checkout</span>
                        </div>

                        <div className="bg-muted/40 p-5 rounded-xl border border-border/60">
                            <div className="flex items-center gap-2 mb-2">
                                <div className="w-3 h-3 rounded-full bg-blue-600"></div>
                                <span className="text-xs font-bold text-muted-foreground uppercase">On Loan</span>
                            </div>
                            <span className="text-2xl font-bold text-primary">{activeLoans.toLocaleString()}</span>
                            <span className="text-xs text-muted-foreground block mt-1">With active members</span>
                        </div>
                    </div>

                    <div className="pt-6 border-t border-border flex justify-between items-center text-sm">
                        <span className="text-muted-foreground font-medium">Overdue Percentage</span>
                        <span className="font-bold text-destructive">
                            {activeLoans > 0 ? ((overdueLoans / activeLoans) * 100).toFixed(1) : '0.0'}%
                        </span>
                    </div>
                </div>
            </div>
        </div>
    );
}
