import React, { useState } from 'react';
import BorrowRequests from './BorrowRequests';
import { PickupTab as ReadyForPickup } from './ReadyForPickup';
import { ActiveLoans } from './ActiveLoans';
import { ReturnBooks } from './ReturnBooks';

export default function AdminRequests() {
    const [activeTab, setActiveTab] = useState('borrow');

    return (
        <div className="space-y-8 relative">
            {/* Header Section */}
            <div>
                <h2 className="text-3xl font-bold text-primary mb-2">Request Management</h2>
                <p className="text-lg text-muted-foreground max-w-2xl">Review borrowing requests and manage reservation workflows for the institutional collection.</p>
            </div>

            {/* TAB NAVIGATION */}
            <div className="flex gap-4 border-b border-border/50 sticky top-0 bg-background z-10 pt-2 mb-8">
                <button 
                    onClick={() => setActiveTab('borrow')}
                    className={`pb-4 px-4 font-bold text-sm transition-all border-b-2 relative ${
                        activeTab === 'borrow' 
                        ? 'text-primary border-primary' 
                        : 'text-muted-foreground border-transparent hover:text-foreground'
                    }`}
                >
                    Borrow Requests
                    {activeTab === 'borrow' && <div className="absolute inset-0 bg-primary/5 rounded-t-lg -z-10"></div>}
                </button>
                <button 
                    onClick={() => setActiveTab('pickup')}
                    className={`pb-4 px-4 font-bold text-sm transition-all border-b-2 relative ${
                        activeTab === 'pickup' 
                        ? 'text-primary border-primary' 
                        : 'text-muted-foreground border-transparent hover:text-foreground'
                    }`}
                >
                    Ready for Pickup
                    {activeTab === 'pickup' && <div className="absolute inset-0 bg-primary/5 rounded-t-lg -z-10"></div>}
                </button>
                <button 
                    onClick={() => setActiveTab('active')}
                    className={`pb-4 px-4 font-bold text-sm transition-all border-b-2 relative ${
                        activeTab === 'active' 
                        ? 'text-primary border-primary' 
                        : 'text-muted-foreground border-transparent hover:text-foreground'
                    }`}
                >
                    Active Loans
                    {activeTab === 'active' && <div className="absolute inset-0 bg-primary/5 rounded-t-lg -z-10"></div>}
                </button>
                <button 
                    onClick={() => setActiveTab('return')}
                    className={`pb-4 px-4 font-bold text-sm transition-all border-b-2 relative ${
                        activeTab === 'return' 
                        ? 'text-primary border-primary' 
                        : 'text-muted-foreground border-transparent hover:text-foreground'
                    }`}
                >
                    Return Books
                    {activeTab === 'return' && <div className="absolute inset-0 bg-primary/5 rounded-t-lg -z-10"></div>}
                </button>
            </div>

            {/* TAB CONTENT */}
            <div className="animate-in fade-in duration-300">
                {activeTab === 'borrow' && <BorrowRequests />}
                {activeTab === 'pickup' && <ReadyForPickup />}
                {activeTab === 'active' && <ActiveLoans />}
                {activeTab === 'return' && <ReturnBooks />}
            </div>
        </div>
    );
}
