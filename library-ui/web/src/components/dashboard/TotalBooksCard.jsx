import React from 'react';
import KpiCard from './KpiCard';
import { useTotalBooks } from '@/hooks/dashboard/useDashboard';

export default function TotalBooksCard() {
    const { data, isLoading, error } = useTotalBooks();

    return (
        <KpiCard
            icon="auto_stories"
            label="Total Books"
            value={data?.totalBooks ?? 0}
            loading={isLoading}
            error={error}
            iconBgColor="bg-primary/10"
            iconTextColor="text-primary"
            deltaPercent="2.4%"
            deltaDirection="up"
            deltaColor="text-green-600"
            deltaBgColor="bg-green-50 dark:bg-green-900/30"
        />
    );
}
