import React, { useState } from 'react';
import { useBorrowingTrends } from '@/hooks/dashboard/useDashboard';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

export default function BorrowingStatisticsChart() {
    const [range, setRange] = useState('30d');
    const { data, isLoading, error } = useBorrowingTrends(range);

    // Transform backend data to recharts format
    // backend format: [[ "2023-10-24", 12 ], [ "2023-10-25", 15 ]]
    const chartData = data?.map(item => ({
        date: item[0],
        borrows: item[1]
    })) || [];

    return (
        <div className="lg:col-span-2 bg-card border border-border rounded-xl p-6 flex flex-col shadow-sm h-full">
            <div className="flex justify-between items-center mb-8">
                <h4 className="text-[20px] font-bold text-primary">Borrowing Statistics</h4>
                <div className="flex gap-2 text-xs bg-muted/50 p-1 rounded-full">
                    {['7d', '30d', '90d'].map(r => (
                        <button
                            key={r}
                            onClick={() => setRange(r)}
                            className={`px-3 py-1 rounded-full font-semibold transition-colors ${
                                range === r ? 'bg-background shadow-sm text-foreground' : 'text-muted-foreground hover:bg-background/50'
                            }`}
                        >
                            {r}
                        </button>
                    ))}
                </div>
            </div>
            <div className="flex-1 min-h-[300px] w-full">
                {isLoading ? (
                    <div className="w-full h-full flex items-center justify-center">
                        <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
                    </div>
                ) : error ? (
                    <div className="w-full h-full flex items-center justify-center text-destructive">
                        Error loading chart data
                    </div>
                ) : chartData.length === 0 ? (
                    <div className="w-full h-full flex items-center justify-center text-muted-foreground">
                        No data available for this range
                    </div>
                ) : (
                    <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                            <XAxis 
                                dataKey="date" 
                                tickLine={false} 
                                axisLine={false} 
                                tick={{ fontSize: 12, fill: '#64748b' }} 
                                tickFormatter={(val) => {
                                    // short date formatting
                                    const date = new Date(val);
                                    return `${date.getDate()}/${date.getMonth() + 1}`;
                                }}
                            />
                            <YAxis 
                                tickLine={false} 
                                axisLine={false} 
                                tick={{ fontSize: 12, fill: '#64748b' }} 
                            />
                            <Tooltip 
                                cursor={{ fill: '#f1f5f9' }}
                                contentStyle={{ borderRadius: '8px', border: '1px solid #e2e8f0', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                            />
                            <Bar dataKey="borrows" fill="#0f172a" radius={[4, 4, 0, 0]} />
                        </BarChart>
                    </ResponsiveContainer>
                )}
            </div>
        </div>
    );
}
