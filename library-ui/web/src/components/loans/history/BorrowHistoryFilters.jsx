import React from 'react';

export default function BorrowHistoryFilters({ filters, setFilters }) {
    const handleStatusChange = (e) => setFilters(prev => ({ ...prev, status: e.target.value, page: 0 }));
    const handleFormatChange = (e) => setFilters(prev => ({ ...prev, format: e.target.value, page: 0 }));
    const handlePeriodChange = (e) => setFilters(prev => ({ ...prev, period: e.target.value, page: 0 }));

    return (
        <section className="bg-surface-container-low p-6 rounded-xl mb-8 space-y-6">
            <div className="flex flex-col lg:flex-row gap-4 items-end">
                {/* Filters */}
                <div className="flex-1 grid grid-cols-1 md:grid-cols-3 gap-4 w-full">
                    <div>
                        <label className="block font-label-sm text-label-sm text-on-surface-variant mb-2">Status</label>
                        <select 
                            value={filters.status}
                            onChange={handleStatusChange}
                            className="w-full h-11 px-3 bg-white border border-outline-variant rounded outline-none font-label-md text-on-surface-variant"
                        >
                            <option>All Statuses</option>
                            <option>Borrowing</option>
                            <option>Returned</option>
                            <option>Overdue</option>
                        </select>
                    </div>
                    <div>
                        <label className="block font-label-sm text-label-sm text-on-surface-variant mb-2">Format</label>
                        <select 
                            value={filters.format}
                            onChange={handleFormatChange}
                            className="w-full h-11 px-3 bg-white border border-outline-variant rounded outline-none font-label-md text-on-surface-variant"
                        >
                            <option>All Formats</option>
                            <option value="PHYSICAL">Physical</option>
                            <option value="DIGITAL">Digital</option>
                        </select>
                    </div>
                    <div>
                        <label className="block font-label-sm text-label-sm text-on-surface-variant mb-2">Period</label>
                        <select 
                            value={filters.period}
                            onChange={handlePeriodChange}
                            className="w-full h-11 px-3 bg-white border border-outline-variant rounded outline-none font-label-md text-on-surface-variant"
                        >
                            <option>All Time</option>
                            <option>Last 30 Days</option>
                            <option>Last 6 Months</option>
                        </select>
                    </div>
                </div>
            </div>
        </section>
    );
}
