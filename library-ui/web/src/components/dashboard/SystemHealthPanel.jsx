import React from 'react';
import { useSystemHealth } from '@/hooks/dashboard/useDashboard';
import dayjs from 'dayjs';

export default function SystemHealthPanel() {
    const { data, isLoading, error, dataUpdatedAt } = useSystemHealth();

    // The backend API gateway `/api/system/health` aggregates health of downstream services.
    // data might look like:
    // {
    //    overallStatus: "UP",
    //    services: [
    //      { name: "book-catalog-service", status: "UP" },
    //      { name: "member-service", status: "UP" },
    //      { name: "loan-service", status: "UP" },
    //      { name: "notification-service", status: "DOWN" }
    //    ]
    // }

    const getStatusInfo = (status) => {
        if (status === 'UP') {
            return { color: 'green', text: 'Healthy', barWidth: 'w-full' };
        } else if (status === 'DEGRADED') {
            return { color: 'amber', text: 'Degraded', barWidth: 'w-3/4' };
        } else if (status === 'DOWN') {
            return { color: 'destructive', text: 'Down', barWidth: 'w-1/4' };
        }
        return { color: 'muted-foreground', text: 'Unknown', barWidth: 'w-0' };
    };

    const servicesList = Array.isArray(data) ? data : (data?.services || []);

    return (
        <div className="bg-card border border-border rounded-xl p-6 shadow-sm h-full flex flex-col">
            <h4 className="text-[20px] font-bold text-primary mb-6">System Health</h4>
            <div className="space-y-6 flex-1">
                {isLoading && !data ? (
                    <div className="text-muted-foreground">Checking system health...</div>
                ) : error ? (
                    <div className="text-destructive">System health check failed</div>
                ) : servicesList.length > 0 ? (
                    servicesList.map((service, idx) => {
                        const info = getStatusInfo(service.status);
                        const displayName = service.name || service.serviceName;
                        return (
                            <div key={idx}>
                                <div className="flex justify-between items-center mb-2">
                                    <span className="text-sm font-bold flex items-center gap-2">
                                        <span className={`w-2.5 h-2.5 rounded-full bg-${info.color}-${info.color === 'destructive' ? '' : '500'} ${service.status === 'UP' ? 'animate-pulse' : ''}`}></span>
                                        {displayName}
                                    </span>
                                    <span className={`text-xs font-bold text-${info.color}-${info.color === 'destructive' ? '' : '600'} uppercase tracking-wider`}>
                                        {info.text}
                                    </span>
                                </div>
                                <div className="w-full h-2 bg-muted rounded-full overflow-hidden">
                                    <div className={`h-full bg-${info.color}-${info.color === 'destructive' ? '' : '500'} ${info.barWidth}`}></div>
                                </div>
                            </div>
                        );
                    })
                ) : (
                    <div>
                        {/* Fallback if format is different */}
                        <div className="flex justify-between items-center mb-2">
                            <span className="text-sm font-bold flex items-center gap-2">
                                <span className={`w-2.5 h-2.5 rounded-full ${data?.status === 'UP' ? 'bg-green-500 animate-pulse' : 'bg-red-500'}`}></span>
                                API Gateway
                            </span>
                            <span className={`text-xs font-bold uppercase tracking-wider ${data?.status === 'UP' ? 'text-green-600' : 'text-red-600'}`}>
                                {data?.status === 'UP' ? 'Healthy' : 'Down'}
                            </span>
                        </div>
                    </div>
                )}
            </div>
            <div className="mt-8 text-center pt-4 border-t border-border border-dashed">
                <p className="text-xs text-muted-foreground italic">
                    Last system heartbeat: {dataUpdatedAt ? dayjs(dataUpdatedAt).format('HH:mm:ss') : 'N/A'}
                </p>
            </div>
        </div>
    );
}
