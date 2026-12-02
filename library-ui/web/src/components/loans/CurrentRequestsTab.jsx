import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getMemberActiveLoans, getMemberReservations, renewBorrowRequest, cancelBorrowRequest, cancelReservation } from '../../api/myLibraryApi';
import toast from 'react-hot-toast';

function ConfirmationModal({ isOpen, onClose, onConfirm, title, message, confirmText = "Confirm", isDestructive = false }) {
    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm animate-in fade-in duration-200">
            <div className="bg-card w-full max-w-md p-6 rounded-2xl border border-border shadow-xl animate-in zoom-in-95 duration-200">
                <div className="flex items-center gap-3 mb-4">
                    <div className={`p-2 rounded-full ${isDestructive ? 'bg-destructive/10 text-destructive' : 'bg-primary/10 text-primary'}`}>
                        <span className="material-symbols-outlined">{isDestructive ? 'warning' : 'info'}</span>
                    </div>
                    <h3 className="text-xl font-serif font-bold text-foreground">{title}</h3>
                </div>
                <p className="text-muted-foreground mb-6">{message}</p>
                <div className="flex justify-end gap-3">
                    <button 
                        onClick={onClose}
                        className="px-4 py-2 rounded-lg font-medium text-muted-foreground hover:bg-muted transition-colors"
                    >
                        Cancel
                    </button>
                    <button 
                        onClick={() => { onConfirm(); onClose(); }}
                        className={`px-4 py-2 rounded-lg font-medium transition-colors shadow-sm ${
                            isDestructive 
                                ? 'bg-destructive text-destructive-foreground hover:bg-destructive/90' 
                                : 'bg-primary text-primary-foreground hover:bg-primary/90'
                        }`}
                    >
                        {confirmText}
                    </button>
                </div>
            </div>
        </div>
    );
}


function buildBorrowTimeline(status) {
    const s = (status || '').toUpperCase();
    if (s === 'PENDING') {
        return [
            { label: 'Submitted', status: 'completed', icon: 'check' },
            { label: 'Waiting for Approval', status: 'active', icon: 'hourglass_empty' },
            { label: 'Borrowed', status: 'pending', icon: '' }
        ];
    }
    if (s === 'REJECTED') {
        return [
            { label: 'Submitted', status: 'completed', icon: 'check' },
            { label: 'Rejected', status: 'error', icon: 'cancel' }
        ];
    }
    if (s === 'CANCELLED') {
        return [
            { label: 'Submitted', status: 'completed', icon: 'check' },
            { label: 'Cancelled', status: 'error', icon: 'cancel' }
        ];
    }
    if (s === 'APPROVED') {
        return [
            { label: 'Approved', status: 'completed', icon: 'check' },
            { label: 'Ready to Borrow', status: 'active', icon: 'inventory_2' },
            { label: 'Returned', status: 'pending', icon: '' }
        ];
    }
    if (s === 'ON_LOAN' || s === 'ACTIVE' || s === 'DUE SOON') {
        return [
            { label: 'Approved', status: 'completed', icon: 'check' },
            { label: 'Borrowed', status: 'active', icon: 'play_arrow' },
            { label: 'Returned', status: 'pending', icon: '' }
        ];
    }
    if (s === 'OVERDUE') {
        return [
            { label: 'Approved', status: 'completed', icon: 'check' },
            { label: 'Overdue', status: 'error', icon: 'warning' },
            { label: 'Returned', status: 'pending', icon: '' }
        ];
    }
    if (s === 'RETURNED') {
        return [
            { label: 'Approved', status: 'completed', icon: 'check' },
            { label: 'Borrowed', status: 'completed', icon: 'check' },
            { label: 'Returned', status: 'completed', icon: 'check' }
        ];
    }
    if (s === 'LOST') {
        return [
            { label: 'Approved', status: 'completed', icon: 'check' },
            { label: 'Borrowed', status: 'completed', icon: 'check' },
            { label: 'Lost', status: 'error', icon: 'warning' }
        ];
    }
    
    // Default
    return [
        { label: 'Approved', status: 'completed', icon: 'check' },
        { label: 'Borrowed', status: 'active', icon: 'play_arrow' },
        { label: 'Returned', status: 'pending', icon: '' }
    ];
}

function buildReservationTimeline(status) {
    const s = (status || '').toUpperCase();
    if (s === 'ACTIVE') {
        return [
            { label: 'Submitted', status: 'completed', icon: 'check' },
            { label: 'Waiting Queue', status: 'active', icon: 'hourglass_empty' },
            { label: 'Ready for Pickup', status: 'pending', icon: '' },
            { label: 'Borrowed', status: 'pending', icon: '' }
        ];
    }
    if (s === 'READY_FOR_PICKUP') {
        return [
            { label: 'Submitted', status: 'completed', icon: 'check' },
            { label: 'Waiting Queue', status: 'completed', icon: 'check' },
            { label: 'Ready for Pickup', status: 'active', icon: 'inventory_2' },
            { label: 'Borrowed', status: 'pending', icon: '' }
        ];
    }
    if (s === 'FULFILLED') {
        return [
            { label: 'Submitted', status: 'completed', icon: 'check' },
            { label: 'Waiting Queue', status: 'completed', icon: 'check' },
            { label: 'Ready for Pickup', status: 'completed', icon: 'check' },
            { label: 'Borrowed', status: 'completed', icon: 'check' }
        ];
    }
    if (s === 'EXPIRED') {
        return [
            { label: 'Submitted', status: 'completed', icon: 'check' },
            { label: 'Expired', status: 'error', icon: 'event_busy' }
        ];
    }
    if (s === 'CANCELLED') {
        return [
            { label: 'Submitted', status: 'completed', icon: 'check' },
            { label: 'Cancelled', status: 'error', icon: 'cancel' }
        ];
    }
    
    return [
        { label: 'Submitted', status: 'completed', icon: 'check' },
        { label: 'Waiting Queue', status: 'active', icon: 'hourglass_empty' },
        { label: 'Ready for Pickup', status: 'pending', icon: '' },
        { label: 'Borrowed', status: 'pending', icon: '' }
    ];
}

function Timeline({ steps }) {
    const activeIndex = steps.findIndex(s => s.status === 'active' || s.status === 'error');
    const lastCompletedIndex = steps.findLastIndex(s => s.status === 'completed');
    
    let progressIndex = activeIndex >= 0 ? activeIndex : lastCompletedIndex;
    if (progressIndex < 0) progressIndex = 0;
    
    const progressWidth = steps.length > 1 ? `${(progressIndex / (steps.length - 1)) * 100}%` : '100%';

    return (
        <div className="px-6 md:px-8 pb-8 animate-in fade-in slide-in-from-bottom-2 duration-500 delay-150">
            <div className="relative py-4">
                <div className="absolute top-1/2 -translate-y-1/2 left-0 w-full h-[2px] bg-muted"></div>
                <div className="absolute top-1/2 -translate-y-1/2 left-0 h-[2px] bg-primary transition-all duration-700 ease-out" style={{ width: progressWidth }}></div>
                
                <div className="relative z-10 flex justify-between items-center text-center">
                    {steps.map((step, idx) => {
                        let circleClass = "";
                        let iconClass = "material-symbols-outlined text-[16px]";
                        let iconName = step.icon;
                        let textClass = "";

                        if (step.status === 'completed') {
                            circleClass = "bg-primary text-primary-foreground";
                            textClass = "text-primary";
                        } else if (step.status === 'active') {
                            circleClass = "bg-primary text-primary-foreground ring-4 ring-primary/20";
                            textClass = "text-primary font-bold";
                        } else if (step.status === 'error') {
                            circleClass = "bg-destructive text-destructive-foreground ring-4 ring-destructive/20";
                            textClass = "text-destructive font-bold";
                        } else {
                            circleClass = "bg-muted text-muted-foreground";
                            iconName = "";
                            textClass = "text-muted-foreground";
                        }

                        return (
                            <div key={idx} className="flex flex-col items-center gap-2">
                                <div className={`w-8 h-8 rounded-full flex items-center justify-center transition-all duration-500 delay-${idx * 100} ${circleClass}`}>
                                    {iconName ? (
                                        <span className={iconClass}>{iconName}</span>
                                    ) : (
                                        <div className="w-2 h-2 rounded-full bg-border"></div>
                                    )}
                                </div>
                                <span className={`text-xs ${textClass}`}>{step.label}</span>
                            </div>
                        );
                    })}
                </div>
            </div>
        </div>
    );
}

function ExpandableBookList({ items }) {
    const [expanded, setExpanded] = useState(false);

    if (!items || items.length === 0) return null;

    return (
        <div className="border-t border-border bg-muted/30">
            <div 
                className="px-6 py-4 flex items-center justify-between cursor-pointer group hover:bg-muted/50 transition-colors"
                onClick={() => setExpanded(!expanded)}
            >
                <span className="text-sm font-medium text-muted-foreground flex items-center gap-2 uppercase tracking-wide">
                    <span className="material-symbols-outlined text-[20px]">list_alt</span>
                    Requested Books ({items.length})
                </span>
                <span className={`material-symbols-outlined text-muted-foreground group-hover:text-primary transition-transform duration-300 ${expanded ? 'rotate-180' : ''}`}>
                    expand_more
                </span>
            </div>
            
            <div className={`overflow-hidden transition-all duration-500 ease-in-out ${expanded ? 'max-h-[2000px] opacity-100' : 'max-h-0 opacity-0'}`}>
                <div className="px-6 pb-6 space-y-4 pt-2">
                    {items.map((item, idx) => (
                        <div key={idx} className="flex items-center gap-6 p-4 bg-card border border-border rounded-xl hover:border-primary transition-all hover:shadow-sm">
                            <div className="w-12 h-16 bg-muted rounded shadow-sm flex-shrink-0 bg-cover bg-center" style={{ backgroundImage: `url('${item.coverImage || item.bookCover}')` }}></div>
                            <div className="flex-1 min-w-0">
                                <h4 className="font-serif font-bold text-base text-primary truncate">{item.title}</h4>
                                <p className="text-xs text-muted-foreground mt-0.5 truncate">{item.isbn} • {item.author}</p>
                            </div>
                            <div className="hidden md:flex flex-col items-end gap-1 px-4">
                                <span className="text-xs text-muted-foreground">Barcode</span>
                                <span className="text-sm font-mono text-primary font-medium">{item.barcode || 'N/A'}</span>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}

function RequestCard({ request, onCancelRequest }) {
    const isBorrow = request.type === 'BORROW';
    const mainIcon = isBorrow ? 'receipt_long' : 'pending_actions';
    const mainColorClass = 'text-primary';
    const badgeBg = 'bg-primary/10';
    const badgeText = 'text-primary';
    
    const isErrorStatus = request.status === 'REJECTED' || request.status === 'CANCELLED' || request.status === 'EXPIRED' || request.status === 'LOST' || request.status === 'OVERDUE';
    const statusBg = isErrorStatus ? 'bg-destructive/10' : 'bg-primary/10';
    const statusText = isErrorStatus ? 'text-destructive' : 'text-primary';

    const queryClient = useQueryClient();
    
    const renewMutation = useMutation({
        mutationFn: () => renewBorrowRequest(request.rawId),
        onSuccess: () => {
            toast.success("Successfully renewed loan!");
            queryClient.invalidateQueries(['activeLoans']);
            queryClient.invalidateQueries(['librarySummary']);
        },
        onError: (err) => {
            toast.error(err.response?.data?.message || "Failed to renew loan");
        }
    });

    return (
        <section className="bg-card rounded-xl border border-border overflow-hidden shadow-sm hover:shadow-md transition-all animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="p-6 md:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                <div className="flex flex-wrap items-center gap-4">
                    <div className="bg-muted p-3 rounded-lg flex flex-col items-center justify-center">
                        <span className={`material-symbols-outlined text-[32px] ${mainColorClass}`}>{mainIcon}</span>
                    </div>
                    <div>
                        <div className="flex items-center gap-3 mb-2">
                            <span className="font-serif font-bold text-xl">{request.id}</span>
                            <span className={`${badgeBg} ${badgeText} px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider`}>
                                {isBorrow ? 'Borrow Request' : 'Reservation Request'}
                            </span>
                            <span className={`${statusBg} ${statusText} px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider`}>
                                {request.status}
                            </span>
                        </div>
                        <div className="flex flex-wrap gap-x-6 gap-y-2 text-muted-foreground text-sm">
                            <span className="flex items-center gap-1.5">
                                <span className="material-symbols-outlined text-[16px]">{isBorrow ? 'calendar_today' : 'history'}</span> 
                                Requested: {request.requestedDate}
                            </span>
                            {isBorrow && request.dueDate ? (
                                <span className={`flex items-center gap-1.5 font-medium ${request.status === 'OVERDUE' ? 'text-destructive' : ''}`}>
                                    <span className="material-symbols-outlined text-[16px]">{request.status === 'OVERDUE' ? 'event_busy' : 'event'}</span> 
                                    Due: {request.dueDate}
                                </span>
                            ) : null}
                            {!isBorrow && request.queuePosition > 0 ? (
                                <span className="flex items-center gap-1.5 font-medium text-primary">
                                    <span className="material-symbols-outlined text-[16px]">group</span> 
                                    Queue Position: {request.queuePosition}
                                </span>
                            ) : null}
                            <span className="flex items-center gap-1.5">
                                <span className="material-symbols-outlined text-[16px]">menu_book</span> 
                                {request.itemCount} Books
                            </span>
                            {isBorrow && (
                                <span className="flex items-center gap-1.5">
                                    <span className="material-symbols-outlined text-[16px]">autorenew</span> 
                                    Renewals: {request.renewalCount}/{request.maxRenewalCount}
                                </span>
                            )}
                        </div>
                    </div>
                </div>
                <div className="flex items-center gap-3">
                    {/* Note: "View Details" button was removed as per requirements */}
                    
                    {isBorrow && (request.status === 'Active' || request.status === 'Due Soon') && (
                        <div className="flex flex-col items-end gap-1">
                            <button 
                                onClick={() => request.canRenew && renewMutation.mutate()}
                                disabled={renewMutation.isPending || !request.canRenew}
                                className={`px-5 py-2 rounded-lg text-sm font-medium transition-opacity shadow-sm disabled:opacity-50 ${request.canRenew ? 'bg-primary text-primary-foreground hover:opacity-90' : 'bg-muted text-muted-foreground'}`}
                                title={request.renewDisabledReason}
                            >
                                {renewMutation.isPending ? 'Renewing...' : 'Renew'}
                            </button>
                            {!request.canRenew && request.renewDisabledReason && (
                                <span className="text-[10px] text-muted-foreground max-w-[150px] text-right">{request.renewDisabledReason}</span>
                            )}
                        </div>
                    )}
                    
                    {isBorrow && (request.status || '').toUpperCase() === 'PENDING' && (
                        <button 
                            onClick={() => onCancelRequest(request.rawId, 'BORROW')}
                            className="px-5 py-2 rounded-lg border border-destructive text-destructive text-sm font-medium hover:bg-destructive/5 transition-colors cursor-pointer"
                        >
                            Cancel Request
                        </button>
                    )}

                    {!isBorrow && (request.status || '').toUpperCase() === 'ACTIVE' && (
                        <button 
                            onClick={() => onCancelRequest(request.rawId, 'RESERVATION')}
                            className="px-5 py-2 rounded-lg border border-destructive text-destructive text-sm font-medium hover:bg-destructive/5 transition-colors cursor-pointer"
                        >
                            Cancel Reservation
                        </button>
                    )}
                </div>
            </div>
            
            <Timeline steps={request.timeline} />
            <ExpandableBookList items={request.items} />
        </section>
    );
}

function RequestCardSkeleton() {
    return (
        <section className="bg-card rounded-xl border border-border overflow-hidden shadow-sm animate-pulse">
            <div className="p-6 md:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                <div className="flex flex-wrap items-center gap-4">
                    <div className="bg-muted p-3 rounded-lg w-14 h-14"></div>
                    <div>
                        <div className="flex items-center gap-3 mb-2">
                            <div className="h-6 w-24 bg-muted rounded"></div>
                            <div className="h-5 w-24 bg-muted rounded-full"></div>
                            <div className="h-5 w-20 bg-muted rounded-full"></div>
                        </div>
                        <div className="flex gap-4">
                            <div className="h-4 w-32 bg-muted rounded"></div>
                            <div className="h-4 w-32 bg-muted rounded"></div>
                        </div>
                    </div>
                </div>
            </div>
            <div className="px-6 md:px-8 pb-8">
                <div className="h-10 w-full bg-muted rounded"></div>
            </div>
        </section>
    );
}

function EmptyState() {
    return (
        <div className="flex flex-col items-center justify-center p-12 text-center border border-dashed border-border rounded-xl bg-card">
            <span className="material-symbols-outlined text-6xl text-muted-foreground opacity-50 mb-4">inbox</span>
            <h3 className="font-serif text-2xl font-bold text-foreground mb-2">No reservation requests yet</h3>
            <p className="text-muted-foreground max-w-md mb-6">When you reserve or borrow books, your requests will appear here.</p>
            <a href="/book" className="px-6 py-3 bg-primary text-primary-foreground rounded-lg font-medium hover:opacity-90 transition-opacity">
                Browse Catalog
            </a>
        </div>
    );
}

export default function CurrentRequestsTab() {
    const [cancelModalState, setCancelModalState] = useState({ isOpen: false, id: null, type: 'RESERVATION' });
    const queryClient = useQueryClient();
    
    const globalCancelMutation = useMutation({
        mutationFn: ({ id, type }) => type === 'BORROW' ? cancelBorrowRequest(id) : cancelReservation(id),
        onSuccess: (_, variables) => {
            toast.success(variables.type === 'BORROW' ? "Successfully cancelled borrow request!" : "Successfully cancelled reservation!");
            queryClient.invalidateQueries({ queryKey: ['activeLoans'] });
            queryClient.invalidateQueries({ queryKey: ['reservations'] });
            queryClient.invalidateQueries({ queryKey: ['librarySummary'] });
            queryClient.invalidateQueries({ queryKey: ['allLoans'] });
        },
        onError: (err) => {
            toast.error(err.response?.data?.message || "Failed to cancel request");
        }
    });

    const handleCancelRequest = (id, type = 'RESERVATION') => {
        setCancelModalState({ isOpen: true, id, type });
    };

    const confirmCancel = () => {
        if (cancelModalState.id) {
            globalCancelMutation.mutate({ id: cancelModalState.id, type: cancelModalState.type });
        }
    };

    const { 
        data: activeLoansPage, 
        isLoading: isLoansLoading, 
        isError: isLoansError,
        refetch: refetchLoans
    } = useQuery({
        queryKey: ['activeLoans'],
        queryFn: () => getMemberActiveLoans({ page: 0, size: 50, sort: 'borrowedAt,desc' })
    });

    const { 
        data: reservations, 
        isLoading: isReservationsLoading, 
        isError: isReservationsError,
        refetch: refetchReservations
    } = useQuery({
        queryKey: ['reservations'],
        queryFn: getMemberReservations
    });

    if (isLoansLoading || isReservationsLoading) {
        return (
            <div className="space-y-6">
                <RequestCardSkeleton />
                <RequestCardSkeleton />
            </div>
        );
    }

    if (isLoansError || isReservationsError) {
        return (
            <div className="flex flex-col items-center justify-center p-12 text-center border border-destructive/20 rounded-xl bg-destructive/5">
                <span className="material-symbols-outlined text-4xl text-destructive mb-4">error</span>
                <p className="text-foreground mb-4">Failed to load your requests. Please try again.</p>
                <button 
                    onClick={() => { refetchLoans(); refetchReservations(); }}
                    className="px-6 py-2 bg-background border border-border rounded-lg shadow-sm hover:bg-muted"
                >
                    Retry
                </button>
            </div>
        );
    }

    // Transform and merge data
    const loansData = activeLoansPage?.content || [];
    const resData = reservations || [];

    const mappedLoans = loansData
        .filter(loan => !['CANCELLED', 'RETURNED', 'FULFILLED'].includes((loan.status || '').toUpperCase()))
        .map(loan => ({
        rawId: loan.id,
        id: loan.loanCode || `#L-${loan.id}`,
        type: 'BORROW',
        status: loan.status,
        requestedDate: loan.borrowDate ? new Date(loan.borrowDate).toLocaleDateString() : 'N/A',
        sortDate: loan.borrowDate ? new Date(loan.borrowDate).getTime() : 0,
        dueDate: loan.dueDate ? new Date(loan.dueDate).toLocaleDateString() : 'N/A',
        itemCount: loan.books?.length || 0,
        timeline: buildBorrowTimeline(loan.status),
        items: loan.books || [],
        canRenew: loan.canRenew,
        renewDisabledReason: loan.renewDisabledReason,
        renewalCount: loan.renewalCount || 0,
        maxRenewalCount: loan.maxRenewalCount || 3
    }));

    const mappedReservations = resData
        .filter(res => !['CANCELLED', 'RETURNED', 'FULFILLED'].includes((res.status || '').toUpperCase()))
        .map(res => ({
        rawId: res.reservationId,
        id: `#R-${res.reservationId}`,
        type: 'RESERVATION',
        status: res.status,
        requestedDate: res.requestDate ? new Date(res.requestDate).toLocaleDateString() : 'N/A',
        sortDate: res.requestDate ? new Date(res.requestDate).getTime() : 0,
        queuePosition: res.queuePosition || 0,
        itemCount: res.books?.length || 0,
        timeline: buildReservationTimeline(res.status),
        items: res.books || [],
        borrowDate: res.borrowDate,
        reservationDate: res.reservationDate,
        createdAt: res.createdAt
    }));

    const combined = [...mappedLoans, ...mappedReservations].sort((a, b) => {
        // sort by most recent first
        const dateA = new Date(a.borrowDate || a.reservationDate || a.createdAt);
        const dateB = new Date(b.borrowDate || b.reservationDate || b.createdAt);
        return dateB - dateA;
    });

    if (combined.length === 0) {
        return <EmptyState />;
    }

    return (
        <div className="space-y-6">
            <ConfirmationModal 
                isOpen={cancelModalState.isOpen}
                onClose={() => setCancelModalState({ isOpen: false, id: null, type: 'RESERVATION' })}
                onConfirm={confirmCancel}
                title={cancelModalState.type === 'BORROW' ? "Cancel Borrow Request" : "Cancel Reservation"}
                message={cancelModalState.type === 'BORROW' 
                    ? "Are you sure you want to cancel this pending borrow request? This action cannot be undone."
                    : "Are you sure you want to cancel this reservation? This action cannot be undone and you will lose your spot in the queue."}
                confirmText={cancelModalState.type === 'BORROW' ? "Cancel Request" : "Cancel Reservation"}
                isDestructive={true}
            />
            {combined.map((req, i) => (
                <div key={`${req.type}-${req.id}`} style={{ animationDelay: `${i * 100}ms` }}>
                    <RequestCard request={req} onCancelRequest={handleCancelRequest} />
                </div>
            ))}
        </div>
    );
}
