import React, { useState, useEffect, useCallback } from 'react';
import { toast } from 'react-hot-toast';
import { getReturnedLoansList, getReturnedLoanDetail } from '../../api/returnedLoansApi';

export const ReturnBooks = () => {
    const [loans, setLoans] = useState([]);
    const [loading, setLoading] = useState(false);
    const [page, setPage] = useState(0);
    const [size, setSize] = useState(10);
    const [totalPages, setTotalPages] = useState(1);
    const [totalElements, setTotalElements] = useState(0);
    
    // Search params
    const [keyword, setKeyword] = useState('');
    const [debouncedKeyword, setDebouncedKeyword] = useState('');

    const [selectedLoanId, setSelectedLoanId] = useState(null);
    const [isDrawerOpen, setIsDrawerOpen] = useState(false);

    const loadList = useCallback(async () => {
        try {
            setLoading(true);
            const data = await getReturnedLoansList({
                page,
                size,
                keyword: debouncedKeyword,
                sortBy: 'updatedAt',
                sortDir: 'desc'
            });
            setLoans(data.content);
            setTotalPages(data.totalPages);
            setTotalElements(data.totalElements);
        } catch (error) {
            console.error("Failed to load returned loans", error);
        } finally {
            setLoading(false);
        }
    }, [page, size, debouncedKeyword]);

    useEffect(() => {
        loadList();
    }, [loadList]);

    useEffect(() => {
        const handleOpenDrawer = (e) => {
            if (e.detail && e.detail.loanId) {
                openDrawer(e.detail.loanId);
            }
        };
        window.addEventListener('openReturnedLoansDrawer', handleOpenDrawer);
        return () => {
            window.removeEventListener('openReturnedLoansDrawer', handleOpenDrawer);
        };
    }, []);

    const handleSearch = () => {
        setPage(0);
        setDebouncedKeyword(keyword);
    };

    const handleKeyDown = (e) => {
        if (e.key === 'Enter') handleSearch();
    };

    const formatDate = (dateString) => {
        if (!dateString) return 'N/A';
        const date = new Date(dateString);
        return date.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
    };

    const openDrawer = (id) => {
        setSelectedLoanId(id);
        setIsDrawerOpen(true);
    };

    return (
        <div className="space-y-6">
            {/* Control Panel */}
            <div className="bg-card border border-border p-4 rounded-xl shadow-sm flex flex-wrap gap-4 items-center justify-between">
                <div className="flex-1 min-w-[250px] relative">
                    <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">search</span>
                    <input 
                        type="text" 
                        placeholder="Search by Loan ID, Member Name, or Book Title..."
                        className="w-full pl-10 pr-4 py-2.5 bg-background border border-input rounded-xl focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent text-sm"
                        value={keyword}
                        onChange={(e) => setKeyword(e.target.value)}
                        onKeyDown={handleKeyDown}
                    />
                </div>
            </div>

            {/* Table */}
            <div className="bg-card border border-border rounded-xl shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-muted/50 border-b border-border">
                                <th className="p-4 text-xs font-bold text-muted-foreground uppercase tracking-wider whitespace-nowrap">Loan ID</th>
                                <th className="p-4 text-xs font-bold text-muted-foreground uppercase tracking-wider whitespace-nowrap">Member</th>
                                <th className="p-4 text-xs font-bold text-muted-foreground uppercase tracking-wider min-w-[200px]">Books</th>
                                <th className="p-4 text-xs font-bold text-muted-foreground uppercase tracking-wider text-center">Total</th>
                                <th className="p-4 text-xs font-bold text-muted-foreground uppercase tracking-wider whitespace-nowrap text-center">Borrowed Date</th>
                                <th className="p-4 text-xs font-bold text-muted-foreground uppercase tracking-wider whitespace-nowrap text-center">Returned Date</th>
                                <th className="p-4 text-xs font-bold text-muted-foreground uppercase tracking-wider text-center">Status</th>
                                <th className="p-4 text-xs font-bold text-muted-foreground uppercase tracking-wider text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-border">
                            {loading && loans.length === 0 ? (
                                <tr><td colSpan="8" className="p-8 text-center text-muted-foreground"><span className="material-symbols-outlined animate-spin text-3xl">progress_activity</span></td></tr>
                            ) : loans.length === 0 ? (
                                <tr><td colSpan="8" className="p-8 text-center text-muted-foreground">No returned loans found.</td></tr>
                            ) : (
                                loans.map(loan => (
                                    <tr key={loan.loanId} className="hover:bg-muted/30 transition-colors group cursor-pointer" onClick={() => openDrawer(loan.loanId)}>
                                        <td className="p-4">
                                            <span className="font-mono text-sm font-medium">#L-{loan.loanId}</span>
                                        </td>
                                        <td className="p-4">
                                            <div className="flex items-center gap-3">
                                                <div className="w-8 h-8 rounded-full bg-primary/10 text-primary flex items-center justify-center font-bold text-xs shrink-0 overflow-hidden">
                                                    {loan.avatar ? <img src={loan.avatar} alt={loan.memberName} className="w-full h-full object-cover" /> : loan.memberName?.substring(0, 2).toUpperCase() || 'NA'}
                                                </div>
                                                <div>
                                                    <p className="text-sm font-bold text-foreground line-clamp-1">{loan.memberName}</p>
                                                    <p className="text-xs text-muted-foreground font-mono">{loan.membershipNumber}</p>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="p-4">
                                            <p className="text-sm text-foreground line-clamp-2 max-w-[250px]" title={loan.bookTitles}>{loan.bookTitles}</p>
                                        </td>
                                        <td className="p-4 text-center">
                                            <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-secondary text-secondary-foreground text-xs font-bold">
                                                {loan.totalBooks}
                                            </span>
                                        </td>
                                        <td className="p-4 text-center">
                                            <span className="text-sm">{formatDate(loan.borrowedDate)}</span>
                                        </td>
                                        <td className="p-4 text-center">
                                            <span className="text-sm font-medium">{formatDate(loan.returnedDate)}</span>
                                        </td>
                                        <td className="p-4 text-center">
                                            <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-green-100 text-green-700`}>
                                                <span className="material-symbols-outlined text-[14px]">check_circle</span>
                                                COMPLETED
                                            </span>
                                        </td>
                                        <td className="p-4 text-right">
                                            <button 
                                                className="p-2 text-muted-foreground hover:text-primary hover:bg-primary/10 transition-colors rounded-lg"
                                                onClick={(e) => { e.stopPropagation(); openDrawer(loan.loanId); }}
                                                title="View Details"
                                            >
                                                <span className="material-symbols-outlined text-[20px]">visibility</span>
                                            </button>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
                {/* Pagination */}
                <div className="p-4 border-t border-border flex items-center justify-between bg-muted/20">
                    <span className="text-sm text-muted-foreground">Showing {loans.length} of {totalElements}</span>
                    <div className="flex gap-2">
                        <button 
                            className="px-3 py-1.5 border border-border rounded-lg text-sm font-medium hover:bg-muted disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                            onClick={() => setPage(p => Math.max(0, p - 1))}
                            disabled={page === 0 || loading}
                        >
                            Previous
                        </button>
                        <button 
                            className="px-3 py-1.5 border border-border rounded-lg text-sm font-medium hover:bg-muted disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                            onClick={() => setPage(p => Math.min(totalPages - 1, p + 1))}
                            disabled={page >= totalPages - 1 || loading}
                        >
                            Next
                        </button>
                    </div>
                </div>
            </div>

            <ReturnBooksDrawer 
                isOpen={isDrawerOpen} 
                onClose={() => setIsDrawerOpen(false)} 
                loanId={selectedLoanId} 
                formatDate={formatDate}
            />
        </div>
    );
};

export const ReturnBooksDrawer = ({ isOpen, onClose, loanId, formatDate }) => {
    const [detail, setDetail] = useState(null);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (isOpen && loanId) {
            loadDetail();
        } else {
            setDetail(null);
        }
    }, [isOpen, loanId]);

    const loadDetail = async () => {
        try {
            setLoading(true);
            const data = await getReturnedLoanDetail(loanId);
            setDetail(data);
        } catch (error) {
            console.error("Failed to load loan detail", error);
            toast.error("Failed to load loan detail");
        } finally {
            setLoading(false);
        }
    };

    return (
        <>
            {/* Overlay */}
            {isOpen && (
                <div 
                    className="fixed inset-0 bg-background/80 backdrop-blur-sm z-[100] transition-opacity duration-300" 
                    onClick={onClose}
                ></div>
            )}

            {/* Drawer */}
            <aside 
                className={`fixed top-0 right-0 h-full w-full max-w-md bg-card border-l border-border shadow-2xl z-[110] transform transition-transform duration-300 ease-in-out flex flex-col ${
                    isOpen ? 'translate-x-0' : 'translate-x-full'
                }`}
            >
                {/* Drawer Header */}
                <div className="flex items-center justify-between p-6 border-b border-border bg-muted/20">
                    <div>
                        <h3 className="text-xl font-bold text-primary flex items-center gap-2">
                            <span className="material-symbols-outlined text-[24px]">history</span>
                            Loan Details
                        </h3>
                        {detail && <p className="text-sm text-muted-foreground font-mono mt-1">ID: #L-{detail.loan.loanId}</p>}
                    </div>
                    <button 
                        className="p-2 hover:bg-muted rounded-full transition-colors text-muted-foreground"
                        onClick={onClose}
                    >
                        <span className="material-symbols-outlined text-[20px]">close</span>
                    </button>
                </div>

                {/* Drawer Body */}
                <div className="flex-1 overflow-y-auto p-6 space-y-8 custom-scrollbar">
                    {loading ? (
                        <div className="flex flex-col items-center justify-center h-40 text-muted-foreground">
                            <span className="material-symbols-outlined animate-spin text-4xl mb-2">progress_activity</span>
                            <p className="text-sm">Loading details...</p>
                        </div>
                    ) : detail ? (
                        <>
                            {/* Member Snapshot */}
                            <section>
                                <h4 className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-3">Borrower Info</h4>
                                <div className="bg-background border border-border p-4 rounded-xl flex items-center gap-4">
                                    <div className="w-12 h-12 rounded-full bg-primary/10 text-primary flex items-center justify-center font-bold text-lg shrink-0 overflow-hidden">
                                        {detail.member.avatar ? <img src={detail.member.avatar} alt={detail.member.fullName} className="w-full h-full object-cover" /> : detail.member.fullName?.substring(0, 2).toUpperCase() || 'NA'}
                                    </div>
                                    <div>
                                        <p className="text-base font-bold text-foreground leading-tight">{detail.member.fullName}</p>
                                        <p className="text-sm text-muted-foreground font-mono mt-0.5">{detail.member.membershipNumber}</p>
                                        <div className="flex gap-3 mt-1.5">
                                            <p className="text-xs text-muted-foreground flex items-center gap-1"><span className="material-symbols-outlined text-[14px]">call</span> {detail.member.phone || 'N/A'}</p>
                                            <p className="text-xs text-muted-foreground flex items-center gap-1"><span className="material-symbols-outlined text-[14px]">mail</span> {detail.member.email || 'N/A'}</p>
                                        </div>
                                    </div>
                                </div>
                            </section>

                            {/* Books List */}
                            <section>
                                <div className="flex items-center justify-between mb-3">
                                    <h4 className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Returned Books ({detail.loan.totalItems})</h4>
                                </div>
                                <div className="space-y-3">
                                    {detail.borrowedBooks?.map((book) => (
                                        <div key={book.loanItemId} className="bg-background border border-border rounded-xl p-3 flex gap-3">
                                            <div className="w-12 h-16 rounded overflow-hidden bg-muted shrink-0 shadow-sm">
                                                {book.coverImage ? (
                                                    <img src={book.coverImage} alt={book.bookTitle} className="w-full h-full object-cover" />
                                                ) : (
                                                    <div className="w-full h-full flex items-center justify-center bg-secondary/20 text-secondary">
                                                        <span className="material-symbols-outlined text-[20px]">book</span>
                                                    </div>
                                                )}
                                            </div>
                                            <div className="flex-1 min-w-0 flex flex-col justify-between">
                                                <div>
                                                    <div className="flex justify-between items-start mb-1">
                                                        <div className="flex items-center gap-2">
                                                            <h5 className="text-sm font-bold text-primary max-w-[200px] truncate" title={book.bookTitle}>{book.bookTitle || 'Unknown'}</h5>
                                                            {book.currentStatus === 'RETURNED' && <span className="bg-green-100 text-green-700 text-[10px] px-2 py-0.5 rounded-full font-bold flex items-center gap-1"><span className="material-symbols-outlined text-[12px]">check_circle</span>RETURNED</span>}
                                                            {book.currentStatus === 'LOST' && <span className="bg-destructive text-destructive-foreground text-[10px] px-2 py-0.5 rounded-full font-bold flex items-center gap-1"><span className="material-symbols-outlined text-[12px]">warning</span>LOST</span>}
                                                        </div>
                                                    </div>
                                                    <p className="text-xs text-muted-foreground mb-2">by {book.author || 'Unknown'}</p>
                                                    <div className="flex items-center justify-between bg-muted/30 p-2 rounded-lg border border-border/50">
                                                        <p className="text-[11px] text-muted-foreground">Barcode: <span className="font-medium text-foreground">{book.barcode || 'N/A'}</span></p>
                                                        <p className="text-[11px] text-muted-foreground">Shelf: <span className="font-medium text-foreground">{book.shelfCode || 'N/A'}</span></p>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </section>
                        </>
                    ) : (
                        <div className="text-center text-muted-foreground">Failed to load detail</div>
                    )}
                </div>
            </aside>
        </>
    );
};
