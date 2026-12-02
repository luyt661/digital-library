import React, { useState, useEffect, useCallback } from 'react';
import { 
    getReadyForPickupSummary, 
    getReadyForPickupList, 
    getReadyForPickupDetail, 
    completePickup,
    exportReadyForPickup,
    removeReadyForPickupBook,
    changeReadyForPickupBarcode
} from '../../api/adminLoanApi';
import BarcodeScannerModal from '../../components/common/BarcodeScannerModal';
import apiClient from '../../api/apiClient';
import toast from 'react-hot-toast';

// Custom debounce function
const debounce = (func, delay) => {
    let timeoutId;
    return (...args) => {
        if (timeoutId) clearTimeout(timeoutId);
        timeoutId = setTimeout(() => {
            func.apply(null, args);
        }, delay);
    };
};

export const PickupTab = () => {
    const [summary, setSummary] = useState(null);
    const [requests, setRequests] = useState([]);
    const [loading, setLoading] = useState(false);
    
    // Pagination & Search
    const [page, setPage] = useState(0);
    const [totalPages, setTotalPages] = useState(1);
    const [totalElements, setTotalElements] = useState(0);
    const [keyword, setKeyword] = useState('');
    const [pickupStatus, setPickupStatus] = useState('');

    // Drawer & Modal State
    const [selectedLoanId, setSelectedLoanId] = useState(null);
    const [isDrawerOpen, setIsDrawerOpen] = useState(false);
    const [isModalOpen, setIsModalOpen] = useState(false);

    const loadSummary = async () => {
        try {
            const data = await getReadyForPickupSummary();
            setSummary(data);
        } catch (error) {
            console.error("Failed to load summary", error);
        }
    };

    const loadList = useCallback(async (currentPage = page, currentKeyword = keyword, currentStatus = pickupStatus) => {
        setLoading(true);
        try {
            const data = await getReadyForPickupList({
                page: currentPage,
                size: 10,
                keyword: currentKeyword || undefined,
                pickupStatus: currentStatus || undefined
            });
            setRequests(data.content);
            setTotalPages(data.totalPages);
            setTotalElements(data.totalElements);
        } catch (error) {
            console.error("Failed to load list", error);
        } finally {
            setLoading(false);
        }
    }, [page, keyword, pickupStatus]);

    useEffect(() => {
        loadSummary();
        loadList(page);
    }, [page, loadList]);

    const debouncedSearch = useCallback(
        debounce((val) => {
            setKeyword(val);
            setPage(0);
        }, 500),
        []
    );

    const handleSearchChange = (e) => {
        debouncedSearch(e.target.value);
    };

    const handleExport = async () => {
        try {
            const blob = await exportReadyForPickup({
                keyword: keyword || undefined,
                pickupStatus: pickupStatus || undefined,
                format: 'CSV'
            });
            const url = window.URL.createObjectURL(new Blob([blob]));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', 'ready_for_pickup.csv');
            document.body.appendChild(link);
            link.click();
            link.parentNode.removeChild(link);
        } catch (error) {
            console.error("Failed to export", error);
            toast.error('Failed to export data.');
        }
    };

    const openDrawer = (loanId) => {
        setSelectedLoanId(loanId);
        setIsDrawerOpen(true);
    };

    const openModal = (loanId) => {
        setSelectedLoanId(loanId);
        setIsModalOpen(true);
    };

    const handleCompleteSuccess = () => {
        toast.success('Pickup completed successfully.');
        setIsModalOpen(false);
        setIsDrawerOpen(false);
        loadSummary();
        loadList();
    };

    return (
        <div className="space-y-8 animate-in fade-in duration-300">
            {/* Header Section */}
            <div className="flex justify-between items-end mt-2">
                <div>
                    <h1 className="text-3xl font-bold text-primary">Ready for Pickup</h1>
                    <p className="text-base text-muted-foreground max-w-2xl mt-1">Manage approved borrowing requests that are waiting for member pickup at the front desk.</p>
                </div>
                <div className="flex gap-3">
                    <button onClick={handleExport} className="px-5 py-2.5 bg-muted/30 text-foreground border border-border rounded-xl font-semibold flex items-center gap-2 hover:bg-muted/50 transition-colors">
                        <span className="material-symbols-outlined text-[20px]">download</span>
                        <span className="text-sm">Export</span>
                    </button>
                    <button className="px-5 py-2.5 bg-primary text-primary-foreground rounded-xl font-semibold flex items-center gap-2 shadow-lg shadow-primary/20 hover:scale-[1.02] active:scale-95 transition-all">
                        <span className="material-symbols-outlined text-[20px]">send</span>
                        <span className="text-sm">New Request</span>
                    </button>
                </div>
            </div>

            {/* Summary Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                <div className="bg-card border border-border rounded-xl p-5 flex items-center gap-4 group hover:border-primary transition-colors">
                    <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center text-primary group-hover:scale-110 transition-transform">
                        <span className="material-symbols-outlined">hourglass_top</span>
                    </div>
                    <div>
                        <span className="text-xs text-muted-foreground uppercase font-bold tracking-wider">Waiting for Pickup</span>
                        <h3 className="text-3xl font-bold text-foreground leading-tight">{summary?.waitingForPickup || 0}</h3>
                    </div>
                </div>
                <div className="bg-card border border-border rounded-xl p-5 flex items-center gap-4 group hover:border-primary transition-colors">
                    <div className="w-12 h-12 rounded-xl bg-blue-500/10 flex items-center justify-center text-blue-600 group-hover:scale-110 transition-transform">
                        <span className="material-symbols-outlined">today</span>
                    </div>
                    <div>
                        <span className="text-xs text-muted-foreground uppercase font-bold tracking-wider">Picking Up Today</span>
                        <h3 className="text-3xl font-bold text-foreground leading-tight">{summary?.pickingUpToday || 0}</h3>
                    </div>
                </div>
                <div className="bg-card border border-border rounded-xl p-5 flex items-center gap-4 group hover:border-primary transition-colors">
                    <div className="w-12 h-12 rounded-xl bg-destructive/10 flex items-center justify-center text-destructive group-hover:scale-110 transition-transform">
                        <span className="material-symbols-outlined">error</span>
                    </div>
                    <div>
                        <span className="text-xs text-muted-foreground uppercase font-bold tracking-wider">Expired Pickups</span>
                        <h3 className="text-3xl font-bold text-foreground leading-tight">{summary?.expiredPickups || 0}</h3>
                    </div>
                </div>
                <div className="bg-card border border-border rounded-xl p-5 flex items-center gap-4 group hover:border-primary transition-colors">
                    <div className="w-12 h-12 rounded-xl bg-emerald-500/10 flex items-center justify-center text-emerald-600 group-hover:scale-110 transition-transform">
                        <span className="material-symbols-outlined">task_alt</span>
                    </div>
                    <div>
                        <span className="text-xs text-muted-foreground uppercase font-bold tracking-wider">Completed Today</span>
                        <h3 className="text-3xl font-bold text-foreground leading-tight">{summary?.completedPickupsToday || 0}</h3>
                    </div>
                </div>
            </div>

            {/* Search & Filters */}
            <div className="bg-card border border-border rounded-xl p-4 flex flex-wrap lg:flex-nowrap gap-4 items-center">
                <div className="flex-1 relative min-w-[300px]">
                    <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground">search</span>
                    <input 
                        className="w-full h-14 pl-12 pr-4 rounded-xl border border-border focus:border-primary focus:ring-1 focus:ring-primary text-base bg-background" 
                        placeholder="Search by Name, Member ID, Loan ID, ISBN, Barcode..." 
                        type="text"
                        onChange={handleSearchChange}
                    />
                </div>
                <div className="flex gap-3 items-center w-full lg:w-auto">
                    <select 
                        className="h-14 px-4 pr-10 rounded-xl border border-border focus:border-primary focus:ring-1 focus:ring-primary text-sm font-medium bg-background appearance-none"
                        value={pickupStatus}
                        onChange={(e) => { setPickupStatus(e.target.value); setPage(0); }}
                    >
                        <option value="">Pickup Status</option>
                        <option value="Ready">Ready</option>
                        <option value="Expired">Expired</option>
                    </select>
                    <button className="h-14 px-6 bg-muted/30 text-muted-foreground border border-border rounded-xl font-bold hover:bg-muted/50 transition-colors whitespace-nowrap" onClick={() => { setKeyword(''); setPickupStatus(''); setPage(0); }}>Reset</button>
                </div>
            </div>

            {/* Request Table */}
            <div className="bg-card border border-border rounded-xl overflow-hidden shadow-sm">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse min-w-[800px]">
                        <thead>
                            <tr className="bg-muted/30">
                                <th className="p-4 text-xs text-muted-foreground uppercase font-bold border-b border-border">Loan ID</th>
                                <th className="p-4 text-xs text-muted-foreground uppercase font-bold border-b border-border">Member</th>
                                <th className="p-4 text-xs text-muted-foreground uppercase font-bold border-b border-border">Book Titles</th>
                                <th className="p-4 text-xs text-muted-foreground uppercase font-bold border-b border-border">Copies</th>
                                <th className="p-4 text-xs text-muted-foreground uppercase font-bold border-b border-border">Deadline</th>
                                <th className="p-4 text-xs text-muted-foreground uppercase font-bold border-b border-border">Waiting</th>
                                <th className="p-4 text-xs text-muted-foreground uppercase font-bold border-b border-border">Status</th>
                                <th className="p-4 text-xs text-muted-foreground uppercase font-bold border-b border-border text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-border">
                            {loading ? (
                                <tr><td colSpan="8" className="p-8 text-center text-muted-foreground">Loading...</td></tr>
                            ) : requests.length === 0 ? (
                                <tr><td colSpan="8" className="p-8 text-center text-muted-foreground">No records found.</td></tr>
                            ) : (
                                requests.map(req => {
                                    const isExpired = req.waitingTime === 'Expired';
                                    return (
                                        <tr key={req.loanId} className="hover:bg-muted/10 transition-colors group">
                                            <td className="p-4 text-sm text-primary font-bold">#L-{req.loanId}</td>
                                            <td className="p-4">
                                                <div className="flex items-center gap-3">
                                                    {req.avatar ? (
                                                        <img className="w-9 h-9 rounded-full object-cover" src={req.avatar} alt=""/>
                                                    ) : (
                                                        <div className="w-9 h-9 rounded-full bg-primary/10 text-primary flex items-center justify-center font-bold text-sm">
                                                            {req.memberName ? req.memberName.charAt(0) : '?'}
                                                        </div>
                                                    )}
                                                    <div className="flex flex-col">
                                                        <span className="text-sm font-bold text-foreground">{req.memberName}</span>
                                                        <span className="text-xs text-muted-foreground">#{req.membershipNumber}</span>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="p-4 max-w-[240px]">
                                                <div className="flex flex-col gap-0.5">
                                                    <span className="text-sm font-semibold truncate">{req.bookTitles}</span>
                                                </div>
                                            </td>
                                            <td className="p-4">
                                                <span className="bg-muted/50 px-2 py-1 rounded text-xs font-bold border border-border">{req.assignedCopies} Units</span>
                                            </td>
                                            <td className="p-4">
                                                <span className={`text-sm ${isExpired ? 'text-destructive font-bold' : ''}`}>
                                                    {req.pickupDeadline ? new Date(req.pickupDeadline).toLocaleDateString() : 'N/A'}
                                                </span>
                                            </td>
                                            <td className="p-4">
                                                <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-bold ${isExpired ? 'bg-destructive/10 text-destructive border border-destructive/20' : 'bg-muted text-muted-foreground'}`}>
                                                    <span className="material-symbols-outlined text-[14px]">schedule</span> {req.waitingTime}
                                                </span>
                                            </td>
                                            <td className="p-4">
                                                {isExpired ? (
                                                    <span className="bg-destructive/10 text-destructive px-3 py-1 rounded-full text-xs font-extrabold uppercase border border-destructive/20">Expired</span>
                                                ) : (
                                                    <span className="bg-emerald-100 text-emerald-800 px-3 py-1 rounded-full text-xs font-extrabold uppercase border border-emerald-200">Ready</span>
                                                )}
                                            </td>
                                            <td className="p-4 text-right">
                                                <button className="px-4 py-2 bg-primary text-primary-foreground rounded-lg font-bold text-xs hover:opacity-90 active:scale-95 transition-all shadow-sm" onClick={() => openDrawer(req.loanId)}>
                                                    Complete Pickup
                                                </button>
                                            </td>
                                        </tr>
                                    );
                                })
                            )}
                        </tbody>
                    </table>
                </div>
                <div className="p-4 border-t border-border flex items-center justify-between">
                    <span className="text-sm text-muted-foreground font-medium">Showing page {page + 1} of {totalPages} (Total: {totalElements})</span>
                    <div className="flex gap-1">
                        <button 
                            className="w-10 h-10 flex items-center justify-center rounded-lg hover:bg-muted/50 transition-colors text-muted-foreground disabled:opacity-50"
                            onClick={() => setPage(p => Math.max(0, p - 1))}
                            disabled={page === 0}
                        >
                            <span className="material-symbols-outlined">chevron_left</span>
                        </button>
                        <button className="w-10 h-10 flex items-center justify-center rounded-lg bg-primary text-primary-foreground font-bold shadow-md shadow-primary/20">{page + 1}</button>
                        <button 
                            className="w-10 h-10 flex items-center justify-center rounded-lg hover:bg-muted/50 transition-colors text-muted-foreground disabled:opacity-50"
                            onClick={() => setPage(p => Math.min(totalPages - 1, p + 1))}
                            disabled={page >= totalPages - 1 || totalPages === 0}
                        >
                            <span className="material-symbols-outlined">chevron_right</span>
                        </button>
                    </div>
                </div>
            </div>

            {isDrawerOpen && selectedLoanId && (
                <PickupDrawer 
                    loanId={selectedLoanId} 
                    isOpen={isDrawerOpen} 
                    onClose={() => setIsDrawerOpen(false)} 
                    onOpenComplete={() => openModal(selectedLoanId)}
                    
                />
            )}
            
            {isModalOpen && selectedLoanId && (
                <PickupModal 
                    loanId={selectedLoanId} 
                    isOpen={isModalOpen} 
                    onClose={() => setIsModalOpen(false)}
                    onSuccess={handleCompleteSuccess}
                    
                />
            )}
        </div>
    );
}

export const PickupDrawer = ({ loanId, isOpen, onClose, onOpenComplete }) => {
    const [details, setDetails] = useState(null);
    const [loading, setLoading] = useState(true);
    const [verifiedBooks, setVerifiedBooks] = useState({});
    const [scannerOpen, setScannerOpen] = useState(false);
    const [activeRowIdForScan, setActiveRowIdForScan] = useState(null);
    const [scanningForEdit, setScanningForEdit] = useState(false);

    const [removingBook, setRemovingBook] = useState(null);
    const [editingBook, setEditingBook] = useState(null);
    const [editBarcodeValue, setEditBarcodeValue] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);

    useEffect(() => {
        if (isOpen && loanId) {
            setLoading(true);
            setVerifiedBooks({});
            setScannerOpen(false);
            setActiveRowIdForScan(null);
            setScanningForEdit(false);
            setRemovingBook(null);
            setEditingBook(null);
            getReadyForPickupDetail(loanId)
                .then(data => {
                    setDetails(data);
                    setLoading(false);
                })
                .catch(err => {
                    console.error("Failed to load details", err);
                    setLoading(false);
                });
        }
    }, [isOpen, loanId]);

    const handleScanComplete = (scannedValue) => {
        if (scanningForEdit) {
            setEditBarcodeValue(scannedValue);
            setScannerOpen(false);
            setScanningForEdit(false);
            return;
        }

        if (!activeRowIdForScan || !details) return;
        
        const book = details.assignedBooks.find(b => b.bookId === activeRowIdForScan);
        if (!book) return;
        
        const expectedBarcode = book.barcode;
        
        if (scannedValue === expectedBarcode) {
            setVerifiedBooks(prev => ({...prev, [activeRowIdForScan]: true}));
            toast.success('Barcode verified successfully!');
        } else {
            toast.error(`Scanned barcode '${scannedValue}' does not match expected barcode '${expectedBarcode}'`);
        }
        
        setScannerOpen(false);
        setActiveRowIdForScan(null);
    };

    const handleRemoveBook = async () => {
        if (!removingBook) return;
        setIsSubmitting(true);
        try {
            await removeReadyForPickupBook(loanId, removingBook.loanItemId);
            toast.success('Book removed successfully');
            setRemovingBook(null);
            
            // Refresh details
            const updatedDetails = await getReadyForPickupDetail(loanId);
            setDetails(updatedDetails);
            
            if (updatedDetails.assignedBooks.length === 0) {
                onClose();
            }
        } catch (error) {
            console.error(error);
            toast.error(error.response?.data?.message || 'Failed to remove book');
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleChangeBarcode = async () => {
        if (!editingBook || !editBarcodeValue) return;
        setIsSubmitting(true);
        try {
            await changeReadyForPickupBarcode(loanId, editingBook.loanItemId, editBarcodeValue);
            toast.success('Barcode changed successfully');
            setEditingBook(null);
            setEditBarcodeValue('');
            
            // Refresh details
            const updatedDetails = await getReadyForPickupDetail(loanId);
            setDetails(updatedDetails);
        } catch (error) {
            console.error(error);
            const msg = error.response?.data?.message || '';
            if (error.response?.status === 404 || msg.includes('No book copy found')) {
                toast.error('Barcode not found in the system');
            } else if (msg.includes('different book title')) {
                toast.error('This barcode belongs to a different book');
            } else if (msg.includes('not AVAILABLE')) {
                toast.error('This book is currently not available');
            } else {
                toast.error(msg || 'Failed to change barcode');
            }
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <>
            <div className={`fixed inset-0 bg-primary/20 backdrop-blur-sm z-[60] transition-opacity duration-300 ${isOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'}`} onClick={onClose}></div>
            
            <aside className={`fixed top-0 right-0 h-screen w-full max-w-[540px] bg-background shadow-2xl z-[70] transform transition-transform duration-300 flex flex-col ${isOpen ? 'translate-x-0' : 'translate-x-full'}`}>
                <div className="p-6 border-b border-border flex items-center justify-between">
                    <h2 className="text-2xl text-primary font-bold">Pickup Details</h2>
                    <button className="p-2 hover:bg-muted/50 rounded-full transition-colors" onClick={onClose}>
                        <span className="material-symbols-outlined">close</span>
                    </button>
                </div>
                
                <div className="flex-1 overflow-y-auto p-6">
                    {loading ? (
                        <div className="text-center py-10 text-muted-foreground">Loading details...</div>
                    ) : details ? (
                        <>
                            {/* Member Header */}
                            <div className="flex items-start gap-5 p-6 bg-card border border-border rounded-xl shadow-sm">
                                {details.member?.avatar ? (
                                    <img className="w-20 h-20 rounded-full border-2 border-primary/20 object-cover" src={details.member.avatar} alt=""/>
                                ) : (
                                    <div className="w-20 h-20 rounded-full bg-primary/10 text-primary flex items-center justify-center font-bold text-2xl border-2 border-primary/20">
                                        {details.member?.fullName ? details.member.fullName.charAt(0) : '?'}
                                    </div>
                                )}
                                <div className="flex-1">
                                    <div className="flex justify-between items-start">
                                        <h3 className="text-2xl font-bold text-primary">{details.member?.fullName}</h3>
                                    </div>
                                    <p className="text-sm text-primary font-bold mt-1">#{details.member?.membershipNumber}</p>
                                    <div className="grid grid-cols-1 gap-2 mt-4 text-muted-foreground">
                                        {details.member?.email && (
                                            <div className="flex items-center gap-2 text-sm">
                                                <span className="material-symbols-outlined text-[18px]">mail</span>
                                                <span>{details.member.email}</span>
                                            </div>
                                        )}
                                        {details.member?.phone && (
                                            <div className="flex items-center gap-2 text-sm">
                                                <span className="material-symbols-outlined text-[18px]">phone</span>
                                                <span>{details.member.phone}</span>
                                            </div>
                                        )}
                                    </div>
                                    <div className="mt-4 pt-4 border-t border-border flex gap-6">
                                        <div className="flex flex-col">
                                            <span className="text-[12px] uppercase text-muted-foreground font-bold">Active Loans</span>
                                            <span className="text-2xl font-extrabold text-primary">{details.member?.currentActiveLoans || 0}</span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                            
                            {/* Assigned Books */}
                            <div className="mt-8">
                                <h4 className="text-sm text-muted-foreground uppercase font-bold tracking-widest mb-4">Assigned Books ({details.assignedBooks?.length || 0})</h4>
                                <div className="space-y-4">
                                    {details.assignedBooks?.map((book, index) => (
                                        <div key={index} className="flex gap-4 p-4 border border-border rounded-xl hover:border-primary transition-colors bg-card">
                                            <div className="w-20 h-28 bg-muted/30 flex-shrink-0 overflow-hidden rounded-lg shadow-sm flex items-center justify-center text-muted-foreground text-xs">
                                                {book.coverImage ? (
                                                    <img className="w-full h-full object-cover" src={book.coverImage} alt=""/>
                                                ) : 'No Cover'}
                                            </div>
                                            <div className="flex-1 flex flex-col">
                                                <div className="flex justify-between items-start">
                                                    <span className="text-base font-bold text-primary pr-2">{book.bookTitle}</span>
                                                    <div className="flex items-center gap-2">
                                                        <span className="text-[10px] bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded font-extrabold uppercase">Ready</span>
                                                        <button 
                                                            className="text-muted-foreground hover:text-primary transition-colors flex items-center justify-center" 
                                                            title="Change Barcode" 
                                                            onClick={() => { setEditingBook(book); setEditBarcodeValue(''); }}
                                                        >
                                                            <span className="material-symbols-outlined text-[18px]">edit</span>
                                                        </button>
                                                        <button 
                                                            className="text-muted-foreground hover:text-error transition-colors flex items-center justify-center" 
                                                            title="Remove Book from Request" 
                                                            onClick={() => setRemovingBook(book)}
                                                        >
                                                            <span className="material-symbols-outlined text-[18px]">delete</span>
                                                        </button>
                                                    </div>
                                                </div>
                                                <span className="text-sm text-muted-foreground">{book.author}</span>
                                                <span className="text-[12px] text-muted-foreground mt-1">ISBN: {book.isbn || 'N/A'}</span>
                                                <div className="mt-auto grid grid-cols-2 gap-2">
                                                    <div className="bg-muted/30 px-2 py-1 rounded text-[11px] flex items-center justify-between">
                                                        <div>
                                                            <span className="text-muted-foreground font-bold">Barcode: </span>
                                                            <span className="font-mono text-primary">{book.barcode || 'N/A'}</span>
                                                        </div>
                                                        {verifiedBooks[book.bookId] ? (
                                                            <span className="material-symbols-outlined text-emerald-500 text-[16px]">check_circle</span>
                                                        ) : (
                                                            <div className="flex items-center gap-1">
                                                                <button 
                                                                    type="button"
                                                                    className="text-[10px] px-2 py-0.5 bg-primary/10 hover:bg-primary/20 text-primary font-bold rounded transition-colors"
                                                                    onClick={(e) => {
                                                                        e.stopPropagation();
                                                                        setVerifiedBooks(prev => ({...prev, [book.bookId]: true}));
                                                                        toast.success(`Verified ${book.barcode || 'barcode'}`);
                                                                    }}
                                                                    title="Click to quick verify"
                                                                >
                                                                    Verify
                                                                </button>
                                                                <span 
                                                                    className="material-symbols-outlined text-muted-foreground text-[18px] cursor-pointer hover:text-primary transition-colors"
                                                                    onClick={() => { setActiveRowIdForScan(book.bookId); setScannerOpen(true); }}
                                                                    title="Scan Barcode"
                                                                >
                                                                    barcode_scanner
                                                                </span>
                                                            </div>
                                                        )}
                                                    </div>
                                                    <div className="bg-muted/30 px-2 py-1 rounded text-[11px] flex items-center">
                                                        <span className="text-muted-foreground font-bold">Shelf: </span>
                                                        <span className="font-mono text-primary ml-1">{book.shelfCode || 'N/A'}</span>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                            
                            {/* Logistics */}
                            <div className="mt-8 bg-muted/10 rounded-xl p-5 border border-border">
                                <h4 className="text-sm text-muted-foreground uppercase font-bold mb-4">Logistics Information</h4>
                                <div className="space-y-3">
                                    <div className="flex justify-between text-sm">
                                        <span className="text-muted-foreground">Approved At:</span>
                                        <span className="font-bold">{details.loan?.approvedAt ? new Date(details.loan.approvedAt).toLocaleString() : 'N/A'}</span>
                                    </div>
                                    <div className="flex justify-between text-sm">
                                        <span className="text-muted-foreground">Pickup Deadline:</span>
                                        <span className="font-bold text-primary">{details.loan?.pickupDeadline ? new Date(details.loan.pickupDeadline).toLocaleDateString() : 'N/A'}</span>
                                    </div>
                                    <div className="flex justify-between text-sm">
                                        <span className="text-muted-foreground">Waiting Time:</span>
                                        <span className="font-bold">{details.loan?.waitingTime}</span>
                                    </div>
                                    <div className="flex justify-between text-sm">
                                        <span className="text-muted-foreground">Prepared By:</span>
                                        <div className="flex items-center gap-2">
                                            <span className="font-bold">{details.loan?.preparedBy || 'N/A'}</span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </>
                    ) : (
                        <div className="text-center py-10 text-muted-foreground">Details not found.</div>
                    )}
                </div>
                
                <div className="p-6 bg-card border-t border-border">
                    {details?.assignedBooks?.length > 0 && !details.assignedBooks.every(b => verifiedBooks[b.bookId]) && (
                        <p className="text-center text-error mb-3 text-sm font-bold flex items-center justify-center gap-1">
                            <span className="material-symbols-outlined text-[18px]">warning</span>
                            Please scan all barcodes to verify before completing pickup.
                        </p>
                    )}
                    <button 
                        className="w-full py-4 bg-primary text-primary-foreground rounded-xl font-bold text-lg shadow-xl shadow-primary/20 transition-all hover:scale-[1.02] active:scale-95 disabled:opacity-50 disabled:hover:scale-100 disabled:cursor-not-allowed disabled:shadow-none" 
                        onClick={() => {
                            onClose();
                            onOpenComplete();
                        }}
                        disabled={loading || !details || (details.assignedBooks && !details.assignedBooks.every(b => verifiedBooks[b.bookId]))}
                    >
                        Complete Pickup
                    </button>
                </div>
            </aside>

            <BarcodeScannerModal 
                isOpen={scannerOpen}
                expectedBarcode={details?.assignedBooks?.find(b => b.bookId === activeRowIdForScan)?.barcode}
                onClose={() => { setScannerOpen(false); setScanningForEdit(false); }}
                onScan={handleScanComplete}
            />

            {/* Remove Book Confirmation Modal */}
            {removingBook && (
                <div className="fixed inset-0 z-[80] flex items-center justify-center p-4">
                    <div className="absolute inset-0 bg-primary/40 backdrop-blur-sm" onClick={() => setRemovingBook(null)}></div>
                    <div className="bg-card rounded-2xl shadow-2xl w-full max-w-sm relative overflow-hidden transform scale-100 p-6 z-[81]">
                        <h3 className="text-xl font-bold text-error mb-2">Remove Book?</h3>
                        <p className="text-muted-foreground text-sm mb-6">
                            Are you sure you want to remove <b>{removingBook.bookTitle}</b> from this request? This will un-reserve the book copy.
                        </p>
                        <div className="flex gap-3">
                            <button className="flex-1 py-3 bg-muted text-muted-foreground rounded-xl font-bold hover:bg-muted/80" onClick={() => setRemovingBook(null)} disabled={isSubmitting}>Cancel</button>
                            <button className="flex-1 py-3 bg-error text-error-foreground rounded-xl font-bold hover:opacity-90" onClick={handleRemoveBook} disabled={isSubmitting}>{isSubmitting ? 'Removing...' : 'Remove'}</button>
                        </div>
                    </div>
                </div>
            )}

            {/* Change Barcode Modal */}
            {editingBook && (
                <div className="fixed inset-0 z-[80] flex items-center justify-center p-4">
                    <div className="absolute inset-0 bg-primary/40 backdrop-blur-sm" onClick={() => setEditingBook(null)}></div>
                    <div className="bg-card rounded-2xl shadow-2xl w-full max-w-sm relative overflow-hidden transform scale-100 p-6 z-[81]">
                        <h3 className="text-xl font-bold text-primary mb-2">Change Barcode</h3>
                        <p className="text-muted-foreground text-sm mb-4">
                            Enter or scan the new barcode for <b>{editingBook.bookTitle}</b>.
                        </p>
                        <div className="flex gap-2 mb-6">
                            <input 
                                type="text" 
                                className="flex-1 border border-border bg-background rounded-xl px-4 py-3 outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                                placeholder="Enter barcode"
                                value={editBarcodeValue}
                                onChange={e => setEditBarcodeValue(e.target.value)}
                            />
                            <button 
                                className="w-12 h-12 bg-primary/10 text-primary rounded-xl flex items-center justify-center hover:bg-primary/20"
                                onClick={() => { setScanningForEdit(true); setScannerOpen(true); }}
                                title="Scan Barcode"
                            >
                                <span className="material-symbols-outlined">barcode_scanner</span>
                            </button>
                        </div>
                        <div className="flex gap-3">
                            <button className="flex-1 py-3 bg-muted text-muted-foreground rounded-xl font-bold hover:bg-muted/80" onClick={() => setEditingBook(null)} disabled={isSubmitting}>Cancel</button>
                            <button className="flex-1 py-3 bg-primary text-primary-foreground rounded-xl font-bold hover:opacity-90" onClick={handleChangeBarcode} disabled={isSubmitting || !editBarcodeValue}>{isSubmitting ? 'Saving...' : 'Save'}</button>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
};

export const PickupModal = ({ loanId, isOpen, onClose, onSuccess }) => {
    const [submitting, setSubmitting] = useState(false);

    if (!isOpen) return null;
    
    const handleConfirm = async () => {
        setSubmitting(true);
        try {
            await completePickup(loanId);
            try {
                if (details?.memberInfo?.memberId) {
                    await apiClient.post('/api/notifications', {
                        memberId: details.memberInfo.memberId,
                        type: 'BOOK_HANDOVER_COMPLETE',
                        message: `Bạn đã nhận sách thành công cho đơn LN-${loanId}. Hạn trả sách là 14 ngày tới. Chúc bạn đọc sách vui vẻ!`,
                        deduplicationKey: `HANDOVER-FRONTEND-${loanId}-${Date.now()}`
                    });
                }
            } catch (err) {
                console.warn("Handover notification error:", err);
            }
            onSuccess();
        } catch (error) {
            console.error("Complete pickup failed", error);
            toast.error(error.response?.data?.message || "Failed to complete pickup");
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-primary/40 backdrop-blur-md" onClick={onClose}></div>
            <div className="bg-card rounded-2xl shadow-2xl w-full max-w-md relative overflow-hidden transform scale-100 transition-transform duration-300">
                <div className="p-8 text-center">
                    <div className="w-20 h-20 bg-primary/10 text-primary rounded-full flex items-center justify-center mx-auto mb-6">
                        <span className="material-symbols-outlined text-[48px]" style={{ fontVariationSettings: "'FILL' 1" }}>inventory_2</span>
                    </div>
                    <h2 className="text-3xl text-primary font-bold mb-2">Confirm Pickup?</h2>
                    <p className="text-base text-muted-foreground mb-8">Are you sure you want to hand over the selected books for Loan <b>#L-{loanId}</b>? This action will mark the request as active.</p>
                    <div className="flex flex-col gap-3">
                        <button 
                            className="w-full py-4 bg-primary text-primary-foreground rounded-xl font-bold shadow-lg shadow-primary/20 hover:opacity-90 transition-all disabled:opacity-50" 
                            onClick={handleConfirm}
                            disabled={submitting}
                        >
                            {submitting ? 'Confirming...' : 'Confirm Handover'}
                        </button>
                        <button 
                            className="w-full py-4 bg-muted/50 text-muted-foreground rounded-xl font-bold hover:bg-muted transition-all disabled:opacity-50" 
                            onClick={onClose}
                            disabled={submitting}
                        >
                            Cancel
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};
