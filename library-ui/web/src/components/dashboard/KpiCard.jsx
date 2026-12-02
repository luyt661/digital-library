import React from 'react';

export default function KpiCard({ icon, label, value, deltaPercent, deltaDirection, loading, error, iconBgColor, iconTextColor, deltaColor, deltaBgColor, deltaIcon, borderLeftClass }) {
    if (error) {
        return (
            <div className={`bg-card border border-border p-5 rounded-xl hover:shadow-md transition-all ${borderLeftClass || ''}`}>
                <div className="flex justify-between items-start mb-4">
                    <div className={`p-2 rounded-lg ${iconBgColor || 'bg-primary/10'}`}>
                        <span className={`material-symbols-outlined ${iconTextColor || 'text-primary'}`}>{icon}</span>
                    </div>
                </div>
                <p className="text-muted-foreground text-xs font-medium uppercase tracking-wider">{label}</p>
                <div className="text-sm font-bold text-destructive mt-1">Error loading data</div>
            </div>
        );
    }

    if (loading) {
        return (
            <div className={`bg-card border border-border p-5 rounded-xl hover:shadow-md transition-all ${borderLeftClass || ''}`}>
                <div className="flex justify-between items-start mb-4">
                    <div className="w-10 h-10 bg-muted animate-pulse rounded-lg"></div>
                    <div className="w-12 h-5 bg-muted animate-pulse rounded-full"></div>
                </div>
                <div className="w-24 h-4 bg-muted animate-pulse rounded mb-2"></div>
                <div className="w-16 h-8 bg-muted animate-pulse rounded"></div>
            </div>
        );
    }

    return (
        <div className={`bg-card border border-border p-5 rounded-xl hover:shadow-md transition-all ${borderLeftClass || ''}`}>
            <div className="flex justify-between items-start mb-4">
                <div className={`p-2 rounded-lg ${iconBgColor || 'bg-primary/10'}`}>
                    <span className={`material-symbols-outlined ${iconTextColor || 'text-primary'}`}>{icon}</span>
                </div>
                {deltaPercent !== undefined && (
                    <span className={`text-xs font-bold flex items-center px-2 py-0.5 rounded-full ${deltaColor || 'text-green-600'} ${deltaBgColor || 'bg-green-50 dark:bg-green-900/30'}`}>
                        {deltaIcon && <span className="material-symbols-outlined text-[16px] mr-0.5">{deltaIcon}</span>}
                        {deltaDirection === 'up' ? '+' : ''}{deltaPercent}
                    </span>
                )}
            </div>
            <p className="text-muted-foreground text-xs font-medium uppercase tracking-wider">{label}</p>
            <h3 className="text-2xl font-bold text-foreground mt-1">
                {typeof value === 'number' ? new Intl.NumberFormat('vi-VN').format(value) : value}
            </h3>
        </div>
    );
}
