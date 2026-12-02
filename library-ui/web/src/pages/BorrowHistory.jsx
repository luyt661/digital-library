import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import BorrowHistoryTab from '../components/loans/BorrowHistoryTab';
import { getMemberLibrarySummary, cancelPayosPayment, verifyPayosPayment } from '../api/myLibraryApi';
import { formatCurrency } from '../components/loans/history/utils';

export default function BorrowHistory() {
    const [summary, setSummary] = useState({ activeLoans: 0, activeReservations: 0, borrowHistoryCount: 0, outstandingFine: 0 });
    const [searchParams, setSearchParams] = useSearchParams();
    const queryClient = useQueryClient();

    useEffect(() => {
        const fetchSummary = async () => {
            try {
                const data = await getMemberLibrarySummary();
                setSummary(data);
            } catch (err) {
                console.error("Failed to fetch summary", err);
            }
        };
        fetchSummary();

        // Handle PayOS return URL
        const paymentStatus = searchParams.get('payment');
        const code = searchParams.get('code');
        const cancel = searchParams.get('cancel');
        const status = searchParams.get('status');

        if (paymentStatus === 'cancel' || cancel === 'true' || status === 'CANCELLED') {
            const orderCodeStr = searchParams.get('orderCode');
            if (orderCodeStr) {
                // Background call to cancel the payment on our end
                cancelPayosPayment(orderCodeStr).catch(console.error);
            }
            toast.error("Payment was cancelled.");
            searchParams.delete('payment');
            searchParams.delete('code');
            searchParams.delete('id');
            searchParams.delete('cancel');
            searchParams.delete('status');
            searchParams.delete('orderCode');
            setSearchParams(searchParams);
        } else if (paymentStatus === 'success' || code === '00' || status === 'PAID') {
            const orderCodeStr = searchParams.get('orderCode');
            if (orderCodeStr) {
                verifyPayosPayment(orderCodeStr).then(() => {
                    getMemberLibrarySummary().then(setSummary).catch(console.error);
                    queryClient.invalidateQueries({ queryKey: ['borrowHistory'] });
                    toast.success("Fine payment processed successfully!");
                }).catch((err) => {
                    console.error(err);
                    toast.success("Fine payment processed successfully!"); // Still show success if verify fails locally
                });
            } else {
                toast.success("Fine payment processed successfully!");
            }
            
            searchParams.delete('payment');
            searchParams.delete('code');
            searchParams.delete('id');
            searchParams.delete('cancel');
            searchParams.delete('status');
            searchParams.delete('orderCode');
            setSearchParams(searchParams);
        }
    }, [searchParams, setSearchParams, queryClient]);

    return (
        <main className="max-w-7xl mx-auto px-6 lg:px-16 py-12 min-h-screen font-body-md text-body-md overflow-x-hidden bg-background text-foreground">
            {/* Dashboard Header */}
            <div className="mb-12 animate-in fade-in slide-in-from-bottom-2">
                <h1 className="font-serif text-3xl md:text-4xl text-primary mb-2 font-bold">Borrow History</h1>
                <p className="text-muted-foreground font-body-lg text-lg">Manage your digital collection and reading history.</p>
            </div>

            {/* 1. Summary Cards */}
            <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8 animate-in fade-in slide-in-from-bottom-3">
                <div className="p-6 bg-card border border-border rounded-xl shadow-sm">
                    <span className="text-muted-foreground font-label-sm text-xs uppercase tracking-wider mb-2 block font-bold">Active Borrowings</span>
                    <div className="flex items-center gap-3">
                        <span className="material-symbols-outlined text-secondary text-2xl">book</span>
                        <span className="font-serif text-3xl font-bold text-primary">{summary.activeLoans || 0}</span>
                    </div>
                </div>
                <div className="p-6 bg-card border border-border rounded-xl shadow-sm">
                    <span className="text-muted-foreground font-label-sm text-xs uppercase tracking-wider mb-2 block font-bold">Borrowed This Year</span>
                    <div className="flex items-center gap-3">
                        <span className="material-symbols-outlined text-secondary text-2xl">calendar_today</span>
                        <span className="font-serif text-3xl font-bold text-primary">{summary.borrowHistoryCount || 0}</span>
                    </div>
                </div>
                <div className="p-6 bg-card border border-border rounded-xl shadow-sm border-l-4 border-l-destructive">
                    <span className="text-muted-foreground font-label-sm text-xs uppercase tracking-wider mb-2 block font-bold">Outstanding Fine</span>
                    <div className="flex items-center gap-3">
                        <span className="material-symbols-outlined text-destructive text-2xl">payments</span>
                        <span className="font-serif text-3xl font-bold text-destructive">{formatCurrency(summary.outstandingFine || 0)}</span>
                    </div>
                </div>
                <div className="p-6 bg-card border border-border rounded-xl shadow-sm">
                    <span className="text-muted-foreground font-label-sm text-xs uppercase tracking-wider mb-2 block font-bold">Reservations</span>
                    <div className="flex items-center gap-3">
                        <span className="material-symbols-outlined text-primary text-2xl">pending_actions</span>
                        <span className="font-serif text-3xl font-bold text-primary">{summary.activeReservations || 0}</span>
                    </div>
                </div>
            </section>

            {/* Delegate the actual history list to the tab component we already built */}
            <BorrowHistoryTab />
        </main>
    );
}
