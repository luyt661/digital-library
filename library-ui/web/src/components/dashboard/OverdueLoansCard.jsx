import React from 'react';
import KpiCard from './KpiCard';
import { useOverdueLoansCount } from '@/hooks/dashboard/useDashboard';

export default function OverdueLoansCard() {
    const { data, isLoading, error } = useOverdueLoansCount();

    return (
        <KpiCard
            icon="warning"
            label="Overdue Loans"
            value={data?.overdueCount ?? 0}
            loading={isLoading}
            error={error}
            iconBgColor="bg-destructive/10"
            iconTextColor="text-destructive"
            deltaPercent="15%"
            deltaDirection="up"
            deltaColor="text-red-600"
            deltaBgColor="bg-red-50 dark:bg-red-900/30"
            borderLeftClass="border-l-4 border-l-destructive"
        />
    );
}
