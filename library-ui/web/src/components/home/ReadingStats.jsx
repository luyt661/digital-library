import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { useAuth } from '@/auth/AuthContext';
import { getMemberReadingStats, getAdditionalReadingStats } from '@/api/homeApi';

export default function ReadingStats() {
    const { isAuthenticated, role } = useAuth();
    const isMember = isAuthenticated && role === 'MEMBER';

    const { data: loanStats, isLoading: isLoadingLoan } = useQuery({
        queryKey: ['home', 'loan-reading-stats'],
        queryFn: async () => {
            const res = await getMemberReadingStats();
            return res.data;
        },
        enabled: isMember,
    });

    const { data: additionalStats, isLoading: isLoadingAdditional } = useQuery({
        queryKey: ['home', 'additional-reading-stats'],
        queryFn: async () => {
            const res = await getAdditionalReadingStats();
            return res.data;
        },
        enabled: isMember,
    });

    const isLoading = isLoadingLoan || isLoadingAdditional;

    const booksBorrowed = loanStats?.booksBorrowed || 0;
    const currentlyReading = loanStats?.currentlyReading || 0;
    const dayStreak = additionalStats?.dayStreak || 0;
    const savedQuotes = additionalStats?.savedQuotes || 0;

    return (
        <section className="grid grid-cols-2 md:grid-cols-4 gap-6">
            <div className="glass-card p-6 rounded-[2rem] flex flex-col items-center text-center space-y-2 hover:-translate-y-1 transition-transform cursor-default">
                <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mb-2">
                    <span className="material-symbols-outlined text-primary">auto_stories</span>
                </div>
                {isLoading ? (
                    <div className="h-[48px] w-16 bg-muted animate-pulse rounded-md" />
                ) : (
                    <span className="text-4xl md:text-5xl font-bold leading-tight text-primary font-serif">{booksBorrowed}</span>
                )}
                <span className="text-sm font-medium text-muted-foreground">Books Borrowed</span>
            </div>
            
            <div className="glass-card p-6 rounded-[2rem] flex flex-col items-center text-center space-y-2 hover:-translate-y-1 transition-transform cursor-default">
                <div className="w-12 h-12 bg-secondary/20 rounded-full flex items-center justify-center mb-2">
                    <span className="material-symbols-outlined text-secondary-foreground">menu_book</span>
                </div>
                {isLoading ? (
                    <div className="h-[48px] w-16 bg-muted animate-pulse rounded-md" />
                ) : (
                    <span className="text-4xl md:text-5xl font-bold leading-tight text-secondary-foreground font-serif">{currentlyReading}</span>
                )}
                <span className="text-sm font-medium text-muted-foreground">Currently Reading</span>
            </div>
            
            <div className="glass-card p-6 rounded-[2rem] flex flex-col items-center text-center space-y-2 hover:-translate-y-1 transition-transform cursor-default">
                <div className="w-12 h-12 bg-destructive/10 rounded-full flex items-center justify-center mb-2">
                    <span className="material-symbols-outlined text-destructive">local_fire_department</span>
                </div>
                {isLoading ? (
                    <div className="h-[48px] w-16 bg-muted animate-pulse rounded-md" />
                ) : (
                    <span className="text-4xl md:text-5xl font-bold leading-tight text-destructive font-serif">{dayStreak}</span>
                )}
                <span className="text-sm font-medium text-muted-foreground">Day Streak</span>
            </div>
            
            <div className="glass-card p-6 rounded-[2rem] flex flex-col items-center text-center space-y-2 hover:-translate-y-1 transition-transform cursor-default">
                <div className="w-12 h-12 bg-muted rounded-full flex items-center justify-center mb-2">
                    <span className="material-symbols-outlined text-foreground">bookmark</span>
                </div>
                {isLoading ? (
                    <div className="h-[48px] w-16 bg-muted animate-pulse rounded-md" />
                ) : (
                    <span className="text-4xl md:text-5xl font-bold leading-tight text-foreground font-serif">{savedQuotes}</span>
                )}
                <span className="text-sm font-medium text-muted-foreground">Saved Quotes</span>
            </div>
        </section>
    );
}
