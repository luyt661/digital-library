import React, { useState } from 'react';
import { getStatusStyle, getIconForType, formatDate, formatCurrency } from './utils';
import { createPayosPayment } from '../../../api/myLibraryApi';
import toast from 'react-hot-toast';

export default function BorrowRequestCard({ request, isExpanded, onToggle }) {
    const [isPaying, setIsPaying] = useState(false);

    const handlePayFine = async () => {
        try {
            setIsPaying(true);
            const loanItemIds = request.books
                .filter(b => b.fineAmount > 0)
                .map(b => b.loanItemId);
            
            if (loanItemIds.length === 0) {
                toast.error("No fine items found");
                return;
            }

            const returnUrl = `${window.location.origin}/history?payment=success`;
            const cancelUrl = `${window.location.origin}/history?payment=cancel`;

            const res = await createPayosPayment({
                loanItemIds,
                returnUrl,
                cancelUrl
            });

            if (res && res.checkoutUrl) {
                window.location.href = res.checkoutUrl;
            }
        } catch (error) {
            console.error(error);
            toast.error("Failed to initiate payment");
        } finally {
            setIsPaying(false);
        }
    };
    const isLost = request.status === 'LOST';
    const wrapperClass = isLost 
        ? "bg-white border-l-4 border-l-tertiary border-y border-r border-outline-variant rounded-xl overflow-hidden shadow-sm transition-all duration-300"
        : "bg-white border border-outline-variant rounded-xl overflow-hidden shadow-sm transition-all duration-300";

    const statusStyle = getStatusStyle(request.status);
    const dateLabel = request.status === 'RETURNED' ? 'Returned On' : 'Borrowed On';
    const dateValue = request.status === 'RETURNED' && request.books.length > 0 && request.books[0].returnedAt 
        ? formatDate(request.books[0].returnedAt) 
        : formatDate(request.borrowDate);

    const typeIcon = getIconForType(request.borrowType);

    return (
        <div className={wrapperClass + (isExpanded ? " ring-2 ring-secondary/20" : "")}>
            {/* Header */}
            <div 
                className="p-5 flex flex-col md:flex-row items-center gap-6 cursor-pointer hover:bg-surface-container-lowest" 
                onClick={onToggle}
            >
                <div className="flex-1 grid grid-cols-2 md:grid-cols-5 gap-4 w-full">
                    <div>
                        <span className="block font-label-sm text-label-sm text-outline uppercase mb-1">Request ID</span>
                        <span className="font-label-md text-label-md font-bold text-primary">{request.loanCode}</span>
                    </div>
                    <div>
                        <span className="block font-label-sm text-label-sm text-outline uppercase mb-1">Type</span>
                        <span className={`flex items-center gap-1 font-label-md text-label-md ${request.status === 'RETURNED' ? 'text-on-surface-variant' : ''}`}>
                            <span className="material-symbols-outlined text-[18px]">{typeIcon}</span> {request.borrowType}
                        </span>
                    </div>
                    <div>
                        <span className="block font-label-sm text-label-sm text-outline uppercase mb-1">Items</span>
                        <span className={`font-label-md text-label-md ${request.status === 'RETURNED' ? 'text-on-surface-variant' : ''}`}>
                            {request.books.length} Book{request.books.length > 1 ? 's' : ''}
                        </span>
                    </div>
                    <div>
                        <span className="block font-label-sm text-label-sm text-outline uppercase mb-1">{dateLabel}</span>
                        <span className={`font-label-md text-label-md ${request.status === 'RETURNED' ? 'text-on-surface-variant' : ''}`}>{dateValue}</span>
                    </div>
                    <div>
                        <span className="block font-label-sm text-label-sm text-outline uppercase mb-1">Status</span>
                        <div className="flex flex-col gap-1">
                            <span className={`px-2 py-0.5 text-[11px] font-bold rounded-full w-fit uppercase ${statusStyle.bg}`}>{statusStyle.label}</span>
                        </div>
                    </div>
                </div>
                <div className="flex items-center gap-6">
                    <div className={`text-right hidden lg:block ${request.status === 'RETURNED' ? 'opacity-50' : ''}`}>
                        <span className="block font-label-sm text-label-sm text-outline uppercase mb-1">{isLost ? 'Replacement Fee' : 'Total Fine'}</span>
                        <span className={`font-label-md text-label-md font-bold ${request.fineAmount > 0 ? 'text-error' : ''}`}>{formatCurrency(request.fineAmount)}</span>
                    </div>
                    <span className={`material-symbols-outlined text-outline transition-transform duration-300 ${isExpanded ? 'rotate-180' : ''}`}>expand_more</span>
                </div>
            </div>

            {/* Expanded Details */}
            {isExpanded && (
                <div className={`border-t border-outline-variant ${isLost ? 'bg-tertiary/5' : 'bg-surface-container-lowest'}`}>
                    <div className="p-6">
                        <div className="space-y-4">
                            {request.books.map((book, idx) => {
                                const isBookOverdue = book.status === 'OVERDUE';
                                let rowClass = "flex flex-col md:flex-row items-center md:items-start lg:items-center gap-4 p-4 rounded-lg border ";
                                if (isBookOverdue && !isLost) rowClass += "bg-error-container/5 border-error/10";
                                else if (isLost) rowClass += "bg-white border-outline-variant";
                                else if (request.status === 'RETURNED') rowClass += "bg-surface-container-low border-outline-variant opacity-75";
                                else rowClass += "bg-surface-container-low border-outline-variant";

                                const bookStatus = getStatusStyle(book.status);

                                return (
                                    <div key={idx} className={rowClass}>
                                        <img 
                                            alt="Cover" 
                                            className={`w-12 h-16 object-cover rounded shadow-sm ${request.status === 'RETURNED' || isLost ? 'grayscale' : ''}`} 
                                            src={book.coverImage || '/placeholder-book.svg'}
                                            onError={(e) => { 
                                                e.currentTarget.onerror = null; 
                                                e.currentTarget.src = '/placeholder-book.svg'; 
                                            }}
                                        />
                                        <div className="flex-1 w-full text-center md:text-left">
                                            <h4 className="font-label-md text-label-md font-bold text-primary">{book.title}</h4>
                                            <p className="text-xs text-on-surface-variant">{book.author} • {book.barcode || book.isbn || 'No barcode'}</p>
                                            {book.note && (
                                                <p className="mt-2 p-2 bg-error-container/20 text-xs italic text-on-surface border-l-2 border-error text-left">{book.note}</p>
                                            )}
                                            <div className="mt-2 flex flex-wrap justify-center md:justify-start gap-2">
                                                <span className="px-2 py-0.5 bg-surface-container-high text-on-surface-variant text-[10px] rounded font-bold uppercase">{book.format || 'Physical'}</span>
                                                <span className={`px-2 py-0.5 text-[10px] rounded font-bold uppercase ${bookStatus.bg}`}>{bookStatus.label}</span>
                                            </div>
                                        </div>
                                        <div className="grid grid-cols-2 gap-x-8 gap-y-2 text-right text-xs mt-4 md:mt-0 w-full md:w-auto">
                                            {request.status !== 'LOST' && (
                                                <div>
                                                    <span className="text-outline uppercase">{request.status === 'RETURNED' ? 'Returned' : 'Due Date'}</span>
                                                    <p className="font-bold">{formatDate(request.status === 'RETURNED' ? book.returnedAt : book.dueAt)}</p>
                                                </div>
                                            )}
                                            <div>
                                                <span className="text-outline uppercase">Fine</span>
                                                <p className={`font-bold ${book.fineAmount > 0 ? 'text-error' : 'text-primary'}`}>{formatCurrency(book.fineAmount)}</p>
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>

                        {/* Summary */}
                        {request.summary && (
                            <div className="mt-8 pt-6 border-t border-outline-variant flex flex-col md:flex-row justify-between items-center gap-6 bg-surface-container-low/30 p-6 rounded-lg">
                                <div className="grid grid-cols-2 md:grid-cols-4 gap-8 w-full md:w-auto text-center md:text-left">
                                    <div><span className="block text-[10px] text-outline uppercase font-bold mb-1">Total Books</span><p className="font-headline-md text-primary">{request.summary.totalBooks}</p></div>
                                    <div><span className="block text-[10px] text-outline uppercase font-bold mb-1">Returned</span><p className="font-headline-md text-primary">{request.summary.returned}</p></div>
                                    <div><span className="block text-[10px] text-outline uppercase font-bold mb-1">Borrowing</span><p className="font-headline-md text-primary">{request.summary.borrowing}</p></div>
                                    <div><span className="block text-[10px] text-outline uppercase font-bold mb-1">Overdue</span><p className={`font-headline-md ${request.summary.overdue > 0 ? 'text-error' : 'text-primary'}`}>{request.summary.overdue}</p></div>
                                </div>
                                <div className="flex flex-col md:items-end gap-2 w-full md:w-auto">
                                    <div className="flex items-baseline justify-between md:justify-start gap-2">
                                        <span className="text-label-sm text-on-surface-variant uppercase">Outstanding Fine:</span>
                                        <span className={`text-headline-lg font-bold ${request.summary.outstandingFine > 0 ? 'text-error' : 'text-primary'}`}>{formatCurrency(request.summary.outstandingFine)}</span>
                                    </div>
                                    {request.summary.outstandingFine > 0 ? (
                                        <button 
                                            onClick={handlePayFine}
                                            disabled={isPaying}
                                            className="w-full md:w-fit px-8 py-3 bg-error text-white font-label-md rounded-lg shadow-sm hover:opacity-90 transition-all active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                                        >
                                            {isPaying ? (
                                                <span className="material-symbols-outlined animate-spin text-sm">progress_activity</span>
                                            ) : null}
                                            {isPaying ? 'Processing...' : 'Pay Fine'}
                                        </button>
                                    ) : request.books.some(book => book.fineStatus === 'COMPLETED') ? (
                                        <div className="flex items-center gap-2 text-success font-bold font-label-md bg-success/10 px-4 py-2 rounded-lg w-full md:w-fit justify-center">
                                            <span className="material-symbols-outlined text-[20px]">check_circle</span>
                                            Paid
                                        </div>
                                    ) : null}
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}
