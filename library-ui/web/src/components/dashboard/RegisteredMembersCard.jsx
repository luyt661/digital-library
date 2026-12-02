import React from 'react';
import KpiCard from './KpiCard';
import { useRegisteredMembers } from '@/hooks/dashboard/useDashboard';

export default function RegisteredMembersCard() {
    const { data, isLoading, error } = useRegisteredMembers();

    return (
        <KpiCard
            icon="group"
            label="Registered Members"
            value={data?.totalMembers ?? 0}
            loading={isLoading}
            error={error}
            iconBgColor="bg-blue-100 dark:bg-blue-900/30"
            iconTextColor="text-secondary-foreground"
            deltaPercent="5.1%"
            deltaDirection="up"
            deltaColor="text-green-600"
            deltaBgColor="bg-green-50 dark:bg-green-900/30"
        />
    );
}
