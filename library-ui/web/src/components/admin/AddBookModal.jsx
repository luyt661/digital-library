import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import apiClient from '../../api/apiClient';
import BarcodeScannerModal from '../common/BarcodeScannerModal';

export default function AddBookModal({ isOpen, onClose }) {
    const navigate = useNavigate();
    const [isbn, setIsbn] = useState('');
    const [status, setStatus] = useState('idle'); // 'idle', 'loading', 'success', 'not_found'
    const [bookData, setBookData] = useState(null);
    const [scannerOpen, setScannerOpen] = useState(false);

    const handleCheckIsbnValue = async (checkIsbnValue) => {
        if (!checkIsbnValue.trim()) return;
        setStatus('loading');
        try {
            const { data } = await apiClient.get('/api/books/check-isbn', { params: { isbn: checkIsbnValue.trim() } });
            if (data.exists) {
                setBookData(data.bookDetails);
                setStatus('success');
            } else {
                setBookData(null);
                setStatus('not_found');
            }
        } catch (error) {
            console.error("Error checking ISBN", error);
            setStatus('not_found');
        }
    };

    const handleCheckIsbn = () => {
        handleCheckIsbnValue(isbn);
    };

    const handleClose = () => {
        setStatus('idle');
        setIsbn('');
        setBookData(null);
        setScannerOpen(false);
        onClose();
    };

    const handleAddCopies = () => {
        handleClose();
        navigate('/dashboard/catalog/add-copies', { state: { book: bookData } });
    };

    const handleRegisterNew = () => {
        handleClose();
        navigate('/dashboard/catalog/new', { state: { isbn } });
    };

    const handleScanComplete = (code) => {
        setIsbn(code);
        handleCheckIsbnValue(code);
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-background/60 backdrop-blur-sm transition-all duration-300 animate-in fade-in overflow-y-auto">
            {/* Add Book Modal */}
            <div className="bg-card w-full max-w-2xl rounded-xl shadow-2xl border border-border overflow-hidden animate-in zoom-in-95 duration-300 relative mx-4 my-8">
                
                {/* Modal Header */}
                <div className="px-8 py-6 border-b border-border bg-card">
                    <div className="flex justify-between items-start">
                        <div>
                            <h2 className="text-2xl font-bold text-primary tracking-tight">Add Book</h2>
                            <p className="text-sm text-muted-foreground mt-1">Automatic ISBN detection logic will verify records against the global registry and local database.</p>
                        </div>
                        <button 
                            className="p-2 hover:bg-muted rounded-full transition-colors text-muted-foreground" 
                            onClick={handleClose}
                        >
                            <span className="material-symbols-outlined text-[20px]">close</span>
                        </button>
                    </div>
                </div>
                
                <div className="px-8 py-8 space-y-8 bg-card">

                    {/* ISBN Input Section */}
                    <div className="space-y-3">
                        <label className="text-xs font-bold text-primary uppercase tracking-wider block">Scan or Enter ISBN</label>
                        <div className="relative group">
                            <div 
                                className="absolute inset-y-0 left-4 flex items-center text-muted-foreground group-focus-within:text-blue-600 transition-colors cursor-pointer hover:text-blue-600"
                                onClick={() => setScannerOpen(true)}
                                title="Scan QR Code / Barcode"
                            >
                                <span className="material-symbols-outlined">qr_code</span>
                            </div>
                            <input 
                                className="w-full bg-background border border-border focus:border-blue-600 focus:ring-1 focus:ring-blue-600 rounded-xl pl-12 pr-24 py-5 text-xl font-bold text-primary placeholder:text-muted-foreground transition-all outline-none shadow-sm" 
                                placeholder="Enter ISBN-10 or ISBN-13" 
                                type="text" 
                                value={isbn}
                                onChange={(e) => setIsbn(e.target.value)}
                                onKeyDown={(e) => e.key === 'Enter' && handleCheckIsbn()}
                            />
                            <div className="absolute inset-y-0 right-4 flex items-center gap-2">
                                <button 
                                    className="p-2 hover:bg-muted rounded-lg text-muted-foreground transition-colors" 
                                    title="Clear input"
                                    onClick={() => { setIsbn(''); setStatus('idle'); setBookData(null); }}
                                >
                                    <span className="material-symbols-outlined text-[20px]">close</span>
                                </button>
                                <div className="w-px h-8 bg-border mx-1"></div>
                                <button 
                                    className={`p-2 rounded-lg transition-colors hover:bg-muted text-blue-600`} 
                                    title="Scan Barcode"
                                    onClick={() => setScannerOpen(true)}
                                >
                                    <span className="material-symbols-outlined text-[20px]" style={{ fontVariationSettings: "'FILL' 1" }}>barcode_scanner</span>
                                </button>
                            </div>
                        </div>
                        <div className="flex justify-between items-center px-1">
                            <p className="text-xs text-muted-foreground font-medium">Examples: <span className="text-blue-600 cursor-pointer hover:underline" onClick={() => setIsbn('9780132350884')}>Exists (9780132350884)</span>, <span className="text-blue-600 cursor-pointer hover:underline" onClick={() => setIsbn('9781491950357')}>New (9781491950357)</span></p>
                            <button 
                                className={`bg-primary text-primary-foreground px-8 py-3 rounded-xl text-sm font-bold flex items-center gap-3 hover:opacity-90 active:scale-95 transition-all shadow-md ${status === 'loading' ? 'opacity-80 cursor-not-allowed' : ''}`}
                                onClick={handleCheckIsbn}
                                disabled={status === 'loading'}
                            >
                                {status === 'loading' && (
                                    <svg className="animate-spin h-4 w-4 text-white" fill="none" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                        <path className="opacity-75" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" fill="currentColor"></path>
                                    </svg>
                                )}
                                <span>{status === 'loading' ? 'Checking ISBN...' : 'Check ISBN'}</span>
                            </button>
                        </div>
                    </div>
                    
                    {/* Result State: ISBN Found */}
                    {status === 'success' && bookData && (
                        <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
                            <div className="bg-blue-50/50 dark:bg-blue-900/10 border border-blue-200 dark:border-blue-800 rounded-xl p-6 flex flex-col sm:flex-row gap-6 items-start">
                                <div className="relative group shrink-0 mx-auto sm:mx-0">
                                    <div className="w-32 h-44 bg-background shadow-md rounded overflow-hidden border border-border flex items-center justify-center">
                                        {bookData.coverImage ? (
                                            <img src={bookData.coverImage} alt={bookData.title} className="w-full h-full object-cover" />
                                        ) : (
                                            <span className="material-symbols-outlined text-muted-foreground text-4xl">menu_book</span>
                                        )}
                                    </div>
                                    <div className="absolute -top-2 -right-2 bg-blue-600 text-white w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs shadow-lg">
                                        +{bookData.availableCopies || 0}
                                    </div>
                                </div>
                                <div className="flex-1 space-y-4">
                                    <div className="flex justify-between items-start">
                                        <div>
                                            <h3 className="text-xl font-bold text-primary">{bookData.title}</h3>
                                            <p className="text-sm text-muted-foreground">by {bookData.authorName || 'Unknown'}</p>
                                        </div>
                                        <span className="bg-blue-100 text-blue-800 dark:bg-blue-900/50 dark:text-blue-300 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest whitespace-nowrap">In Catalog</span>
                                    </div>
                                    <div className="grid grid-cols-2 gap-4 text-sm">
                                        <div>
                                            <p className="text-xs text-muted-foreground uppercase tracking-wider mb-0.5">ISBN</p>
                                            <p className="font-bold text-foreground">{bookData.isbn}</p>
                                        </div>
                                        <div>
                                            <p className="text-xs text-muted-foreground uppercase tracking-wider mb-0.5">Category</p>
                                            <p className="font-bold text-foreground">{bookData.categoryName || 'General'}</p>
                                        </div>
                                        <div>
                                            <p className="text-xs text-muted-foreground uppercase tracking-wider mb-0.5">Total Copies</p>
                                            <p className="font-bold text-foreground">{bookData.totalCopies || 0} Units</p>
                                        </div>
                                        <div>
                                            <p className="text-xs text-muted-foreground uppercase tracking-wider mb-0.5">Status</p>
                                            <p className="font-bold text-blue-600">{bookData.status || 'Verified Record'}</p>
                                        </div>
                                    </div>
                                    <div className="bg-background/80 p-4 rounded-lg border border-border border-dashed">
                                        <p className="text-sm text-muted-foreground italic leading-relaxed">
                                            "This book already exists in the catalog. The next step is to register additional physical copies for the collection."
                                        </p>
                                    </div>
                                    <div className="flex justify-end pt-2">
                                        <button 
                                            className="bg-blue-600 text-white px-6 py-2.5 rounded-lg text-sm font-bold hover:bg-blue-700 hover:shadow-lg transition-all flex items-center gap-2 active:scale-95"
                                            onClick={handleAddCopies}
                                        >
                                            <span className="material-symbols-outlined text-[18px]">library_add</span>
                                            Add Book Copies
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Result State: ISBN Not Found */}
                    {status === 'not_found' && (
                        <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
                            <div className="bg-emerald-50/50 dark:bg-emerald-900/10 border border-emerald-200 dark:border-emerald-800 rounded-xl p-6 flex flex-col sm:flex-row gap-6 items-start">
                                <div className="shrink-0 mx-auto sm:mx-0">
                                    <div className="w-16 h-16 bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 rounded-full flex items-center justify-center">
                                        <span className="material-symbols-outlined text-3xl">check_circle</span>
                                    </div>
                                </div>
                                <div className="flex-1 space-y-4">
                                    <div>
                                        <h3 className="text-xl font-bold text-primary">New ISBN Detected</h3>
                                        <p className="text-sm text-muted-foreground mt-1">
                                            The ISBN <strong>{isbn}</strong> was not found in your current catalog.
                                        </p>
                                    </div>
                                    <div className="bg-background/80 p-4 rounded-lg border border-border border-dashed">
                                        <p className="text-sm text-muted-foreground italic leading-relaxed">
                                            "You can now create a new book record for this ISBN and then begin adding physical or digital copies."
                                        </p>
                                    </div>
                                    <div className="flex justify-end pt-2">
                                        <button 
                                            className="bg-emerald-600 text-white px-6 py-2.5 rounded-lg text-sm font-bold hover:bg-emerald-700 hover:shadow-lg transition-all flex items-center gap-2 active:scale-95"
                                            onClick={handleRegisterNew}
                                        >
                                            <span className="material-symbols-outlined text-[18px]">add_circle</span>
                                            Register New Book
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
                
                {/* Modal Footer */}
                <div className="px-8 py-4 bg-muted/30 flex justify-between items-center border-t border-border">
                    <button 
                        className="text-sm font-bold text-muted-foreground hover:text-primary transition-colors px-4 py-2" 
                        onClick={handleClose}
                    >
                        Cancel
                    </button>
                    <div className="flex gap-4">
                        <button className="text-sm font-bold text-muted-foreground px-4 py-2 border border-border rounded-lg hover:bg-muted transition-all" onClick={handleRegisterNew}>Manual Entry</button>
                    </div>
                </div>
            </div>
            <BarcodeScannerModal 
                isOpen={scannerOpen}
                onClose={() => setScannerOpen(false)}
                onScan={handleScanComplete}
            />
        </div>
    );
}
