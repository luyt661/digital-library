import React, { useState, useEffect, useCallback } from 'react';
import { toast } from 'react-hot-toast';
import { getActiveLoansStats, getActiveLoansList, getActiveLoanDetail, exportActiveLoans, returnActiveLoan } from '../../api/activeLoansApi';
import BarcodeScannerModal from '../../components/common/BarcodeScannerModal';

export const ActiveLoans = () => {
    const [stats, setStats] = useState({
        totalActiveLoans: 0,
        currentlyBorrowedBooks: 0,
        overdueLoans: 0,
        dueToday: 0
    });
    
    const [loans, setLoans] = useState([]);
    const [loading, setLoading] = useState(true);
    const [totalElements, setTotalElements] = useState(0);
    const [totalPages, setTotalPages] = useState(0);
    
    // Filters and Pagination
    const [page, setPage] = useState(0);
    const [keyword, setKeyword] = useState('');
    const [statusFilter, setStatusFilter] = useState('');
    const [dueDateFilter, setDueDateFilter] = useState('');

    const [selectedLoanId, setSelectedLoanId] = useState(null);
    const [isDrawerOpen, setIsDrawerOpen] = useState(false);

    const loadStats = useCallback(async () => {
        try {
            const data = await getActiveLoansStats();
            setStats(data);
        } catch (error) {
            console.error("Failed to load active loans stats", error);
            toast.error("Failed to load statistics", {
                position: 'top-right',
                style: { background: '#ef4444', color: '#fff' }
            });
        }
    }, []);

    const loadList = useCallback(async () => {
        try {
            setLoading(true);
            const params = {
                page,
                size: 10,
                sort: 'loanId,desc',
                keyword: keyword || undefined,
                loanStatusFilter: statusFilter !== 'All Statuses' && statusFilter ? statusFilter.toUpperCase().replace(' ', '_') : undefined,
                dueDateFilter: dueDateFilter || undefined
            };
            const data = await getActiveLoansList(params);
            setLoans(data.content);
            setTotalElements(data.totalElements);
            setTotalPages(data.totalPages);
        } catch (error) {
            console.error("Failed to load active loans list", error);
            toast.error("Failed to load active loans", {
                position: 'top-right',
                style: { background: '#ef4444', color: '#fff' }
            });
        } finally {
            setLoading(false);
        }
    }, [page, keyword, statusFilter, dueDateFilter]);

    useEffect(() => {
        loadStats();
        loadList();
    }, [loadList, loadStats]);

    useEffect(() => {
        const handleOpenDrawer = (e) => {
            if (e.detail && e.detail.loanId) {
                openDrawer(e.detail.loanId);
            }
        };
        const handleLoanReturned = () => {
            loadStats();
            loadList();
        };
        window.addEventListener('openActiveLoansDrawer', handleOpenDrawer);
        window.addEventListener('loanReturned', handleLoanReturned);
        return () => {
            window.removeEventListener('openActiveLoansDrawer', handleOpenDrawer);
            window.removeEventListener('loanReturned', handleLoanReturned);
        };
    }, [loadList, loadStats]);

    const handleSearch = () => {
        setPage(0);
        loadList();
    };

    const handleExport = async () => {
        try {
            const params = {
                keyword: keyword || undefined,
                loanStatusFilter: statusFilter !== 'All Statuses' && statusFilter ? statusFilter.toUpperCase().replace(' ', '_') : undefined,
                dueDateFilter: dueDateFilter || undefined,
                format: 'CSV'
            };
            const blob = await exportActiveLoans(params);
            const url = window.URL.createObjectURL(new Blob([blob]));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', `active-loans-${Date.now()}.csv`);
            document.body.appendChild(link);
            link.click();
            link.parentNode.removeChild(link);
        } catch (error) {
            console.error("Export failed", error);
            toast.error("Failed to export data", { position: 'top-right' });
        }
    };

    const openDrawer = (loanId) => {
        setSelectedLoanId(loanId);
        setIsDrawerOpen(true);
    };

    const closeDrawer = () => {
        setIsDrawerOpen(false);
        setTimeout(() => setSelectedLoanId(null), 300);
    };

    const formatDate = (dateString) => {
        if (!dateString) return 'N/A';
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' });
    };

    return (
        <div className="space-y-8 animate-in fade-in duration-300">
            {/* SUMMARY CARDS SECTION */}
            <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                <div className="bg-card p-6 rounded-xl border border-border flex flex-col gap-2">
                    <div className="flex items-center justify-between">
                        <span className="p-2 bg-primary/10 text-primary rounded-lg material-symbols-outlined">menu_book</span>
                        {/* <span className="text-sm text-muted-foreground">+2.4% vs last mo</span> */}
                    </div>
                    <p className="text-sm text-muted-foreground font-medium mt-2">Currently Borrowed Books</p>
                    <p className="text-2xl font-extrabold text-primary">{stats.currentlyBorrowedBooks}</p>
                </div>
                
                <div className="bg-card p-6 rounded-xl border border-border flex flex-col gap-2">
                    <div className="flex items-center justify-between">
                        <span className="p-2 bg-primary text-primary-foreground rounded-lg material-symbols-outlined">sync_alt</span>
                    </div>
                    <p className="text-sm text-muted-foreground font-medium mt-2">Active Loans</p>
                    <p className="text-2xl font-extrabold text-primary">{stats.totalActiveLoans}</p>
                </div>
                
                <div className="bg-card p-6 rounded-xl border border-border flex flex-col gap-2">
                    <div className="flex items-center justify-between">
                        <span className="p-2 bg-destructive/10 text-destructive rounded-lg material-symbols-outlined">warning</span>
                        <span className="text-sm text-destructive font-bold">High Priority</span>
                    </div>
                    <p className="text-sm text-muted-foreground font-medium mt-2">Overdue Loans</p>
                    <p className="text-2xl font-extrabold text-primary">{stats.overdueLoans}</p>
                </div>
                
                <div className="bg-card p-6 rounded-xl border border-border flex flex-col gap-2">
                    <div className="flex items-center justify-between">
                        <span className="p-2 bg-primary/10 text-primary rounded-lg material-symbols-outlined">today</span>
                        <span className="text-sm text-muted-foreground">Expiring Today</span>
                    </div>
                    <p className="text-sm text-muted-foreground font-medium mt-2">Due Today</p>
                    <p className="text-2xl font-extrabold text-primary">{stats.dueToday}</p>
                </div>
            </section>

            {/* SEARCH & FILTER SECTION */}
            <section className="bg-card p-6 rounded-xl border border-border shadow-sm">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                    <div className="flex flex-col gap-2">
                        <label className="text-xs text-muted-foreground font-bold px-1 uppercase">Search Loan</label>
                        <div className="relative">
                            <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground text-[20px]">search</span>
                            <input 
                                className="w-full border-border bg-background rounded-xl pl-10 pr-4 py-2.5 text-sm focus:border-primary focus:ring-1 focus:ring-primary" 
                                placeholder="Loan ID, Member Name, Book..." 
                                type="text"
                                value={keyword}
                                onChange={(e) => setKeyword(e.target.value)}
                                onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                            />
                        </div>
                    </div>
                    <div className="flex flex-col gap-2">
                        <label className="text-xs text-muted-foreground font-bold px-1 uppercase">Status</label>
                        <select 
                            className="border-border bg-background rounded-xl py-2.5 text-sm focus:border-primary"
                            value={statusFilter}
                            onChange={(e) => setStatusFilter(e.target.value)}
                        >
                            <option>All Statuses</option>
                            <option>Active</option>
                            <option>Overdue</option>
                            <option>Due Today</option>
                        </select>
                    </div>
                    <div className="flex flex-col gap-2">
                        <label className="text-xs text-muted-foreground font-bold px-1 uppercase">Due Date</label>
                        <input 
                            className="border-border bg-background rounded-xl py-2.5 text-sm focus:border-primary" 
                            type="date"
                            value={dueDateFilter}
                            onChange={(e) => setDueDateFilter(e.target.value)}
                        />
                    </div>
                    <div className="flex items-end gap-3">
                        <button onClick={handleSearch} className="flex-1 bg-primary text-primary-foreground font-bold py-2.5 rounded-xl hover:opacity-90 transition-opacity shadow-sm">Search</button>
                        <button className="p-2.5 border border-border rounded-xl text-muted-foreground hover:bg-muted transition-colors">
                            <span className="material-symbols-outlined">filter_list</span>
                        </button>
                        <button onClick={handleExport} className="p-2.5 border border-border rounded-xl text-muted-foreground hover:bg-muted transition-colors" title="Export CSV">
                            <span className="material-symbols-outlined">ios_share</span>
                        </button>
                    </div>
                </div>
            </section>

            {/* TABLE SECTION */}
            <section className="bg-card rounded-xl border border-border overflow-hidden shadow-sm">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead className="bg-muted/50 sticky top-0 z-10 border-b border-border">
                            <tr>
                                <th className="px-6 py-4 text-xs font-extrabold text-muted-foreground uppercase tracking-wider">Loan ID</th>
                                <th className="px-6 py-4 text-xs font-extrabold text-muted-foreground uppercase tracking-wider">Member</th>
                                <th className="px-6 py-4 text-xs font-extrabold text-muted-foreground uppercase tracking-wider">Borrowed Books</th>
                                <th className="px-6 py-4 text-xs font-extrabold text-muted-foreground uppercase tracking-wider">Dates</th>
                                <th className="px-6 py-4 text-xs font-extrabold text-muted-foreground uppercase tracking-wider">Time Left</th>
                                <th className="px-6 py-4 text-xs font-extrabold text-muted-foreground uppercase tracking-wider">Status</th>
                                <th className="px-6 py-4 text-xs font-extrabold text-muted-foreground uppercase tracking-wider text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-border/50">
                            {loading ? (
                                <tr>
                                    <td colSpan="7" className="px-6 py-8 text-center text-muted-foreground">Loading...</td>
                                </tr>
                            ) : loans.length === 0 ? (
                                <tr>
                                    <td colSpan="7" className="px-6 py-8 text-center text-muted-foreground">No active loans found.</td>
                                </tr>
                            ) : (
                                loans.map((loan) => (
                                    <tr key={loan.loanId} className="hover:bg-primary/5 transition-colors cursor-pointer" onClick={() => openDrawer(loan.loanId)}>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <span className="text-sm font-bold text-primary">#L-{loan.loanId}</span>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="flex items-center gap-3">
                                                {loan.avatar ? (
                                                    <img src={loan.avatar} alt="Avatar" className="w-8 h-8 rounded-full border border-border object-cover" />
                                                ) : (
                                                    <div className="w-8 h-8 rounded-full bg-primary/20 text-primary flex items-center justify-center font-bold text-xs uppercase">
                                                        {loan.memberName ? loan.memberName.substring(0, 2) : 'U'}
                                                    </div>
                                                )}
                                                <div>
                                                    <p className="text-sm font-bold text-primary">{loan.memberName}</p>
                                                    <p className="text-xs text-muted-foreground">{loan.membershipNumber || 'Unknown'}</p>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <p className="text-sm text-primary font-medium truncate max-w-[200px]" title={loan.bookTitles}>
                                                {loan.bookTitles ? loan.bookTitles.split(',')[0] : 'N/A'}
                                            </p>
                                            {loan.totalBooks > 1 && (
                                                <p className="text-xs text-muted-foreground">+{loan.totalBooks - 1} other</p>
                                            )}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <p className="text-xs text-muted-foreground">Borrowed: <span className="text-foreground font-medium">{formatDate(loan.borrowedDate)}</span></p>
                                            <p className="text-xs text-muted-foreground">Due: <span className="text-foreground font-medium">{formatDate(loan.nearestDueDate)}</span></p>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <span className={`text-sm font-bold ${loan.overdueDays > 0 ? 'text-destructive' : loan.remainingDays === 'Today' ? 'text-amber-600' : 'text-primary'}`}>
                                                {loan.remainingDays}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <span className={`px-3 py-1 rounded-full text-xs font-bold border ${loan.overdueDays > 0 ? 'bg-destructive/10 text-destructive border-destructive/20' : loan.remainingDays === 'Today' ? 'bg-amber-100 text-amber-700 border-amber-200' : 'bg-primary/10 text-primary border-primary/20'}`}>
                                                {loan.overdueDays > 0 ? 'Overdue' : loan.remainingDays === 'Today' ? 'Due Today' : 'Active'}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-right">
                                            <button className="p-2 text-muted-foreground hover:text-primary transition-colors">
                                                <span className="material-symbols-outlined">visibility</span>
                                            </button>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
                <div className="px-6 py-4 bg-muted/20 border-t border-border flex items-center justify-between">
                    <p className="text-xs font-bold text-muted-foreground">Showing {page * 10 + (loans.length > 0 ? 1 : 0)} to {page * 10 + loans.length} of {totalElements} entries</p>
                    <div className="flex gap-2">
                        <button 
                            disabled={page === 0} 
                            onClick={() => setPage(p => p - 1)}
                            className="px-4 py-2 border border-border rounded-xl text-sm font-bold hover:bg-muted transition-colors disabled:opacity-50"
                        >
                            Previous
                        </button>
                        <button className="px-4 py-2 bg-primary text-primary-foreground rounded-xl text-sm font-bold">{page + 1}</button>
                        <button 
                            disabled={page >= totalPages - 1} 
                            onClick={() => setPage(p => p + 1)}
                            className="px-4 py-2 border border-border rounded-xl text-sm font-bold hover:bg-muted transition-colors disabled:opacity-50"
                        >
                            Next
                        </button>
                    </div>
                </div>
            </section>
            
            <ActiveLoansDrawer isOpen={isDrawerOpen} onClose={closeDrawer} loanId={selectedLoanId} formatDate={formatDate} />
        </div>
    );
};

export const ActiveLoansDrawer = ({ isOpen, onClose, loanId, formatDate }) => {
    const [detail, setDetail] = useState(null);
    const [loading, setLoading] = useState(false);
    const [bookStatuses, setBookStatuses] = useState({});
    const [scanningBookId, setScanningBookId] = useState(null);
    const [showScanner, setShowScanner] = useState(false);
    const [barcodeInput, setBarcodeInput] = useState('');
    const [isReturning, setIsReturning] = useState(false);
    
    const [lostConfirmBookId, setLostConfirmBookId] = useState(null);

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
            const data = await getActiveLoanDetail(loanId);
            setDetail(data);
            const initialStatuses = {};
            data.borrowedBooks?.forEach(b => {
                if (b.currentStatus === 'RETURNED' || b.currentStatus === 'LOST') {
                    initialStatuses[b.loanItemId] = b.currentStatus;
                } else {
                    initialStatuses[b.loanItemId] = 'PENDING';
                }
            });
            setBookStatuses(initialStatuses);
        } catch (error) {
            console.error("Failed to load loan detail", error);
            toast.error("Failed to load loan detail");
        } finally {
            setLoading(false);
        }
    };

    const handleScanSubmit = (e) => {
        e.preventDefault();
        verifyBarcode(barcodeInput.trim());
    };

    const handleBarcodeScanned = (code) => {
        setBarcodeInput(code);
        verifyBarcode(code.trim());
    };

    const verifyBarcode = (code) => {
        const book = detail.borrowedBooks.find(b => b.loanItemId === scanningBookId);
        if (book && book.barcode === code) {
            setBookStatuses(prev => ({ ...prev, [scanningBookId]: 'RETURNED' }));
            setScanningBookId(null);
            setShowScanner(false);
            setBarcodeInput('');
            toast.success("Mã barcode hợp lệ.");
        } else {
            toast.error("Mã barcode không đúng với cuốn sách đã mượn!");
        }
    };

    const handleMarkLost = (loanItemId) => {
        setLostConfirmBookId(loanItemId);
    };

    const confirmMarkLost = () => {
        if (lostConfirmBookId) {
            setBookStatuses(prev => ({ ...prev, [lostConfirmBookId]: 'LOST' }));
            toast("Sách đã được đánh dấu là LOST.", { icon: '⚠️' });
            setLostConfirmBookId(null);
        }
    };

    const handleConfirmReturn = async () => {
        try {
            setIsReturning(true);
            const items = Object.entries(bookStatuses).map(([id, status]) => ({
                loanItemId: parseInt(id),
                status: status
            }));
            
            await returnActiveLoan(loanId, { items });
            toast.success("Trả sách thành công!");
            window.dispatchEvent(new Event('loanReturned'));
            onClose();
        } catch (error) {
            console.error(error);
            toast.error("Lỗi khi trả sách.");
        } finally {
            setIsReturning(false);
        }
    };

    const allVerified = detail?.borrowedBooks?.every(b => bookStatuses[b.loanItemId] !== 'PENDING');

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
                className={`fixed right-0 top-0 h-screen w-full max-w-[480px] bg-card z-[110] shadow-2xl transition-transform duration-300 ease-in-out flex flex-col ${isOpen ? 'translate-x-0' : 'translate-x-full'}`}
            >
                {/* Drawer Header */}
                <div className="p-6 border-b border-border flex items-center justify-between sticky top-0 bg-card z-10">
                    <h3 className="text-2xl font-bold text-primary">Loan Details</h3>
                    <button className="p-2 text-muted-foreground hover:bg-muted rounded-full" onClick={onClose}>
                        <span className="material-symbols-outlined">close</span>
                    </button>
                </div>

                <div className="flex-1 overflow-y-auto p-6 space-y-8">
                    {loading ? (
                        <div className="flex justify-center items-center h-40">
                            <span className="material-symbols-outlined animate-spin text-4xl text-primary">progress_activity</span>
                        </div>
                    ) : detail ? (
                        <>
                            {/* Member Info */}
                            <section>
                                <h4 className="text-xs font-extrabold text-muted-foreground uppercase mb-4 tracking-widest">Member Information</h4>
                                <div className="flex items-center gap-4 bg-muted/30 p-4 rounded-xl border border-border">
                                    {detail.member?.avatar ? (
                                        <img 
                                            src={detail.member.avatar} 
                                            alt={detail.member.fullName || 'Avatar'} 
                                            className="w-16 h-16 rounded-full border-2 border-background object-cover shadow-sm"
                                        />
                                    ) : (
                                        <div className="w-16 h-16 rounded-full border-2 border-background object-cover shadow-sm bg-primary/20 text-primary flex items-center justify-center font-bold text-xl uppercase">
                                            {detail.member?.fullName ? detail.member.fullName.substring(0, 2) : 'U'}
                                        </div>
                                    )}
                                    <div>
                                        <p className="text-lg font-bold text-primary">{detail.member?.fullName || 'Unknown'}</p>
                                        <p className="text-sm text-muted-foreground mb-1">Membership ID: {detail.member?.membershipNumber || 'Unknown'}</p>
                                        <div className="flex flex-col gap-1">
                                            <span className="flex items-center gap-2 text-xs text-muted-foreground">
                                                <span className="material-symbols-outlined text-[16px]">mail</span> {detail.member?.email || 'N/A'}
                                            </span>
                                            {detail.member?.phone && (
                                                <span className="flex items-center gap-2 text-xs text-muted-foreground">
                                                    <span className="material-symbols-outlined text-[16px]">call</span> {detail.member.phone}
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            </section>

                            {/* Loan Info */}
                            <section>
                                <h4 className="text-xs font-extrabold text-muted-foreground uppercase mb-4 tracking-widest">General Loan Info</h4>
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="p-4 border border-border rounded-xl bg-card">
                                        <p className="text-xs text-muted-foreground mb-1">Loan ID</p>
                                        <p className="text-sm font-bold text-primary">#L-{detail.loan?.loanId}</p>
                                    </div>
                                    <div className="p-4 border border-border rounded-xl bg-card">
                                        <p className="text-xs text-muted-foreground mb-1">Approved By</p>
                                        <p className="text-sm font-bold text-primary">System</p> {/* TODO: Add approved by */}
                                    </div>
                                    <div className="p-4 border border-border rounded-xl bg-card">
                                        <p className="text-xs text-muted-foreground mb-1">Borrowed Date</p>
                                        <p className="text-sm font-bold text-primary">{formatDate(detail.loan?.borrowedAt)}</p>
                                    </div>
                                    <div className="p-4 border border-border rounded-xl bg-card">
                                        <p className="text-xs text-muted-foreground mb-1">Total Items</p>
                                        <p className="text-sm font-bold text-primary">{detail.loan?.totalItems}</p>
                                    </div>
                                </div>
                            </section>

                            {/* Borrowed Books List */}
                            <section>
                                <div className="flex items-center justify-between mb-4">
                                    <h4 className="text-xs font-extrabold text-muted-foreground uppercase tracking-widest">Borrowed Books ({detail.borrowedBooks?.length || 0})</h4>
                                    <span className="px-2 py-0.5 bg-primary/10 text-primary text-xs font-bold rounded">
                                        {detail.borrowedBooks?.some(b => b.overdueDays > 0) ? 'Needs Attention' : 'All Active'}
                                    </span>
                                </div>
                                <div className="space-y-4">
                                    {detail.borrowedBooks?.map(book => (
                                        <div key={book.loanItemId} className="flex gap-4 border border-border p-4 rounded-xl hover:border-primary/50 transition-colors bg-card">
                                            {book.coverImage ? (
                                                <img className="w-20 h-28 rounded-lg object-cover shadow-sm" alt="Book" src={book.coverImage} />
                                            ) : (
                                                <div className="w-20 h-28 rounded-lg bg-muted flex items-center justify-center text-muted-foreground">
                                                    <span className="material-symbols-outlined">menu_book</span>
                                                </div>
                                            )}
                                            <div className="flex-1">
                                                <div className="flex justify-between items-start mb-1">
                                                    <div className="flex items-center gap-2">
                                                        <h5 className="text-sm font-bold text-primary max-w-[180px] truncate" title={book.bookTitle}>{book.bookTitle || 'Unknown'}</h5>
                                                        {bookStatuses[book.loanItemId] === 'RETURNED' && <span className="bg-green-100 text-green-700 text-[10px] px-2 py-0.5 rounded-full font-bold flex items-center gap-1"><span className="material-symbols-outlined text-[12px]">check_circle</span>VERIFIED</span>}
                                                        {bookStatuses[book.loanItemId] === 'LOST' && <span className="bg-destructive text-destructive-foreground text-[10px] px-2 py-0.5 rounded-full font-bold flex items-center gap-1"><span className="material-symbols-outlined text-[12px]">warning</span>LOST</span>}
                                                    </div>
                                                    <div className="flex gap-1">
                                                        {bookStatuses[book.loanItemId] === 'PENDING' && (
                                                            <>
                                                                <button 
                                                                    onClick={() => {
                                                                        setScanningBookId(book.loanItemId);
                                                                        setShowScanner(false);
                                                                    }}
                                                                    className="p-1.5 text-muted-foreground hover:text-primary hover:bg-primary/10 transition-colors rounded-md flex items-center justify-center" 
                                                                    title="Enter Barcode Manually"
                                                                >
                                                                    <span className="material-symbols-outlined text-[18px]">keyboard</span>
                                                                </button>
                                                                <button 
                                                                    onClick={() => {
                                                                        setScanningBookId(book.loanItemId);
                                                                        setShowScanner(true);
                                                                    }}
                                                                    className="p-1.5 text-muted-foreground hover:text-primary hover:bg-primary/10 transition-colors rounded-md flex items-center justify-center" 
                                                                    title="Scan Barcode with Camera"
                                                                >
                                                                    <span className="material-symbols-outlined text-[18px]">qr_code_scanner</span>
                                                                </button>
                                                                <button 
                                                                    onClick={() => handleMarkLost(book.loanItemId)}
                                                                    className="p-1.5 text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors rounded-md flex items-center justify-center" 
                                                                    title="Mark as Lost"
                                                                >
                                                                    <span className="material-symbols-outlined text-[18px]">warning</span>
                                                                </button>
                                                            </>
                                                        )}
                                                    </div>
                                                </div>
                                                <p className="text-xs text-muted-foreground mb-2">by {book.author || 'Unknown'}</p>
                                                <div className="grid grid-cols-2 gap-y-1">
                                                    <p className="text-[11px] text-muted-foreground">ISBN: <span className="font-medium text-foreground">{book.isbn || 'N/A'}</span></p>
                                                    <p className="text-[11px] text-muted-foreground text-right">Shelf: <span className="font-medium text-foreground">{book.shelfCode || 'N/A'}</span></p>
                                                    <p className="text-[11px] text-muted-foreground">Barcode: <span className="font-medium text-foreground">{book.barcode || 'N/A'}</span></p>
                                                    <p className="text-[11px] text-muted-foreground text-right">
                                                        Condition: <span className="text-green-600 font-bold">{book.conditionStatus || 'N/A'}</span>
                                                    </p>
                                                </div>
                                                <div className="mt-2 text-[11px] text-muted-foreground">
                                                    Due: <span className={`font-medium ${book.overdueDays > 0 ? 'text-destructive' : 'text-foreground'}`}>{formatDate(book.dueAt)}</span>
                                                    {book.overdueDays > 0 && <span className="text-destructive font-bold ml-2">(Overdue {book.overdueDays} days)</span>}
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
                
                {/* Drawer Footer */}
                <div className="p-6 border-t border-border bg-muted/20">
                    <button 
                        className="w-full py-3 px-4 bg-primary text-primary-foreground rounded-xl font-bold hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2" 
                        onClick={handleConfirmReturn}
                        disabled={!allVerified || isReturning || detail?.borrowedBooks?.length === 0}
                    >
                        {isReturning ? (
                            <><span className="material-symbols-outlined animate-spin text-[20px]">progress_activity</span> Processing...</>
                        ) : (
                            'Confirm Return'
                        )}
                    </button>
                </div>
            </aside>

            {/* Manual Barcode Input Modal */}
            {scanningBookId && !showScanner && (
                <div className="fixed inset-0 bg-background/80 backdrop-blur-sm z-[120] flex items-center justify-center">
                    <div className="bg-card border border-border p-6 rounded-2xl shadow-xl w-[90%] max-w-[400px]">
                        <div className="flex items-center justify-between mb-4">
                            <h3 className="text-lg font-bold text-primary">Nhập mã Barcode</h3>
                            <button 
                                className="p-1 text-muted-foreground hover:bg-muted rounded-full" 
                                onClick={() => { setScanningBookId(null); setBarcodeInput(''); }}
                            >
                                <span className="material-symbols-outlined">close</span>
                            </button>
                        </div>
                        <p className="text-sm text-muted-foreground mb-4">
                            Vui lòng nhập mã barcode của sách để xác nhận trả sách.
                        </p>
                        <form onSubmit={handleScanSubmit}>
                            <input 
                                type="text"
                                className="w-full bg-background border border-input rounded-xl px-4 py-3 mb-4 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent text-foreground font-mono"
                                placeholder="Nhập barcode..."
                                value={barcodeInput}
                                onChange={(e) => setBarcodeInput(e.target.value)}
                                autoFocus
                            />
                            <div className="flex gap-2 justify-end">
                                <button 
                                    type="button"
                                    className="px-4 py-2 border border-border text-muted-foreground rounded-xl hover:bg-muted font-medium transition-colors"
                                    onClick={() => { setScanningBookId(null); setBarcodeInput(''); }}
                                >
                                    Hủy
                                </button>
                                <button 
                                    type="submit"
                                    className="px-4 py-2 bg-primary text-primary-foreground rounded-xl font-medium hover:opacity-90 transition-opacity"
                                >
                                    Xác nhận
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Camera Barcode Scanner Modal */}
            <BarcodeScannerModal 
                isOpen={scanningBookId && showScanner} 
                onClose={() => {
                    setScanningBookId(null);
                    setShowScanner(false);
                }} 
                onScan={handleBarcodeScanned} 
            />

            {/* Lost Confirm Modal */}
            {lostConfirmBookId && (
                <div className="fixed inset-0 bg-background/80 backdrop-blur-sm z-[120] flex items-center justify-center">
                    <div className="bg-card border border-border p-6 rounded-2xl shadow-xl w-[90%] max-w-[400px]">
                        <div className="flex items-center justify-between mb-4 text-destructive">
                            <div className="flex items-center gap-2">
                                <span className="material-symbols-outlined text-[24px]">warning</span>
                                <h3 className="text-lg font-bold">Xác nhận làm mất sách</h3>
                            </div>
                            <button 
                                className="p-1 text-muted-foreground hover:bg-muted rounded-full" 
                                onClick={() => setLostConfirmBookId(null)}
                            >
                                <span className="material-symbols-outlined">close</span>
                            </button>
                        </div>
                        <p className="text-sm text-foreground mb-6">
                            Bạn có chắc chắn muốn đánh dấu sách này là <strong className="text-destructive">LOST (Đã mất)</strong> không? 
                            <br/><br/>
                            <span className="text-muted-foreground text-xs">Hành động này sẽ thay đổi trạng thái cuốn sách trên hệ thống thành LOST.</span>
                        </p>
                        <div className="flex gap-2 justify-end">
                            <button 
                                className="px-4 py-2 border border-border text-muted-foreground rounded-xl hover:bg-muted font-medium transition-colors"
                                onClick={() => setLostConfirmBookId(null)}
                            >
                                Hủy
                            </button>
                            <button 
                                className="px-4 py-2 bg-destructive text-destructive-foreground rounded-xl font-medium hover:opacity-90 transition-opacity"
                                onClick={confirmMarkLost}
                            >
                                Đánh dấu LOST
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
};
