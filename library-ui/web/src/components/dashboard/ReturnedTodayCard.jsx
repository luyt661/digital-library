import React from 'react';
import KpiCard from './KpiCard';
import { useReturnedToday } from '@/hooks/dashboard/useDashboard';

export default function ReturnedTodayCard() {
    const { data, isLoading, error } = useReturnedToday();

    // The endpoint returns something like:
    // { count: 124, percentageChange: -2 }

    const value = data?.returnedToday ?? 0;
    const deltaPercent = data?.changeVsYesterdayPercent !== undefined ? `${Math.abs(data.changeVsYesterdayPercent)}%` : undefined;
    const deltaDirection = data?.changeVsYesterdayPercent >= 0 ? 'up' : 'down';
    const deltaColor = deltaDirection === 'up' ? 'text-green-600' : 'text-red-600';
    const deltaBgColor = deltaDirection === 'up' ? 'bg-green-50 dark:bg-green-900/30' : 'bg-red-50 dark:bg-red-900/30';

    return (
        <KpiCard
            icon="assignment_return"
            label="Returned Today"
            value={data?.returnedToday ?? 0}
            loading={isLoading}
            error={error}
            iconBgColor="bg-muted"
            iconTextColor="text-green-700 dark:text-green-500"
            deltaPercent={deltaPercent}
            deltaDirection={deltaDirection}
            deltaColor={deltaColor}
            deltaBgColor={deltaBgColor}
        />
    );
}
