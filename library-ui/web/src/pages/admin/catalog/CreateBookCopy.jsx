import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import BarcodeScannerModal from '../../../components/common/BarcodeScannerModal';
import { addBookCopies } from '../../../api/bookApi';
import toast from 'react-hot-toast';

export default function CreateBookCopy() {
    const navigate = useNavigate();
    const location = useLocation();
    
    const [book, setBook] = useState(null);
    const [rows, setRows] = useState([]);
    const [isSubmitting, setIsSubmitting] = useState(false);
    
    // Scanner State
    const [scannerOpen, setScannerOpen] = useState(false);
    const [activeRowIdForScan, setActiveRowIdForScan] = useState(null);

    const existingCopies = book?.totalCopies || 0;

    useEffect(() => {
        if (location.state?.book) {
            setBook(location.state.book);
            setRows([{ id: 1, barcode: `${location.state.book.isbn}-001`, shelf: '', condition: 'New' }]);
        } else {
            navigate('/dashboard/catalog');
        }
    }, [location.state, navigate]);

    const addRow = () => {
        setRows([...rows, { id: Date.now(), barcode: '', shelf: '', condition: 'New' }]);
    };

    const removeRow = (id) => {
        setRows(rows.filter(r => r.id !== id));
    };

    const handleRowChange = (id, field, value) => {
        setRows(rows.map(r => r.id === id ? { ...r, [field]: value } : r));
    };

    const handleOpenScanner = (rowId) => {
        setActiveRowIdForScan(rowId);
        setScannerOpen(true);
    };

    const handleScanComplete = (code) => {
        if (activeRowIdForScan) {
            handleRowChange(activeRowIdForScan, 'barcode', code);
        }
    };

    const handleSubmit = async () => {
        if (!book || !book.isbn) return;
        
        // Validate
        for (const r of rows) {
            if (!r.barcode.trim()) {
                toast.error("Please fill in the barcode for all copies.");
                return;
            }
        }

        try {
            setIsSubmitting(true);
            const payload = rows.map(r => ({
                barcode: r.barcode,
                shelf: r.shelf,
                condition: r.condition.toUpperCase() // Convert to backend enum style
            }));
            
            await addBookCopies(book.isbn, payload);
            toast.success("Copies registered successfully!");
            navigate('/dashboard/catalog');
        } catch (err) {
            console.error("Error adding copies:", err);
            toast.error("Failed to register copies.");
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="pb-32 pt-4 animate-in fade-in duration-500">
            {/* Header Section */}
            <div className="mb-10">
                <nav className="flex items-center gap-2 text-xs text-muted-foreground mb-4 uppercase tracking-wider font-semibold">
                    <span>Catalog</span>
                    <span className="material-symbols-outlined text-[14px]">chevron_right</span>
                    <span>Add Book</span>
                    <span className="material-symbols-outlined text-[14px]">chevron_right</span>
                    <span className="text-primary font-bold">Add Copies</span>
                </nav>
                <div className="flex items-center gap-4 mb-2">
                    <h2 className="text-3xl font-bold text-primary">Add Book Copies</h2>
                    <span className="bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-300 text-xs px-3 py-1 rounded-full font-bold">Existing Book</span>
                </div>
                <p className="text-muted-foreground">This title already exists in the Digital Sanctuary. Register additional physical copies to the collection.</p>
            </div>

            {/* Top Grid: Book Info & Summary */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mb-12">
                {/* Left: Book Information Card */}
                <div className="lg:col-span-8 bg-card border border-border rounded-xl p-6 lg:p-8 flex flex-col sm:flex-row gap-8 shadow-sm transition-all">
                    <div className="w-40 flex-shrink-0 mx-auto sm:mx-0">
                        <div className="aspect-[2/3] bg-muted/50 rounded-lg overflow-hidden border border-border relative flex items-center justify-center">
                            {book?.coverImage ? (
                                <img src={book?.coverImage} alt={book?.title} className="w-full h-full object-cover" />
                            ) : (
                                <span className="material-symbols-outlined text-5xl text-muted-foreground">menu_book</span>
                            )}
                        </div>
                    </div>
                    <div className="flex-1">
                        <div className="flex justify-between items-start mb-6">
                            <div>
                                <h3 className="text-2xl font-bold text-primary mb-1">{book?.title || 'Unknown Title'}</h3>
                                <p className="text-sm font-semibold text-muted-foreground">by {book?.authorName || 'Unknown Author'}</p>
                            </div>
                            <span className="bg-emerald-100 dark:bg-emerald-900/30 text-emerald-800 dark:text-emerald-300 px-3 py-1 rounded-full text-xs font-bold border border-emerald-200 dark:border-emerald-800 uppercase tracking-widest hidden sm:block">{book?.status || 'ACTIVE'}</span>
                        </div>
                        <div className="grid grid-cols-2 gap-y-6 gap-x-8">
                            <div>
                                <label className="block text-xs font-bold text-muted-foreground uppercase tracking-wider mb-1">Author</label>
                                <p className="font-semibold text-foreground">{book?.authorName || 'Unknown'}</p>
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-muted-foreground uppercase tracking-wider mb-1">ISBN-13</label>
                                <p className="font-semibold text-foreground">{book?.isbn || 'N/A'}</p>
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-muted-foreground uppercase tracking-wider mb-1">Year</label>
                                <p className="font-semibold text-foreground">{book?.publicationYear || 'N/A'}</p>
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-muted-foreground uppercase tracking-wider mb-1">Category</label>
                                <p className="font-semibold text-foreground">{book?.categoryName || 'General'}</p>
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-muted-foreground uppercase tracking-wider mb-1">Language</label>
                                <p className="font-semibold text-foreground">{book?.language || 'English'}</p>
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-muted-foreground uppercase tracking-wider mb-1">Current Copies</label>
                                <p className="font-semibold text-foreground text-lg">{existingCopies}</p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Right: Summary Card */}
                <div className="lg:col-span-4 flex flex-col gap-6">
                    <div className="bg-primary text-primary-foreground rounded-xl p-6 shadow-sm">
                        <h3 className="text-xl font-bold mb-6">Inventory Summary</h3>
                        <div className="space-y-4 mb-8">
                            <div className="flex justify-between items-center pb-3 border-b border-primary-foreground/20">
                                <span className="text-primary-foreground/80 font-medium">Existing Copies</span>
                                <span className="text-xl font-bold">{existingCopies}</span>
                            </div>
                            <div className="flex justify-between items-center pb-3 border-b border-primary-foreground/20">
                                <span className="text-primary-foreground/80 font-medium">New Copies Added</span>
                                <span className="text-xl font-bold text-blue-400">{rows.length}</span>
                            </div>
                            <div className="flex justify-between items-center font-bold">
                                <span>Total Inventory</span>
                                <span className="text-3xl">{existingCopies + rows.length}</span>
                            </div>
                        </div>
                    </div>
                    <div className="bg-muted/30 rounded-xl p-6 border border-border">
                        <div className="flex items-start gap-3 text-muted-foreground">
                            <span className="material-symbols-outlined text-primary">info</span>
                            <div className="text-sm">
                                <p className="font-bold mb-1 text-foreground">Administrative Note</p>
                                <p>Ensure shelf codes follow the institutional naming convention (e.g., A-102 for Section A, Shelf 102).</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Main Section: Table */}
            <div className="bg-card border border-border rounded-xl overflow-hidden shadow-sm">
                <div className="px-6 lg:px-8 py-6 border-b border-border flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                    <h3 className="text-xl font-bold text-primary">Register New Copies</h3>
                    <button 
                        className="flex items-center gap-2 px-4 py-2 bg-muted text-foreground rounded-lg text-sm font-bold hover:bg-muted/80 transition-all border border-border" 
                        onClick={addRow}
                    >
                        <span className="material-symbols-outlined text-[20px]">add</span>
                        Add Row
                    </button>
                </div>
                <div className="w-full overflow-x-auto">
                    <table className="w-full text-left border-collapse min-w-[600px]">
                        <thead>
                            <tr className="bg-muted/30 text-muted-foreground text-xs uppercase tracking-wider font-bold">
                                <th className="px-6 lg:px-8 py-4">Barcode</th>
                                <th className="px-6 lg:px-8 py-4">Shelf Code</th>
                                <th className="px-6 lg:px-8 py-4">Condition</th>
                                <th className="px-6 lg:px-8 py-4 text-right">Remove</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-border">
                            {rows.map((row) => (
                                <tr key={row.id} className="hover:bg-muted/20 transition-colors animate-in fade-in duration-300">
                                    <td className="px-6 lg:px-8 py-4">
                                        <div className="relative group max-w-xs">
                                            <span 
                                                className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground group-focus-within:text-primary transition-colors text-[20px] cursor-pointer hover:text-blue-500"
                                                onClick={() => handleOpenScanner(row.id)}
                                                title="Scan Barcode"
                                            >
                                                barcode_scanner
                                            </span>
                                            <input 
                                                className="w-full pl-10 pr-4 py-2 border border-border rounded-lg bg-background focus:ring-1 focus:ring-primary focus:border-primary outline-none transition-all placeholder:text-muted-foreground/50 text-sm font-medium" 
                                                placeholder="Scan or Enter Barcode" 
                                                type="text" 
                                                value={row.barcode}
                                                onChange={(e) => handleRowChange(row.id, 'barcode', e.target.value)}
                                            />
                                        </div>
                                    </td>
                                    <td className="px-6 lg:px-8 py-4">
                                        <input 
                                            className="w-32 px-4 py-2 border border-border rounded-lg bg-background focus:ring-1 focus:ring-primary focus:border-primary outline-none transition-all text-sm font-medium" 
                                            placeholder="e.g., A-102" 
                                            type="text" 
                                            value={row.shelf}
                                            onChange={(e) => handleRowChange(row.id, 'shelf', e.target.value)}
                                        />
                                    </td>
                                    <td className="px-6 lg:px-8 py-4">
                                        <select 
                                            className="w-full sm:w-48 px-4 py-2 border border-border rounded-lg bg-background focus:ring-1 focus:ring-primary focus:border-primary outline-none transition-all cursor-pointer text-sm font-medium"
                                            value={row.condition}
                                            onChange={(e) => handleRowChange(row.id, 'condition', e.target.value)}
                                        >
                                            <option value="New">New</option>
                                            <option value="Good">Good</option>
                                            <option value="Fair">Fair</option>
                                            <option value="Damaged">Damaged</option>
                                        </select>
                                    </td>
                                    <td className="px-6 lg:px-8 py-4 text-right">
                                        <button 
                                            className="text-muted-foreground hover:text-destructive transition-colors p-2 rounded-full hover:bg-destructive/10"
                                            onClick={() => removeRow(row.id)}
                                        >
                                            <span className="material-symbols-outlined text-[20px]">delete_outline</span>
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
                <div className="p-6 lg:p-8 bg-muted/10 border-t border-border">
                    <button 
                        className="w-full border-2 border-dashed border-border rounded-xl py-6 text-muted-foreground hover:text-primary hover:border-primary hover:bg-muted/30 transition-all flex flex-col items-center gap-2 group" 
                        onClick={addRow}
                    >
                        <span className="material-symbols-outlined text-4xl group-hover:scale-110 transition-transform">add_circle</span>
                        <span className="text-sm font-bold">Click to append another physical copy to the registry</span>
                    </button>
                </div>
            </div>

            {/* Sticky Footer */}
            <div className="fixed bottom-0 lg:left-64 left-0 right-0 bg-background/80 backdrop-blur-md border-t border-border px-4 lg:px-8 py-4 flex flex-col sm:flex-row justify-between items-center z-50 gap-4">
                <div className="flex items-center gap-2 text-muted-foreground">
                    <span className="material-symbols-outlined text-[20px]">info</span>
                    <span className="text-sm font-bold">Ensure all barcodes are accurate.</span>
                </div>
                <div className="flex items-center gap-4 w-full sm:w-auto">
                    <button 
                        className="flex-1 sm:flex-none px-8 py-2.5 border border-border text-foreground font-bold rounded-xl hover:bg-muted transition-all text-sm"
                        onClick={() => navigate('/dashboard/catalog')}
                        disabled={isSubmitting}
                    >
                        Cancel
                    </button>
                    <button 
                        className={`flex-1 sm:flex-none px-8 py-2.5 bg-primary text-primary-foreground font-bold rounded-xl hover:opacity-90 shadow-md transition-all active:scale-95 text-sm ${isSubmitting ? 'opacity-70 cursor-not-allowed' : ''}`}
                        onClick={handleSubmit}
                        disabled={isSubmitting}
                    >
                        {isSubmitting ? 'Registering...' : 'Register Copies'}
                    </button>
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
