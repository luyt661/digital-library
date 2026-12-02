import React from 'react';
import KpiCard from './KpiCard';
import { usePendingRequestsCount } from '@/hooks/dashboard/useDashboard';

export default function PendingRequestsCard() {
    const { data, isLoading, error } = usePendingRequestsCount();

    return (
        <KpiCard
            icon="pending_actions"
            label="Pending Requests"
            value={data?.pendingItemsCount ?? 0}
            loading={isLoading}
            error={error}
            iconBgColor="bg-orange-100 dark:bg-orange-900/30"
            iconTextColor="text-blue-700 dark:text-blue-500"
            deltaPercent="8%"
            deltaDirection="up"
            deltaColor="text-green-600"
            deltaBgColor="bg-green-50 dark:bg-green-900/30"
        />
    );
}
