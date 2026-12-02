import React, { useState } from 'react';
import { exportCatalogData } from '../../../api/bookApi';
import toast from 'react-hot-toast';

export default function ExportModal({ isOpen, onClose, searchCriteria, categories }) {
    if (!isOpen) return null;

    const [exportType, setExportType] = useState('BOOK');
    const [format, setFormat] = useState('EXCEL');
    const [isExporting, setIsExporting] = useState(false);

    const handleExport = async () => {
        setIsExporting(true);
        const toastId = toast.loading('Exporting data...');
        try {
            // Filter out empty values and "All" keywords from search criteria
            const activeCriteria = {};
            if (searchCriteria.search) activeCriteria.search = searchCriteria.search;
            if (searchCriteria.type && searchCriteria.type !== "Book Type (All)") activeCriteria.type = searchCriteria.type.toUpperCase();
            if (searchCriteria.categoryId && searchCriteria.categoryId !== "Category (All)") activeCriteria.categoryId = searchCriteria.categoryId;
            if (searchCriteria.status && searchCriteria.status !== "Availability") activeCriteria.status = searchCriteria.status.toUpperCase();

            const response = await exportCatalogData(activeCriteria, exportType, format);
            
            // Trigger download
            const url = window.URL.createObjectURL(new Blob([response.data]));
            const link = document.createElement('a');
            link.href = url;
            const ext = format === 'EXCEL' ? 'xlsx' : 'csv';
            link.setAttribute('download', `export_${exportType.toLowerCase()}_${new Date().getTime()}.${ext}`);
            document.body.appendChild(link);
            link.click();
            link.remove();
            
            toast.success('Export finished successfully!', { id: toastId });
            onClose();
        } catch (error) {
            console.error('Export failed:', error);
            toast.error('Export failed. Please try again.', { id: toastId });
        } finally {
            setIsExporting(false);
        }
    };

    const getCategoryName = (id) => {
        if (!categories) return id;
        const cat = categories.find(c => c.categoryId.toString() === id.toString());
        return cat ? cat.name : id;
    };

    return (
        <div className="fixed inset-0 bg-background/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="bg-card w-full max-w-lg rounded-2xl shadow-xl border border-border animate-in fade-in zoom-in-95 duration-200">
                <div className="p-6 border-b border-border flex justify-between items-center">
                    <div>
                        <h2 className="text-xl font-bold text-primary">Export Data</h2>
                        <p className="text-sm text-muted-foreground mt-1">Export records matching current search criteria</p>
                    </div>
                    <button onClick={onClose} className="p-2 hover:bg-muted rounded-full text-muted-foreground transition-colors" disabled={isExporting}>
                        <span className="material-symbols-outlined">close</span>
                    </button>
                </div>

                <div className="p-6 space-y-6">
                    {/* Export Options */}
                    <div className="grid grid-cols-1 gap-4">
                        <div>
                            <label className="block text-xs font-semibold text-muted-foreground mb-2 uppercase">Export Type</label>
                            <select 
                                value={exportType}
                                onChange={(e) => setExportType(e.target.value)}
                                className="w-full px-3 py-2.5 rounded border border-border bg-background text-primary focus:ring-1 focus:ring-primary outline-none"
                                disabled={isExporting}
                            >
                                <option value="BOOK">Book Catalog</option>
                                <option value="COPY">Physical Book Copies</option>
                            </select>
                        </div>
                    </div>

                    {/* Active Criteria Summary */}
                    <div className="bg-muted/30 rounded-lg p-4 border border-border">
                        <h3 className="text-xs font-bold text-primary uppercase mb-3 flex items-center gap-2">
                            <span className="material-symbols-outlined text-[16px]">filter_alt</span>
                            Active Filters
                        </h3>
                        <div className="space-y-2">
                            {(!searchCriteria.search && (!searchCriteria.type || searchCriteria.type === "Book Type (All)") && (!searchCriteria.categoryId || searchCriteria.categoryId === "Category (All)") && (!searchCriteria.status || searchCriteria.status === "Availability")) ? (
                                <p className="text-sm text-muted-foreground italic">Exporting all records (No filters applied)</p>
                            ) : (
                                <div className="grid grid-cols-2 gap-x-4 gap-y-2">
                                    {searchCriteria.search && (
                                        <div className="flex justify-between text-sm">
                                            <span className="text-muted-foreground">Keyword:</span>
                                            <span className="font-semibold text-primary truncate max-w-[120px]" title={searchCriteria.search}>{searchCriteria.search}</span>
                                        </div>
                                    )}
                                    {searchCriteria.type && searchCriteria.type !== "Book Type (All)" && (
                                        <div className="flex justify-between text-sm">
                                            <span className="text-muted-foreground">Type:</span>
                                            <span className="font-semibold text-primary">{searchCriteria.type}</span>
                                        </div>
                                    )}
                                    {searchCriteria.categoryId && searchCriteria.categoryId !== "Category (All)" && (
                                        <div className="flex justify-between text-sm">
                                            <span className="text-muted-foreground">Category:</span>
                                            <span className="font-semibold text-primary">{getCategoryName(searchCriteria.categoryId)}</span>
                                        </div>
                                    )}
                                    {searchCriteria.status && searchCriteria.status !== "Availability" && (
                                        <div className="flex justify-between text-sm">
                                            <span className="text-muted-foreground">Status:</span>
                                            <span className="font-semibold text-primary">{searchCriteria.status}</span>
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                <div className="p-6 border-t border-border bg-muted/10 flex justify-end gap-3">
                    <button 
                        onClick={onClose}
                        className="px-4 py-2 text-muted-foreground font-semibold hover:bg-muted rounded-lg transition-colors"
                        disabled={isExporting}
                    >
                        Cancel
                    </button>
                    <button 
                        onClick={handleExport}
                        disabled={isExporting}
                        className="px-6 py-2 bg-primary text-primary-foreground font-bold rounded-lg hover:opacity-90 transition-opacity disabled:opacity-50 flex items-center gap-2"
                    >
                        {isExporting ? (
                            <>
                                <span className="material-symbols-outlined animate-spin text-[18px]">progress_activity</span>
                                Exporting...
                            </>
                        ) : (
                            <>
                                <span className="material-symbols-outlined text-[18px]">download</span>
                                Export
                            </>
                        )}
                    </button>
                </div>
            </div>
        </div>
    );
}
