import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { toast } from 'react-hot-toast';
import { getAdminBorrowRequests, getAdminBorrowRequestDetails, approveBorrowRequest, rejectBorrowRequest, assignBookCopy, getBorrowRequestStatistics } from '../../api/adminLoanApi';
import { getAvailableBookCopies } from '../../api/bookApi';
import apiClient from '../../api/apiClient';


export default function BorrowRequests() {
    const [requests, setRequests] = useState([]);
    const [loading, setLoading] = useState(true);
    const [page, setPage] = useState(0);
    const [totalPages, setTotalPages] = useState(1);
    const [totalElements, setTotalElements] = useState(0);
    
    // Filters
    const [keyword, setKeyword] = useState('');
    const [statusFilter, setStatusFilter] = useState('PENDING');

    const [selectedRequestId, setSelectedRequestId] = useState(null);
    const [requestDetails, setRequestDetails] = useState(null);
    const [stats, setStats] = useState({
        pendingRequests: 0,
        approvedToday: 0,
        rejectedToday: 0,
        averageProcessingTimeHours: 0
    });
    
    // Modals
    const [modal, setModal] = useState({ isOpen: false, type: null });
    const [rejectReason, setRejectReason] = useState('');
    
    // Approval specific state
    const [approveData, setApproveData] = useState({ loading: false, copiesMap: {}, selectedCopies: {} });

    const fetchRequests = useCallback(async () => {
        setLoading(true);
        try {
            const data = await getAdminBorrowRequests({
                page,
                size: 20,
                keyword: keyword || undefined,
                status: statusFilter !== 'ALL' ? statusFilter : undefined
            });
            setRequests(data.content);
            setTotalPages(data.totalPages);
            setTotalElements(data.totalElements);
            
            // Auto-select first item if none selected or not found in new page
            if (data.content.length > 0) {
                if (!selectedRequestId || !data.content.find(r => r.loanId === selectedRequestId)) {
                    setSelectedRequestId(data.content[0].loanId);
                }
            } else {
                setSelectedRequestId(null);
            }
        } catch (error) {
            console.error("Error fetching borrow requests", error);
            toast.error("Failed to load requests", { position: 'top-right' });
        } finally {
            setLoading(false);
        }
    }, [page, keyword, statusFilter, selectedRequestId]);

    const fetchStats = useCallback(async () => {
        try {
            const data = await getBorrowRequestStatistics();
            setStats(data);
        } catch (err) {
            console.error("Failed to load stats", err);
        }
    }, []);

    useEffect(() => {
        fetchRequests();
        fetchStats();
    }, [fetchRequests, fetchStats]);

    const selectedRequest = useMemo(() => {
        return requests.find(r => r.loanId === selectedRequestId);
    }, [requests, selectedRequestId]);

    // Fetch details when selected request changes
    useEffect(() => {
        if (selectedRequestId) {
            const fetchDetails = async () => {
                try {
                    const details = await getAdminBorrowRequestDetails(selectedRequestId);
                    setRequestDetails(details);
                } catch (err) {
                    console.error("Error fetching details", err);
                    setRequestDetails(null);
                }
            };
            fetchDetails();
        } else {
            setRequestDetails(null);
        }
    }, [selectedRequestId]);

    // Fetch physical copies when request details are loaded
    useEffect(() => {
        if (requestDetails && requestDetails.loanInfo.status === 'PENDING') {
            const fetchCopies = async () => {
                setApproveData({ loading: true, copiesMap: {}, selectedCopies: {} });
                try {
                    const newCopiesMap = {};
                    const initialSelections = {};
                    
                    for (const item of requestDetails.requestedBooks) {
                        if (item.bookType === 'PHYSICAL' || item.bookType === 'Physical') {
                            const copiesData = await getAvailableBookCopies(item.bookId);
                            const copiesList = Array.isArray(copiesData) ? copiesData : (copiesData.content || []);
                            newCopiesMap[item.bookId] = copiesList;
                            if (copiesList.length > 0) {
                                initialSelections[item.loanItemId] = copiesList[0].copyId;
                            }
                        }
                    }
                    
                    setApproveData({
                        loading: false,
                        copiesMap: newCopiesMap,
                        selectedCopies: initialSelections
                    });
                } catch (err) {
                    console.error("Error loading book copies", err);
                    toast.error("Failed to load available copies", { position: 'top-right' });
                    setApproveData({ loading: false, copiesMap: {}, selectedCopies: {} });
                }
            };
            fetchCopies();
        } else {
            setApproveData({ loading: false, copiesMap: {}, selectedCopies: {} });
        }
    }, [requestDetails]);

    const handleSearch = () => {
        setPage(0);
        fetchRequests();
    };

    const handleCopySelect = (loanItemId, copyId) => {
        setApproveData(prev => ({
            ...prev,
            selectedCopies: {
                ...prev.selectedCopies,
                [loanItemId]: copyId
            }
        }));
    };

    const handleApprove = async () => {
        if (!requestDetails) return;
        
        try {
            // First assign all selected copies
            for (const item of requestDetails.requestedBooks) {
                if (item.bookType === 'PHYSICAL' || item.bookType === 'Physical') {
                    const copyId = approveData.selectedCopies[item.loanItemId];
                    if (!copyId) {
                        toast.error(`Please select a copy for book: ${item.title}`, { position: 'top-right' });
                        return;
                    }
                    await assignBookCopy(item.loanItemId, copyId);
                }
            }

            // Then approve the request
            await approveBorrowRequest(requestDetails.loanInfo.loanId);

            // Send notification to member
            try {
                await apiClient.post('/api/notifications', {
                    memberId: requestDetails.memberInfo.memberId,
                    type: 'BORROW_REQUEST_APPROVED',
                    message: `Yêu cầu mượn sách của bạn (Đơn LN-${requestDetails.loanInfo.loanId}) đã được duyệt! Sách đã sẵn sàng tại quầy, vui lòng đến nhận.`,
                    deduplicationKey: `APPROVE-FRONTEND-${requestDetails.loanInfo.loanId}-${Date.now()}`
                });
            } catch (err) {
                console.warn("Notification dispatch error:", err);
            }

            toast.success("Request approved successfully", { position: 'top-right', style: { background: '#16a34a', color: '#fff' }});
            fetchRequests();
            fetchStats();
        } catch (error) {
            console.error(error);
            toast.error(error.response?.data?.message || "Failed to approve request", { position: 'top-right', style: { background: '#ba1a1a', color: '#fff' }});
        }
    };

    const handleReject = async () => {
        if (!rejectReason.trim()) {
            toast.error("Please provide a rejection reason", { position: 'top-right', style: { background: '#ba1a1a', color: '#fff' }});
            return;
        }
        
        if (!requestDetails) return;

        try {
            await rejectBorrowRequest(requestDetails.loanInfo.loanId, rejectReason);

            try {
                await apiClient.post('/api/notifications', {
                    memberId: requestDetails.memberInfo.memberId,
                    type: 'BORROW_REQUEST_REJECTED',
                    message: `Yêu cầu mượn sách của bạn (Đơn LN-${requestDetails.loanInfo.loanId}) đã bị từ chối. Lý do: ${rejectReason}`,
                    deduplicationKey: `REJECT-FRONTEND-${requestDetails.loanInfo.loanId}-${Date.now()}`
                });
            } catch (err) {
                console.warn("Notification dispatch error:", err);
            }

            toast.success("Request rejected successfully", { position: 'top-right', style: { background: '#16a34a', color: '#fff' }});
            setModal({ isOpen: false, type: null });
            fetchRequests();
            fetchStats();
        } catch (error) {
            console.error(error);
            toast.error(error.response?.data?.message || "Failed to reject request", { position: 'top-right', style: { background: '#ba1a1a', color: '#fff' }});
        }
    };

    const openRejectModal = () => {
        setRejectReason('');
        setModal({ isOpen: true, type: 'reject' });
    };

    const closeModal = () => setModal({ isOpen: false, type: null });

    const formatDate = (dateStr) => {
        if (!dateStr) return 'N/A';
        const utcDateStr = dateStr.endsWith('Z') ? dateStr : dateStr + 'Z';
        return new Date(utcDateStr).toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' });
    };

    const getTimeAgo = (dateStr) => {
        if (!dateStr) return '';
        const utcDateStr = dateStr.endsWith('Z') ? dateStr : dateStr + 'Z';
        const seconds = Math.floor((new Date() - new Date(utcDateStr)) / 1000);
        let interval = seconds / 86400;
        if (interval > 1) return Math.floor(interval) + 'd ago';
        interval = seconds / 3600;
        if (interval > 1) return Math.floor(interval) + 'h ago';
        interval = seconds / 60;
        if (interval > 1) return Math.floor(interval) + 'm ago';
        return Math.floor(seconds) + 's ago';
    };

    const getStatusStyle = (status) => {
        switch (status) {
            case 'PENDING': return 'bg-secondary-container/20 text-on-secondary-container';
            case 'ACTIVE': return 'bg-primary-fixed text-on-primary-fixed';
            case 'REJECTED': return 'bg-error-container text-on-error-container';
            default: return 'bg-surface-variant text-on-surface-variant';
        }
    };

    return (
        <div className="borrow-requests-theme text-on-surface font-body-md animate-in fade-in duration-300">
            {/* Header */}
            <div className="mb-8">
                <h1 className="font-headline-lg text-[32px] font-semibold text-primary-container leading-10">Borrow Requests</h1>
                <p className="font-body-md text-on-surface-variant mt-1">Review borrowing requests and reserve physical book copies.</p>
            </div>

            {/* Summary Cards */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
                <div className="bg-surface-container-lowest border border-outline-variant p-5 rounded-xl shadow-sm">
                    <p className="font-label-md text-on-surface-variant">Pending Requests</p>
                    <h3 className="text-[28px] font-bold text-primary mt-1">{stats.pendingRequests || 0}</h3>
                </div>
                <div className="bg-surface-container-lowest border border-outline-variant p-5 rounded-xl shadow-sm">
                    <p className="font-label-md text-on-surface-variant">Approved Today</p>
                    <h3 className="text-[28px] font-bold text-secondary mt-1">{stats.approvedToday || 0}</h3>
                </div>
                <div className="bg-surface-container-lowest border border-outline-variant p-5 rounded-xl shadow-sm">
                    <p className="font-label-md text-on-surface-variant">Rejected Today</p>
                    <h3 className="text-[28px] font-bold text-error mt-1">{stats.rejectedToday || 0}</h3>
                </div>
                <div className="bg-surface-container-lowest border border-outline-variant p-5 rounded-xl shadow-sm">
                    <p className="font-label-md text-on-surface-variant">Avg Processing Time</p>
                    <h3 className="text-[28px] font-bold text-on-tertiary-fixed-variant mt-1">{stats.averageProcessingTimeHours ? stats.averageProcessingTimeHours + 'h' : 'N/A'}</h3>
                </div>
            </div>

            {/* Search & Filters */}
            <div className="bg-surface-container-lowest border border-outline-variant p-4 rounded-xl flex flex-wrap items-center gap-4 mb-8">
                <div className="flex-1 relative min-w-[200px]">
                    <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-on-surface-variant">search</span>
                    <input 
                        className="w-full h-14 pl-12 pr-4 rounded-lg border border-outline-variant focus:ring-2 focus:ring-secondary focus:border-transparent outline-none bg-surface-bright transition-all font-body-md" 
                        placeholder="Search by ID or Member Name..." 
                        type="text"
                        value={keyword}
                        onChange={(e) => setKeyword(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                    />
                </div>
                <div className="flex items-center gap-3 h-14 px-4 bg-surface-bright border border-outline-variant rounded-lg">
                    <span className="material-symbols-outlined text-on-surface-variant">tune</span>
                    <select 
                        className="bg-transparent border-none outline-none font-label-md text-on-surface-variant cursor-pointer"
                        value={statusFilter}
                        onChange={(e) => {
                            setStatusFilter(e.target.value);
                            setPage(0);
                        }}
                    >
                        <option value="ALL">All Status</option>
                        <option value="PENDING">Pending</option>
                        <option value="ACTIVE">Active</option>
                        <option value="REJECTED">Rejected</option>
                        <option value="COMPLETED">Completed</option>
                    </select>
                </div>
            </div>

            {/* Master-Detail Layout */}
            <div className="flex flex-col lg:flex-row gap-8 h-[700px]">
                
                {/* Left Panel (Master) */}
                <div className="w-full lg:w-[35%] flex flex-col overflow-hidden bg-surface-container-lowest rounded-xl border border-outline-variant">
                    <div className="p-4 border-b border-outline-variant bg-surface-container-low flex justify-between items-center">
                        <span className="font-label-md font-bold text-on-surface">Queue ({totalElements})</span>
                        <div className="flex gap-2">
                            <button disabled={page === 0} onClick={() => setPage(p => p - 1)} className="p-1 hover:bg-surface-variant rounded disabled:opacity-50 text-on-surface-variant"><span className="material-symbols-outlined text-[18px]">chevron_left</span></button>
                            <button disabled={page >= totalPages - 1} onClick={() => setPage(p => p + 1)} className="p-1 hover:bg-surface-variant rounded disabled:opacity-50 text-on-surface-variant"><span className="material-symbols-outlined text-[18px]">chevron_right</span></button>
                        </div>
                    </div>
                    <div className="overflow-y-auto flex-1 scrollbar-hide">
                        {loading && requests.length === 0 ? (
                            <div className="p-8 text-center text-on-surface-variant font-label-md">Loading queue...</div>
                        ) : requests.length === 0 ? (
                            <div className="p-8 text-center text-on-surface-variant font-label-md">No requests found.</div>
                        ) : (
                            requests.map(request => {
                                const isSelected = selectedRequestId === request.loanId;
                                const initials = request.memberName ? request.memberName.substring(0, 2).toUpperCase() : '??';
                                const bookCount = request.loanItems?.length || 0;
                                
                                return (
                                    <div 
                                        key={request.loanId}
                                        onClick={() => setSelectedRequestId(request.loanId)}
                                        className={`p-4 border-b border-outline-variant cursor-pointer transition-colors group ${
                                            isSelected 
                                            ? 'bg-secondary-fixed/30 border-l-4 border-l-secondary' 
                                            : 'hover:bg-surface-container-low'
                                        }`}
                                    >
                                        <div className="flex items-center justify-between mb-3">
                                            <span className={`font-label-sm font-bold ${isSelected ? 'text-secondary' : 'text-on-surface-variant group-hover:text-secondary'}`}>
                                                LIB-REQ-{request.loanId}
                                            </span>
                                            <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${getStatusStyle(request.status)}`}>
                                                {request.status}
                                            </span>
                                        </div>
                                        <div className="flex items-center gap-3">
                                            <div className="w-10 h-10 rounded-full bg-surface-container-high border border-outline-variant overflow-hidden flex items-center justify-center font-bold text-on-surface text-[12px]">
                                                {request.avatarUrl ? <img src={request.avatarUrl} alt="avatar" className="w-full h-full object-cover" /> : initials}
                                            </div>
                                            <div>
                                                <p className="font-label-md font-semibold text-primary">{request.memberName || 'Unknown Member'}</p>
                                                <p className="text-[12px] text-on-surface-variant">{getTimeAgo(request.createdAt)} • {request.requestedBookCount} Book{request.requestedBookCount !== 1 ? 's' : ''} Requested</p>
                                            </div>
                                        </div>
                                    </div>
                                );
                            })
                        )}
                    </div>
                </div>

                {/* Right Panel (Detail) */}
                <div className="w-full lg:w-[65%] flex flex-col bg-surface-container-lowest rounded-xl border border-outline-variant relative overflow-hidden">
                    {requestDetails ? (
                        <>
                            {/* Scrollable Content */}
                            <div className="flex-1 overflow-y-auto p-8 pb-28 scrollbar-hide">
                                
                                {/* Detail Header */}
                                <div className="flex items-start justify-between mb-10">
                                    <div className="flex gap-6">
                                        <div className="w-20 h-20 rounded-2xl bg-surface-container-high border border-outline-variant shadow-sm overflow-hidden flex items-center justify-center font-bold text-[24px] text-on-surface">
                                            {requestDetails.memberInfo.avatarUrl ? <img src={requestDetails.memberInfo.avatarUrl} alt="avatar" className="w-full h-full object-cover" /> : (requestDetails.memberInfo.memberName ? requestDetails.memberInfo.memberName.substring(0, 2).toUpperCase() : '??')}
                                        </div>
                                        <div>
                                            <div className="flex items-center gap-3 mb-1">
                                                <h2 className="font-headline-md text-[24px] font-semibold text-primary">{requestDetails.memberInfo.memberName || 'Unknown Member'}</h2>
                                                <span className="px-3 py-1 rounded-full bg-secondary-fixed text-on-secondary-fixed text-[11px] font-bold uppercase tracking-widest">Membership #{requestDetails.memberInfo.membershipNumber || 'N/A'}</span>
                                            </div>
                                            <p className="font-label-md text-on-surface-variant flex items-center gap-2">
                                                {requestDetails.memberInfo.phone && <><span className="material-symbols-outlined text-[16px]">call</span> {requestDetails.memberInfo.phone} &bull;</>}
                                                {requestDetails.memberInfo.currentActiveLoans} active loans &bull; 
                                                <span className={requestDetails.memberInfo.outstandingFineCount > 0 ? "text-error font-bold" : ""}> {requestDetails.memberInfo.outstandingFineCount} unpaid fines</span>
                                            </p>
                                        </div>
                                    </div>
                                    <div className="text-right">
                                        <p className="font-label-sm text-on-surface-variant uppercase tracking-widest mb-1">Loan Identity</p>
                                        <p className="font-headline-md text-[24px] font-semibold text-secondary">LIB-REQ-{requestDetails.loanInfo.loanId}</p>
                                        <p className="font-label-md text-on-surface-variant mt-1">Requested: {formatDate(requestDetails.loanInfo.createdAt)}</p>
                                    </div>
                                </div>

                                {/* Requested Items Section */}
                                <div>
                                    <h3 className="font-label-md font-bold text-on-surface-variant uppercase tracking-widest mb-4">
                                        Requested Items ({requestDetails.loanInfo.requestedBookCount})
                                    </h3>
                                    
                                    {requestDetails.requestedBooks?.map(item => (
                                        <div key={item.loanItemId} className="bg-surface-bright border border-outline-variant rounded-xl p-5 mb-6">
                                            <div className="flex gap-6 mb-6">
                                                <div className="w-20 h-28 bg-surface-container-high rounded shadow-md border border-outline-variant flex items-center justify-center overflow-hidden p-0">
                                                    {item.coverImage ? (
                                                        <img src={item.coverImage} alt={item.title} className="w-full h-full object-cover" />
                                                    ) : (
                                                        <span className="material-symbols-outlined text-[32px] text-on-surface-variant">book</span>
                                                    )}
                                                </div>
                                                <div className="flex-1">
                                                    <div className="flex justify-between items-start">
                                                        <div>
                                                            <h4 className="font-headline-md text-[20px] font-semibold text-primary-container leading-7">{item.title}</h4>
                                                            <p className="font-body-md text-on-surface-variant flex items-center gap-2">
                                                                <span className="material-symbols-outlined text-[16px]">person</span> {item.authorName || 'Unknown Author'}
                                                                &bull;
                                                                <span className="material-symbols-outlined text-[16px]">category</span> {item.categoryName || 'Unknown Category'}
                                                            </p>
                                                        </div>
                                                        <span className="px-3 py-1 rounded-full bg-success/10 text-success text-[11px] font-bold border border-success/20 uppercase">
                                                            {item.bookType}
                                                        </span>
                                                    </div>
                                                </div>
                                            </div>

                                            {/* Available Copies List (Only for pending & physical books) */}
                                            {(item.bookType === 'PHYSICAL' || item.bookType === 'Physical') && requestDetails.loanInfo.status === 'PENDING' && (
                                                <div className="pt-6 border-t border-outline-variant">
                                                    <h4 className="font-label-md font-bold text-on-surface-variant mb-4 flex items-center gap-2">
                                                        Available Physical Copies
                                                        {approveData.loading && <span className="material-symbols-outlined animate-spin text-[16px]">progress_activity</span>}
                                                    </h4>
                                                    
                                                    <div className="grid grid-cols-1 gap-3 max-h-[300px] overflow-y-auto scrollbar-hide pr-2">
                                                        {!approveData.loading && approveData.copiesMap[item.bookId]?.length === 0 ? (
                                                            <div className="p-4 bg-error-container/20 text-error rounded-xl border border-error-container text-label-md">
                                                                No physical copies currently available.
                                                            </div>
                                                        ) : (
                                                            approveData.copiesMap[item.bookId]?.map(copy => {
                                                                const isSelected = approveData.selectedCopies[item.loanItemId] === copy.copyId;
                                                                return (
                                                                    <div 
                                                                        key={copy.copyId}
                                                                        onClick={() => handleCopySelect(item.loanItemId, copy.copyId)}
                                                                        className={`group flex items-center justify-between p-4 rounded-xl cursor-pointer transition-all ${
                                                                            isSelected 
                                                                            ? 'bg-secondary-fixed/20 border-2 border-secondary' 
                                                                            : 'bg-surface-container-low border border-outline-variant hover:border-secondary/50'
                                                                        }`}
                                                                    >
                                                                        <div className="flex items-center gap-6">
                                                                            <div className="flex flex-col">
                                                                                <span className="text-[10px] font-bold text-on-surface-variant uppercase">Barcode</span>
                                                                                <span className="font-label-md font-bold text-primary">{copy.barcode || copy.copyId}</span>
                                                                            </div>
                                                                            <div className="flex flex-col">
                                                                                <span className="text-[10px] font-bold text-on-surface-variant uppercase">Condition</span>
                                                                                <span className="font-label-md text-on-surface-variant capitalize">{copy.condition || 'Good'}</span>
                                                                            </div>
                                                                        </div>
                                                                        <div className={`transition-opacity ${isSelected ? 'opacity-100 flex items-center gap-3' : 'opacity-0 group-hover:opacity-100'}`}>
                                                                            {isSelected ? (
                                                                                <>
                                                                                    <span className="px-2 py-1 rounded-lg bg-secondary text-on-secondary text-[10px] font-bold tracking-widest uppercase">Selected</span>
                                                                                    <span className="material-symbols-outlined text-secondary" style={{fontVariationSettings: "'FILL' 1"}}>check_circle</span>
                                                                                </>
                                                                            ) : (
                                                                                <span className="material-symbols-outlined text-outline">radio_button_unchecked</span>
                                                                            )}
                                                                        </div>
                                                                    </div>
                                                                );
                                                            })
                                                        )}
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            </div>

                            {/* Action Bar */}
                            {requestDetails.loanInfo.status === 'PENDING' && (
                                <div className="absolute bottom-0 left-0 right-0 h-20 bg-surface-container-lowest border-t border-outline-variant px-8 flex items-center justify-between z-10 shadow-[0_-4px_12px_rgba(0,0,0,0.03)]">
                                    <button 
                                        onClick={openRejectModal}
                                        className="flex items-center gap-2 px-6 py-3 rounded-xl border border-error text-error font-label-md hover:bg-error-container/20 transition-all active:scale-95"
                                    >
                                        <span className="material-symbols-outlined">block</span>
                                        Reject Request
                                    </button>
                                    <div className="flex items-center gap-4">
                                        <p className="font-label-sm text-secondary">
                                            {Object.keys(approveData.selectedCopies).length} Copies Reserved
                                        </p>
                                        <button 
                                            onClick={handleApprove}
                                            disabled={approveData.loading}
                                            className="flex items-center gap-2 px-8 py-3 rounded-xl bg-primary-container text-white font-label-md shadow-md hover:bg-primary transition-all active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
                                        >
                                            <span className="material-symbols-outlined">check_circle</span>
                                            Approve Request
                                        </button>
                                    </div>
                                </div>
                            )}
                        </>
                    ) : (
                        <div className="flex-1 flex flex-col items-center justify-center text-on-surface-variant">
                            <span className="material-symbols-outlined text-[64px] mb-4 opacity-20">library_books</span>
                            <p className="font-label-md">Select a request from the queue to view details</p>
                        </div>
                    )}
                </div>
            </div>

            {/* Reject Modal */}
            {modal.isOpen && modal.type === 'reject' && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center">
                    <div className="absolute inset-0 bg-primary/40 backdrop-blur-sm" onClick={closeModal}></div>
                    <div className="relative bg-white rounded-xl shadow-2xl max-w-md w-full p-8 animate-in zoom-in-95 duration-200">
                        <div className="w-16 h-16 bg-error-container/50 text-error rounded-full flex items-center justify-center mb-6">
                            <span className="material-symbols-outlined text-4xl">cancel</span>
                        </div>
                        <h3 className="text-[24px] font-semibold text-primary mb-2 font-headline-md">Reject Request</h3>
                        <p className="font-body-md text-on-surface-variant mb-6 leading-relaxed">
                            Provide a reason for rejecting this borrow request. The student will be notified via email.
                        </p>
                        
                        <textarea 
                            className="w-full h-32 border border-outline-variant rounded-lg p-3 font-label-md focus:border-primary focus:ring-1 focus:ring-primary bg-surface mb-6 outline-none"
                            placeholder="e.g., Requested books are currently unavailable."
                            value={rejectReason}
                            onChange={(e) => setRejectReason(e.target.value)}
                        ></textarea>
                        
                        <div className="flex gap-4">
                            <button className="flex-1 py-3 border border-outline-variant rounded-lg font-label-md hover:bg-surface-container-low transition-colors" onClick={closeModal}>Cancel</button>
                            <button className="flex-1 py-3 bg-error text-white rounded-lg font-label-md hover:opacity-90 transition-opacity" onClick={handleReject}>Reject Request</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
