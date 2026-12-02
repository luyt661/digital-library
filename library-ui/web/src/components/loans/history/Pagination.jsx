import React from 'react';

export default function Pagination({ page, totalPages, totalElements, size, setFilters }) {
    const start = page * size + 1;
    const end = Math.min((page + 1) * size, totalElements);
    
    const hasNext = page < totalPages - 1;
    const hasPrev = page > 0;
    
    const handleSizeChange = (e) => {
        setFilters(prev => ({ ...prev, size: parseInt(e.target.value), page: 0 }));
    };

    return (
        <section className="mt-12 flex flex-col md:flex-row justify-between items-center gap-6 py-6 border-t border-outline-variant">
            <div className="flex items-center gap-4 font-label-md text-label-md text-on-surface-variant">
                <span>Rows per page:</span>
                <select 
                    value={size}
                    onChange={handleSizeChange}
                    className="bg-surface-container-low border border-outline-variant rounded px-2 py-1 outline-none focus:ring-1 focus:ring-secondary text-on-surface-variant"
                >
                    <option value={10}>10</option>
                    <option value={20}>20</option>
                    <option value={50}>50</option>
                </select>
                <span className="ml-4">{totalElements === 0 ? 0 : `${start} - ${end} of ${totalElements} requests`}</span>
            </div>
            <div className="flex items-center gap-2">
                <button 
                    onClick={() => setFilters(prev => ({...prev, page: 0}))}
                    className="p-2 border border-outline-variant rounded hover:bg-surface-container-low transition-colors disabled:opacity-50 text-on-surface-variant" 
                    disabled={!hasPrev}
                >
                    <span className="material-symbols-outlined">first_page</span>
                </button>
                <button 
                    onClick={() => setFilters(prev => ({...prev, page: prev.page - 1}))}
                    className="p-2 border border-outline-variant rounded hover:bg-surface-container-low transition-colors disabled:opacity-50 text-on-surface-variant" 
                    disabled={!hasPrev}
                >
                    <span className="material-symbols-outlined">chevron_left</span>
                </button>
                
                <div className="flex gap-1 px-2">
                    <button className="w-10 h-10 flex items-center justify-center bg-primary text-white rounded font-label-md text-label-md">
                        {page + 1}
                    </button>
                    {hasNext && (
                        <button 
                            onClick={() => setFilters(prev => ({...prev, page: prev.page + 1}))}
                            className="w-10 h-10 flex items-center justify-center hover:bg-surface-container-low text-on-surface-variant rounded font-label-md text-label-md transition-colors"
                        >
                            {page + 2}
                        </button>
                    )}
                </div>

                <button 
                    onClick={() => setFilters(prev => ({...prev, page: prev.page + 1}))}
                    className="p-2 border border-outline-variant rounded hover:bg-surface-container-low transition-colors disabled:opacity-50 text-on-surface-variant"
                    disabled={!hasNext}
                >
                    <span className="material-symbols-outlined">chevron_right</span>
                </button>
                <button 
                    onClick={() => setFilters(prev => ({...prev, page: totalPages - 1}))}
                    className="p-2 border border-outline-variant rounded hover:bg-surface-container-low transition-colors disabled:opacity-50 text-on-surface-variant"
                    disabled={!hasNext}
                >
                    <span className="material-symbols-outlined">last_page</span>
                </button>
            </div>
        </section>
    );
}
