import React, { useState } from 'react';
import { useBorrowRequestsList, useApproveLoan, useRejectLoan } from '@/hooks/dashboard/useDashboard';
import { useAuth } from '@/auth/AuthContext';
import { ROLES } from '@/auth/authConstants';
import dayjs from 'dayjs';

export default function BorrowRequestsList() {
    const { data, isLoading, error } = useBorrowRequestsList();
    const { user } = useAuth();
    
    const approveLoanMutation = useApproveLoan();
    const rejectLoanMutation = useRejectLoan();
    
    const [rejectingId, setRejectingId] = useState(null);
    const [rejectReason, setRejectReason] = useState('');
    
    // Check if user has permission to approve/reject
    const canManageRequests = user?.role === ROLES.LIBRARIAN || user?.role === ROLES.ADMIN;

    // pagination response
    const requests = Array.isArray(data) ? data : data?.content || [];

    const handleApprove = (id) => {
        approveLoanMutation.mutate(id);
    };

    const handleRejectClick = (id) => {
        setRejectingId(id);
        setRejectReason('');
    };

    const confirmReject = () => {
        if (rejectingId) {
            rejectLoanMutation.mutate({ id: rejectingId, reason: rejectReason || 'No reason provided' }, {
                onSuccess: () => setRejectingId(null)
            });
        }
    };

    return (
        <div className="bg-card border border-border rounded-xl overflow-hidden shadow-sm h-full flex flex-col">
            <div className="p-6 border-b border-border">
                <h4 className="text-[20px] font-bold text-primary">Recent Borrow Requests</h4>
            </div>
            <div className="divide-y divide-border overflow-y-auto flex-1">
                {isLoading ? (
                    <div className="p-6 text-muted-foreground">Loading...</div>
                ) : error ? (
                    <div className="p-6 text-destructive">Error loading requests</div>
                ) : requests.length === 0 ? (
                    <div className="p-6 text-muted-foreground">No pending requests</div>
                ) : (
                    requests.map(req => {
                        const isPending = approveLoanMutation.isPending && approveLoanMutation.variables === req.loanId 
                                        || rejectLoanMutation.isPending && rejectLoanMutation.variables?.id === req.loanId;
                        
                        return (
                            <div key={req.loanId} className="p-6 flex items-center justify-between hover:bg-muted/20 transition-colors">
                                <div className="flex items-center gap-4">
                                    <div className="w-10 h-10 rounded-full bg-accent flex items-center justify-center font-bold text-primary flex-shrink-0">
                                        {(req.memberName || '??').substring(0, 2).toUpperCase()}
                                    </div>
                                    <div>
                                        <p className="font-bold text-sm">{req.memberName || `Member #${req.memberId}`}</p>
                                        <p className="text-xs text-muted-foreground mt-0.5">
                                            {req.itemsCount} items • {dayjs(req.createdAt).format('MMM D')}
                                        </p>
                                    </div>
                                </div>
                                {canManageRequests && (
                                    <div className="flex gap-2">
                                        <button 
                                            onClick={() => handleRejectClick(req.loanId)}
                                            disabled={isPending}
                                            className="px-4 py-1.5 rounded-full border border-border text-xs font-bold hover:bg-muted transition-colors disabled:opacity-50"
                                        >
                                            Reject
                                        </button>
                                        <button 
                                            onClick={() => handleApprove(req.loanId)}
                                            disabled={isPending}
                                            className="px-4 py-1.5 rounded-full bg-primary text-primary-foreground text-xs font-bold hover:opacity-90 transition-opacity shadow-sm disabled:opacity-50"
                                        >
                                            {approveLoanMutation.isPending && approveLoanMutation.variables === req.loanId ? '...' : 'Approve'}
                                        </button>
                                    </div>
                                )}
                            </div>
                        );
                    })
                )}
            </div>

            {/* Simple Inline Reject Modal */}
            {rejectingId && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
                    <div className="bg-background p-6 rounded-xl border border-border shadow-lg max-w-sm w-full">
                        <h4 className="text-lg font-bold text-primary mb-4">Reject Request</h4>
                        <textarea 
                            className="w-full border border-border rounded-lg p-2 text-sm mb-4"
                            rows="3"
                            placeholder="Reason for rejection (optional)"
                            value={rejectReason}
                            onChange={(e) => setRejectReason(e.target.value)}
                        ></textarea>
                        <div className="flex justify-end gap-2">
                            <button 
                                onClick={() => setRejectingId(null)}
                                className="px-4 py-2 border border-border rounded-lg text-sm"
                            >
                                Cancel
                            </button>
                            <button 
                                onClick={confirmReject}
                                disabled={rejectLoanMutation.isPending}
                                className="px-4 py-2 bg-destructive text-white rounded-lg text-sm font-bold"
                            >
                                {rejectLoanMutation.isPending ? 'Rejecting...' : 'Confirm Reject'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
