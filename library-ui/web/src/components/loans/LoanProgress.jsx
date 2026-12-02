import React from 'react';

export default function LoanProgress({ borrowedDate, dueDate, daysRemaining, status }) {
    const isOverdue = status === 'Overdue' || daysRemaining < 0;
    
    // Parse dates to calculate total duration
    const start = new Date(borrowedDate).getTime();
    const end = new Date(dueDate).getTime();
    
    // Fallback total days if parse fails (e.g., 14 days default)
    let totalDays = 14;
    if (!isNaN(start) && !isNaN(end)) {
        totalDays = Math.max(1, Math.round((end - start) / (1000 * 60 * 60 * 24)));
    }
    
    let elapsedDays;
    let progressPercent = 0;
    let statusText = '';
    
    if (isOverdue) {
        const overdue = Math.abs(daysRemaining);
        elapsedDays = totalDays + overdue;
        progressPercent = 100;
        statusText = `${overdue} days overdue`;
    } else {
        elapsedDays = Math.max(0, totalDays - daysRemaining);
        progressPercent = Math.min(100, Math.max(0, (elapsedDays / totalDays) * 100));
        statusText = `${elapsedDays} / ${totalDays} days`;
    }

    return (
        <div className="mt-4">
            <div className="flex justify-between items-center text-xs font-semibold text-muted-foreground mb-1">
                <span>Borrowed</span>
                <span>Due</span>
            </div>
            
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-2">
                <span className="text-sm font-bold text-foreground whitespace-nowrap">{borrowedDate}</span>
                
                <div className="flex-1 w-full sm:w-auto relative flex items-center h-4 my-2 sm:my-0 group">
                    <div className="absolute left-0 right-0 h-1.5 bg-muted rounded-full overflow-hidden">
                        <div 
                            className={`h-full transition-all duration-500 rounded-full ${isOverdue ? 'bg-red-500' : 'bg-primary'}`} 
                            style={{ width: `${progressPercent}%` }}
                        ></div>
                    </div>
                    {/* Progress Dot */}
                    <div 
                        className={`absolute w-3 h-3 rounded-full border-2 border-white shadow-sm transition-all duration-500 ${isOverdue ? 'bg-red-600' : 'bg-primary'}`}
                        style={{ left: `calc(${progressPercent}% - 6px)` }}
                    ></div>
                    
                    {/* Hover Tooltip */}
                    <div className="absolute -top-8 left-1/2 -translate-x-1/2 bg-popover text-popover-foreground text-xs font-bold px-2 py-1 rounded shadow-md opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none z-10">
                        {statusText}
                    </div>
                </div>
                
                <span className={`text-sm font-bold whitespace-nowrap ${isOverdue ? 'text-red-600' : 'text-foreground'}`}>{dueDate}</span>
            </div>
            
            <div className="mt-1 text-center sm:text-right">
                <span className={`text-xs font-bold ${isOverdue ? 'text-red-600' : 'text-muted-foreground'}`}>
                    {statusText}
                </span>
            </div>
        </div>
    );
}
