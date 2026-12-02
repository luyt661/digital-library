import React from 'react';
import KpiCard from './KpiCard';
import { useActiveLoans } from '@/hooks/dashboard/useDashboard';

export default function ActiveLoansCard() {
    const { data, isLoading, error } = useActiveLoans();

    return (
        <KpiCard
            icon="output"
            label="Currently Borrowed"
            value={data?.activeLoans ?? 0}
            loading={isLoading}
            error={error}
            iconBgColor="bg-accent"
            iconTextColor="text-accent-foreground"
            deltaPercent="12%"
            deltaDirection="up"
            deltaColor="text-green-600"
            deltaBgColor="bg-green-50 dark:bg-green-900/30"
        />
    );
}
