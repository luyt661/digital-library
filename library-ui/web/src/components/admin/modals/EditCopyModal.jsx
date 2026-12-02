import React, { useState, useEffect } from 'react';
import { updateBookCopy } from '../../../api/bookApi';
import toast from 'react-hot-toast';

export default function EditCopyModal({ isOpen, onClose, copy, onUpdateSuccess }) {
    if (!isOpen || !copy) return null;

    const [shelf, setShelf] = useState(copy.shelfCode || '');
    const [condition, setCondition] = useState(copy.conditionStatus || 'New');
    const [status, setStatus] = useState(copy.status || 'ACTIVE');
    const [isSubmitting, setIsSubmitting] = useState(false);

    // Sync state when copy changes
    useEffect(() => {
        if (copy) {
            setShelf(copy.shelfCode || '');
            setCondition(copy.conditionStatus || 'New');
            setStatus(copy.status || 'ACTIVE');
        }
    }, [copy]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsSubmitting(true);
        const toastId = toast.loading('Updating book copy...');

        try {
            await updateBookCopy(copy.copyId, {
                shelf,
                condition,
                status
            });
            toast.success('Book copy updated successfully!', { id: toastId });
            onUpdateSuccess();
            onClose();
        } catch (error) {
            console.error('Failed to update book copy:', error);
            toast.error(error.response?.data?.message || 'Failed to update book copy.', { id: toastId });
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="fixed inset-0 bg-background/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="bg-card w-full max-w-md rounded-2xl shadow-xl border border-border animate-in fade-in zoom-in-95 duration-200">
                <div className="p-6 border-b border-border flex justify-between items-center">
                    <div>
                        <h2 className="text-xl font-bold text-primary">Edit Physical Copy</h2>
                        <p className="text-sm text-muted-foreground mt-1">Barcode: <span className="font-mono font-semibold text-primary">{copy.barcode}</span></p>
                    </div>
                    <button onClick={onClose} className="p-2 hover:bg-muted rounded-full text-muted-foreground transition-colors" disabled={isSubmitting}>
                        <span className="material-symbols-outlined">close</span>
                    </button>
                </div>

                <form onSubmit={handleSubmit}>
                    <div className="p-6 space-y-5">
                        <div className="space-y-2">
                            <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Shelf Code</label>
                            <input
                                type="text"
                                value={shelf}
                                onChange={(e) => setShelf(e.target.value)}
                                className="w-full px-4 py-2.5 bg-background border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all text-sm font-medium"
                                placeholder="e.g. A1-01"
                                disabled={isSubmitting}
                            />
                        </div>

                        <div className="space-y-2">
                            <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Condition</label>
                            <select
                                value={condition}
                                onChange={(e) => setCondition(e.target.value)}
                                className="w-full px-4 py-2.5 bg-background border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all text-sm font-medium"
                                disabled={isSubmitting}
                            >
                                <option value="New">New</option>
                                <option value="Good">Good</option>
                                <option value="Fair">Fair</option>
                                <option value="Poor">Poor</option>
                            </select>
                        </div>

                        <div className="space-y-2">
                            <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Status</label>
                            <select
                                value={status}
                                onChange={(e) => setStatus(e.target.value)}
                                className="w-full px-4 py-2.5 bg-background border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all text-sm font-medium"
                                disabled={isSubmitting}
                            >
                                <option value="ACTIVE">Active (Available)</option>
                                <option value="BORROWED">Borrowed</option>
                                <option value="MAINTENANCE">Maintenance</option>
                                <option value="LOST">Lost</option>
                                <option value="REMOVED">Removed</option>
                            </select>
                        </div>
                    </div>

                    <div className="p-6 border-t border-border bg-muted/10 flex justify-end gap-3 rounded-b-2xl">
                        <button
                            type="button"
                            onClick={onClose}
                            className="px-5 py-2.5 text-muted-foreground font-semibold hover:bg-muted rounded-xl transition-colors text-sm"
                            disabled={isSubmitting}
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={isSubmitting}
                            className="px-6 py-2.5 bg-primary text-primary-foreground font-bold rounded-xl hover:opacity-90 transition-opacity disabled:opacity-50 flex items-center gap-2 text-sm shadow-sm"
                        >
                            {isSubmitting ? (
                                <>
                                    <span className="material-symbols-outlined animate-spin text-[18px]">progress_activity</span>
                                    Saving...
                                </>
                            ) : (
                                <>
                                    <span className="material-symbols-outlined text-[18px]">save</span>
                                    Save Changes
                                </>
                            )}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
