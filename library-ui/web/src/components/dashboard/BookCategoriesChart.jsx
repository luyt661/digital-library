import React from 'react';
import { useBookCategoriesStats } from '@/hooks/dashboard/useDashboard';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';

const COLORS = ['#0f172a', '#3b82f6', '#8b5cf6', '#64748b', '#cbd5e1'];

export default function BookCategoriesChart() {
    const { data, isLoading, error } = useBookCategoriesStats();

    // The endpoint returns a list of categories with their book count.
    // e.g. [{ categoryName: "Computer Science", bookCount: 15 }, ...]
    // We want to show top 3 and group the rest into "Others"
    let chartData = [];
    if (data && data.length > 0) {
        // Sort descending by count
        const sortedData = [...data].sort((a, b) => b.bookCount - a.bookCount);
        
        if (sortedData.length <= 4) {
            chartData = sortedData.map((item, index) => ({
                name: item.categoryName,
                value: item.bookCount,
                color: COLORS[index % COLORS.length]
            }));
        } else {
            const top3 = sortedData.slice(0, 3).map((item, index) => ({
                name: item.categoryName,
                value: item.bookCount,
                color: COLORS[index]
            }));
            const othersCount = sortedData.slice(3).reduce((sum, item) => sum + item.bookCount, 0);
            top3.push({
                name: 'Others',
                value: othersCount,
                color: COLORS[3]
            });
            chartData = top3;
        }
    }

    const totalBooks = chartData.reduce((sum, item) => sum + item.value, 0);

    return (
        <div className="bg-card border border-border rounded-xl p-6 flex flex-col shadow-sm h-full">
            <h4 className="text-[20px] font-bold text-primary mb-8">Book Categories</h4>
            <div className="flex-1 flex flex-col items-center justify-center">
                {isLoading ? (
                    <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
                ) : error ? (
                    <div className="text-destructive text-sm">Error loading categories</div>
                ) : chartData.length === 0 ? (
                    <div className="text-muted-foreground text-sm">No category data</div>
                ) : (
                    <>
                        <div className="w-48 h-48 relative">
                            <ResponsiveContainer width="100%" height="100%">
                                <PieChart>
                                    <Pie
                                        data={chartData}
                                        cx="50%"
                                        cy="50%"
                                        innerRadius={65}
                                        outerRadius={80}
                                        paddingAngle={5}
                                        dataKey="value"
                                        stroke="none"
                                    >
                                        {chartData.map((entry, index) => (
                                            <Cell key={`cell-${index}`} fill={entry.color} />
                                        ))}
                                    </Pie>
                                    <Tooltip 
                                        formatter={(value) => [`${value} books`, '']}
                                        contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                                    />
                                </PieChart>
                            </ResponsiveContainer>
                            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                                <span className="block font-bold text-3xl">
                                    {new Intl.NumberFormat('en-US', { notation: "compact", compactDisplay: "short" }).format(totalBooks)}
                                </span>
                                <span className="text-xs text-muted-foreground uppercase tracking-wider">Volumes</span>
                            </div>
                        </div>
                        <div className="mt-8 w-full grid grid-cols-2 gap-y-3 gap-x-4">
                            {chartData.map((item, idx) => (
                                <div key={idx} className="flex items-center gap-2">
                                    <span className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }}></span>
                                    <span className="text-sm text-muted-foreground truncate" title={item.name}>{item.name}</span>
                                </div>
                            ))}
                        </div>
                    </>
                )}
            </div>
        </div>
    );
}
