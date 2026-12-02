import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { getMemberActiveLoans } from '@/api/myLibraryApi';
import { useAuth } from '@/auth/AuthContext';
import { useNavigate } from 'react-router-dom';

export default function DueReminders() {
    const { user } = useAuth();
    const navigate = useNavigate();

    const { data: activeLoansPage, isLoading } = useQuery({
        queryKey: ['activeLoans-due-reminders', user?.id],
        queryFn: () => getMemberActiveLoans({ page: 0, size: 20 }),
        enabled: !!user
    });

    const loans = activeLoansPage?.content || [];
    
    // Flatten books from all relevant loans (API only returns active/overdue loans)
    const reminderItems = loans.flatMap(loan => 
        (loan.books || []).map(book => ({
            loanId: loan.id,
            dueDate: loan.dueDate,
            status: loan.status,
            title: book.title,
            author: book.author,
            coverImage: book.coverImage || book.bookCover,
            canRenew: loan.canRenew
        }))
    );

    // Sort: Overdue first, then closest due date
    reminderItems.sort((a, b) => {
        const isAOverdue = a.status.toUpperCase() === 'OVERDUE';
        const isBOverdue = b.status.toUpperCase() === 'OVERDUE';
        if (isAOverdue && !isBOverdue) return -1;
        if (!isAOverdue && isBOverdue) return 1;
        return new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime();
    });

    // Take top 3 for reminders
    const displayItems = reminderItems.slice(0, 3);

    const getDueText = (dueDateStr) => {
        if (!dueDateStr) return { text: 'Unknown due date', isOverdue: false };
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const dueDate = new Date(dueDateStr);
        dueDate.setHours(0,0,0,0);
        const diffTime = dueDate.getTime() - today.getTime();
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        
        if (diffDays < 0) {
            return { text: `Overdue by ${Math.abs(diffDays)} day${Math.abs(diffDays) !== 1 ? 's' : ''}`, isOverdue: true };
        } else if (diffDays === 0) {
            return { text: 'Due today', isOverdue: false };
        } else {
            return { text: `Due in ${diffDays} day${diffDays !== 1 ? 's' : ''}`, isOverdue: false };
        }
    };

    if (!user) return null; // Or show promotional block

    return (
        <aside className="space-y-8">
            <div className="bg-muted/50 rounded-[2rem] p-6 md:p-8 space-y-6 border border-border">
                <div className="flex justify-between items-center">
                    <h3 className="text-xl md:text-2xl font-bold text-foreground font-serif">Due Reminders</h3>
                    <span className="material-symbols-outlined text-secondary-foreground">event_repeat</span>
                </div>
                
                {isLoading && (
                    <div className="text-sm text-muted-foreground animate-pulse">Loading reminders...</div>
                )}
                
                {!isLoading && displayItems.length === 0 && (
                    <div className="text-sm text-muted-foreground text-center py-4 bg-background rounded-xl border border-border border-dashed">
                        No active loans or due reminders at this time.
                    </div>
                )}

                {displayItems.map((item, idx) => {
                    const dueInfo = getDueText(item.dueDate);
                    const isOverdue = dueInfo.isOverdue || item.status.toUpperCase() === 'OVERDUE';
                    
                    if (isOverdue) {
                        return (
                            <div key={idx} className="p-4 rounded-xl border border-destructive/20 bg-destructive/5 space-y-4 shadow-sm">
                                <div className="flex gap-4">
                                    <div className="w-16 h-24 shrink-0 rounded border border-border overflow-hidden bg-muted">
                                        <img 
                                            className="w-full h-full object-cover" 
                                            alt={item.title} 
                                            src={item.coverImage || 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?auto=format&fit=crop&q=80&w=800'} 
                                            onError={(e) => { e.target.src = 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?auto=format&fit=crop&q=80&w=800'; }}
                                        />
                                    </div>
                                    <div className="space-y-1">
                                        <h4 className="text-sm font-bold text-destructive line-clamp-2">{item.title}</h4>
                                        <p className="text-xs text-muted-foreground line-clamp-1">{item.author || 'Unknown'}</p>
                                        <p className="text-xs font-bold text-destructive">{dueInfo.text}</p>
                                    </div>
                                </div>
                                <button onClick={() => navigate('/my-library')} className="w-full py-2 bg-destructive text-destructive-foreground rounded-full text-xs font-bold hover:bg-destructive/90 transition-colors shadow-sm">
                                    Return Now
                                </button>
                            </div>
                        );
                    } else {
                        return (
                            <div key={idx} className="p-4 rounded-xl border border-border bg-background space-y-4 shadow-sm">
                                <div className="flex gap-4">
                                    <div className="w-16 h-24 shrink-0 rounded border border-border overflow-hidden bg-muted">
                                        <img 
                                            className="w-full h-full object-cover" 
                                            alt={item.title} 
                                            src={item.coverImage || 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?auto=format&fit=crop&q=80&w=800'} 
                                            onError={(e) => { e.target.src = 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?auto=format&fit=crop&q=80&w=800'; }}
                                        />
                                    </div>
                                    <div className="space-y-1">
                                        <h4 className="text-sm font-bold text-foreground line-clamp-2">{item.title}</h4>
                                        <p className="text-xs text-muted-foreground line-clamp-1">{item.author || 'Unknown'}</p>
                                        <p className="text-xs text-secondary-foreground font-bold">{dueInfo.text}</p>
                                    </div>
                                </div>
                                <div className="flex gap-2">
                                    {item.canRenew && (
                                        <button onClick={() => navigate('/my-library')} className="flex-1 py-2 bg-primary/10 text-primary hover:bg-primary hover:text-primary-foreground transition-colors rounded-full text-xs font-bold">
                                            Renew
                                        </button>
                                    )}
                                    <button onClick={() => navigate('/my-library')} className="flex-1 py-2 border border-border rounded-full hover:bg-muted transition-colors text-muted-foreground text-xs font-bold">
                                        Manage
                                    </button>
                                </div>
                            </div>
                        );
                    }
                })}
                
                <button onClick={() => navigate('/my-library')} className="w-full text-center text-sm text-secondary-foreground font-bold hover:underline mt-4">
                    View All Active Loans
                </button>
            </div>
            
            {/* Reading Tip */}
            <div className="glass-card p-8 rounded-[2rem] text-center space-y-4 shadow-sm relative overflow-hidden border border-border">
                <div className="absolute top-0 right-0 p-4 opacity-10 pointer-events-none">
                    <span className="material-symbols-outlined text-[80px] text-foreground">format_quote</span>
                </div>
                <p className="text-sm md:text-base italic text-foreground font-light relative z-10">
                    "The more that you read, the more things you will know. The more that you learn, the more places you'll go."
                </p>
                <p className="text-xs font-bold text-muted-foreground relative z-10">— Dr. Seuss</p>
            </div>
        </aside>
    );
}
