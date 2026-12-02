import React from 'react';
import { useNearingDueDateList } from '@/hooks/dashboard/useDashboard';
import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';

dayjs.extend(relativeTime);

export default function NearingDueDateList() {
    const { data, isLoading, error } = useNearingDueDateList();

    const getStatusStyle = (dueDateStr) => {
        const dueDate = dayjs(dueDateStr);
        const now = dayjs();
        const diffDays = dueDate.diff(now, 'day');

        if (diffDays < 0) {
            return {
                bg: 'bg-destructive/5',
                border: 'border-destructive/20',
                icon: 'error',
                iconColor: 'text-destructive',
                text: 'text-destructive',
                badgeBg: 'bg-destructive/10',
                badgeText: `Overdue ${Math.abs(diffDays)}d`
            };
        } else if (diffDays <= 1) {
            return {
                bg: 'bg-amber-500/5',
                border: 'border-amber-500/20',
                icon: 'warning',
                iconColor: 'text-amber-600',
                text: 'text-amber-600',
                badgeBg: 'bg-amber-500/10',
                badgeText: `Due in ${diffDays}d`
            };
        } else {
            return {
                bg: 'bg-muted/30',
                border: 'border-border',
                icon: 'schedule',
                iconColor: 'text-muted-foreground',
                text: 'text-foreground',
                badgeBg: 'bg-background',
                badgeText: `Due in ${diffDays}d`
            };
        }
    };

    return (
        <div className="bg-card border border-border rounded-xl p-6 shadow-sm h-full flex flex-col">
            <h4 className="text-[20px] font-bold text-primary mb-6">Nearing Due Date</h4>
            <div className="space-y-4 flex-1 overflow-y-auto">
                {isLoading ? (
                    <div className="text-muted-foreground">Loading...</div>
                ) : error ? (
                    <div className="text-destructive">Error loading data</div>
                ) : !data || data.length === 0 ? (
                    <div className="text-muted-foreground">No books nearing due date</div>
                ) : (
                    data.map((item, index) => {
                        const style = getStatusStyle(item.dueDate);
                        return (
                            <div key={index} className={`flex items-center justify-between p-4 ${style.bg} border ${style.border} rounded-lg`}>
                                <div className="flex items-center gap-4">
                                    <span className={`material-symbols-outlined ${style.iconColor}`}>{style.icon}</span>
                                    <div>
                                        <p className={`font-bold text-sm ${style.text}`}>{item.memberName || `Member #${item.memberId}`}</p>
                                        <p className={`text-xs ${style.iconColor}/80 mt-0.5 line-clamp-1`} title={item.bookTitle}>{item.bookTitle || 'Book Title'}</p>
                                    </div>
                                </div>
                                <span className={`text-xs font-bold ${style.badgeBg} ${style.iconColor} px-2.5 py-1 rounded-full uppercase tracking-wider whitespace-nowrap`}>
                                    {style.badgeText}
                                </span>
                            </div>
                        );
                    })
                )}
            </div>
        </div>
    );
}
