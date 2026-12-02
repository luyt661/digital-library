import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getAdminBookDetails } from '../../../api/bookApi';
import EditCopyModal from '../../../components/admin/modals/EditCopyModal';

export default function BookDetails() {
    const { id } = useParams();
    const navigate = useNavigate();
    const [book, setBook] = useState(null);
    const [loading, setLoading] = useState(true);

    const [editingCopy, setEditingCopy] = useState(null);

    const fetchBookDetails = async () => {
        try {
            const data = await getAdminBookDetails(id);
            setBook(data);
        } catch (error) {
            console.error("Failed to fetch book details", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchBookDetails();
    }, [id]);

    if (loading) return <div className="p-8 text-center">Loading...</div>;
    if (!book) return <div className="p-8 text-center text-red-500">Book not found.</div>;

    const availablePercentage = book.totalCopies ? (book.availableCopies / book.totalCopies) * 100 : 0;
    const borrowedPercentage = book.totalCopies ? (book.borrowedCopies / book.totalCopies) * 100 : 0;
    const maintenancePercentage = book.totalCopies ? (book.maintenanceCopies / book.totalCopies) * 100 : 0;
    const lostPercentage = book.totalCopies ? (book.lostCopies / book.totalCopies) * 100 : 0;

    return (
        <div className="pb-24 animate-in fade-in duration-500">
            {/* Top Navigation Bar */}
            <header className="flex justify-between items-center w-full mb-6">
                <div className="flex flex-col">
                    <nav className="flex items-center gap-2 text-muted-foreground mb-1">
                        <span className="text-xs uppercase tracking-wider font-semibold" onClick={() => navigate('/dashboard/catalog')} style={{cursor: 'pointer'}}>Catalog</span>
                        <span className="material-symbols-outlined text-[14px]">chevron_right</span>
                        <span className="text-xs uppercase tracking-wider font-bold text-primary">Book Details</span>
                    </nav>
                    <h2 className="text-3xl font-bold text-primary leading-none">Book Details</h2>
                    <p className="text-muted-foreground mt-1 text-sm">View complete information about this book and its physical copies.</p>
                </div>
                <div className="flex items-center gap-4">
                    <button onClick={() => navigate(`/dashboard/catalog/edit/${id}`)} className="flex items-center gap-2 px-6 py-2.5 border border-primary text-primary rounded-xl hover:bg-primary hover:text-white transition-all font-semibold">
                        <span className="material-symbols-outlined text-[20px]">edit</span>
                        Edit Book
                    </button>
                    <button onClick={() => navigate('/dashboard/catalog')} className="p-2 text-muted-foreground hover:bg-muted rounded-full transition-colors">
                        <span className="material-symbols-outlined">close</span>
                    </button>
                </div>
            </header>

            {/* Content Canvas */}
            <div className="w-full">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                    
                    {/* Left Column */}
                    <div className="lg:col-span-8 space-y-6">
                        
                        {/* Book Information Card */}
                        <section className="bg-card border border-border rounded-xl p-6 lg:p-8 shadow-sm">
                            <div className="flex flex-col sm:flex-row gap-8">
                                {/* Book Cover */}
                                <div className="flex-shrink-0 mx-auto sm:mx-0">
                                    <div className="w-48 aspect-[3/4] bg-muted rounded-lg overflow-hidden border border-border relative group">
                                        <img 
                                            className="w-full h-full object-cover" 
                                            src={book.coverImage || '/placeholder-book.svg'} 
                                            alt={book.title} 
                                            onError={(e) => { 
                                                e.currentTarget.onerror = null; 
                                                e.currentTarget.src = '/placeholder-book.svg'; 
                                            }}
                                        />
                                    </div>
                                    <div className="mt-4 flex flex-col items-center gap-2">
                                        {book.status === 'ACTIVE' && <span className="px-3 py-1 bg-green-100 text-green-800 text-[10px] font-bold uppercase tracking-widest rounded-full">Active</span>}
                                        {book.status !== 'ACTIVE' && <span className="px-3 py-1 bg-muted text-muted-foreground text-[10px] font-bold uppercase tracking-widest rounded-full">{book.status}</span>}
                                        <span className="text-xs text-muted-foreground">ISBN: {book.isbn}</span>
                                    </div>
                                </div>
                                
                                {/* Primary Details */}
                                <div className="flex-1 space-y-6">
                                    <div>
                                        <h3 className="text-2xl font-bold text-primary mb-2">{book.title}</h3>
                                        <p className="text-muted-foreground leading-relaxed text-sm">
                                            {book.description || 'No description available.'}
                                        </p>
                                    </div>
                                    <div className="grid grid-cols-2 gap-y-4 gap-x-8 pt-4 border-t border-border">
                                        <div className="space-y-1">
                                            <span className="text-xs text-muted-foreground uppercase tracking-wider font-semibold">Publication Year</span>
                                            <p className="font-semibold text-primary">{book.publicationYear || 'N/A'}</p>
                                        </div>
                                        <div className="space-y-1">
                                            <span className="text-xs text-muted-foreground uppercase tracking-wider font-semibold">Language</span>
                                            <p className="font-semibold text-primary">{book.language || 'N/A'}</p>
                                        </div>
                                        <div className="space-y-1">
                                            <span className="text-xs text-muted-foreground uppercase tracking-wider font-semibold">Book Type</span>
                                            <p className="font-semibold text-primary">{book.bookType}</p>
                                        </div>
                                        <div className="space-y-1">
                                            <span className="text-xs text-muted-foreground uppercase tracking-wider font-semibold">Acquisition Date</span>
                                            <p className="font-semibold text-primary">{new Date(book.createdAt).toLocaleDateString()}</p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </section>

                        {/* Classification Card */}
                        <section className="bg-card border border-border rounded-xl p-6 lg:p-8 shadow-sm">
                            <div className="flex items-center gap-2 mb-6">
                                <span className="material-symbols-outlined text-blue-600">category</span>
                                <h3 className="text-xl font-bold text-primary">Classification</h3>
                            </div>
                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-8">
                                <div className="space-y-1">
                                    <span className="text-xs text-muted-foreground uppercase tracking-wider font-semibold">Primary Author</span>
                                    <div className="flex items-center gap-3 mt-2">
                                        <div className="w-8 h-8 rounded-full bg-muted flex items-center justify-center font-bold text-xs text-blue-600">
                                            {book.authorName ? book.authorName.charAt(0) : '?'}
                                        </div>
                                        <p className="font-semibold text-primary">{book.authorName || 'Unknown'}</p>
                                    </div>
                                </div>
                                <div className="space-y-1">
                                    <span className="text-xs text-muted-foreground uppercase tracking-wider font-semibold">Publisher</span>
                                    <p className="font-semibold text-primary mt-2">{book.publisherName || 'Unknown'}</p>
                                </div>
                                <div className="space-y-1">
                                    <span className="text-xs text-muted-foreground uppercase tracking-wider font-semibold">Category</span>
                                    <div className="mt-2">
                                        <span className="px-3 py-1.5 bg-blue-100 text-blue-800 text-sm font-semibold rounded-lg">{book.categoryName || 'Unknown'}</span>
                                    </div>
                                </div>
                            </div>
                        </section>
                    </div>
                    
                    {/* Right Column */}
                    <div className="lg:col-span-4 space-y-6">
                        {/* Inventory Summary Card */}
                        <section className="bg-card border border-border rounded-xl p-6 lg:p-8 shadow-sm">
                            <div className="flex items-center gap-2 mb-8">
                                <span className="material-symbols-outlined text-blue-600">inventory_2</span>
                                <h3 className="text-xl font-bold text-primary">Inventory Summary</h3>
                            </div>
                            <div className="space-y-6">
                                <div className="flex justify-between items-end pb-4 border-b border-border">
                                    <div className="space-y-1">
                                        <span className="text-xs text-muted-foreground uppercase tracking-wider font-semibold">Total Copies</span>
                                        <p className="text-4xl font-bold text-primary leading-none">
                                            {book.totalCopies < 10 ? `0${book.totalCopies}` : book.totalCopies}
                                        </p>
                                    </div>
                                    <div className="text-right">
                                        <span className="text-muted-foreground text-xs font-semibold">System Capacity</span>
                                    </div>
                                </div>
                                <div className="space-y-4">
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-3">
                                            <div className="w-2 h-2 rounded-full bg-green-500"></div>
                                            <span className="text-sm font-semibold text-primary">Available</span>
                                        </div>
                                        <span className="font-bold text-primary">{book.availableCopies}</span>
                                    </div>
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-3">
                                            <div className="w-2 h-2 rounded-full bg-blue-600"></div>
                                            <span className="text-sm font-semibold text-primary">Borrowed</span>
                                        </div>
                                        <span className="font-bold text-primary">{book.borrowedCopies}</span>
                                    </div>
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-3">
                                            <div className="w-2 h-2 rounded-full bg-amber-500"></div>
                                            <span className="text-sm font-semibold text-primary">Maintenance</span>
                                        </div>
                                        <span className="font-bold text-primary">{book.maintenanceCopies}</span>
                                    </div>
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-3">
                                            <div className="w-2 h-2 rounded-full bg-red-600"></div>
                                            <span className="text-sm font-semibold text-primary">Lost</span>
                                        </div>
                                        <span className="font-bold text-primary">{book.lostCopies}</span>
                                    </div>
                                </div>
                                
                                <div className="pt-4 mt-6">
                                    <div className="w-full bg-muted h-2 rounded-full overflow-hidden flex">
                                        <div className="bg-green-500 h-full" style={{ width: `${availablePercentage}%` }}></div>
                                        <div className="bg-blue-600 h-full" style={{ width: `${borrowedPercentage}%` }}></div>
                                        <div className="bg-amber-500 h-full" style={{ width: `${maintenancePercentage}%` }}></div>
                                        <div className="bg-red-600 h-full" style={{ width: `${lostPercentage}%` }}></div>
                                    </div>
                                    <p className="text-[10px] text-muted-foreground uppercase mt-3 tracking-widest text-center font-semibold">Physical Asset Distribution</p>
                                </div>
                            </div>
                        </section>
                        
                        {/* Reading Statistics */}
                        <div className="p-6 bg-[#002347] rounded-xl text-white">
                            <div className="flex items-center gap-3 mb-3">
                                <span className="material-symbols-outlined text-blue-400">auto_stories</span>
                                <span className="font-semibold text-sm">Reading Statistics</span>
                            </div>
                            <p className="text-sm opacity-80 mb-4">This title has been borrowed 0 times in the last 12 months.</p>
                            <button className="w-full py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-semibold text-sm transition-colors" disabled>
                                View Analytics (Coming Soon)
                            </button>
                        </div>
                    </div>
                    
                    {/* Bottom Section: Physical Copies Table */}
                    <div className="lg:col-span-12 mt-4">
                        <section className="bg-card border border-border rounded-xl shadow-sm overflow-hidden">
                            <div className="px-6 py-5 border-b border-border flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                                <div className="flex items-center gap-2">
                                    <span className="material-symbols-outlined text-blue-600">barcode_reader</span>
                                    <h3 className="text-xl font-bold text-primary">Physical Copies</h3>
                                    <span className="ml-4 px-2 py-0.5 bg-muted rounded text-xs text-muted-foreground font-semibold">{book.totalCopies} Items Total</span>
                                </div>
                                <div className="flex items-center gap-4 w-full sm:w-auto">
                                    <div className="relative flex-1 sm:w-64">
                                        <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground text-[20px]">search</span>
                                        <input 
                                            className="w-full pl-10 pr-4 py-2 border border-border rounded-lg bg-background text-sm focus:ring-1 focus:ring-primary focus:border-primary transition-all outline-none" 
                                            placeholder="Search by barcode..." 
                                            type="text"
                                        />
                                    </div>
                                    <button className="flex items-center gap-2 px-4 py-2 border border-border rounded-lg text-sm text-muted-foreground hover:bg-muted transition-colors font-semibold">
                                        <span className="material-symbols-outlined text-[18px]">filter_list</span>
                                        Filter
                                    </button>
                                </div>
                            </div>
                            
                            <div className="overflow-x-auto">
                                <table className="w-full text-left border-collapse">
                                    <thead>
                                        <tr className="bg-muted/50 border-b border-border">
                                            <th className="px-6 py-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Barcode</th>
                                            <th className="px-6 py-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Shelf Code</th>
                                            <th className="px-6 py-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Condition</th>
                                            <th className="px-6 py-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Status</th>
                                            <th className="px-6 py-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Created At</th>
                                            <th className="px-6 py-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider text-right">Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-border">
                                        {book.copies && book.copies.length > 0 ? book.copies.map(copy => (
                                            <tr key={copy.copyId} className="hover:bg-muted/30 transition-colors">
                                                <td className="px-6 py-4 text-sm font-mono text-primary font-medium">{copy.barcode}</td>
                                                <td className="px-6 py-4 text-sm text-primary">{copy.shelfCode || 'N/A'}</td>
                                                <td className="px-6 py-4 text-sm text-primary">{copy.conditionStatus || 'N/A'}</td>
                                                <td className="px-6 py-4">
                                                    {copy.status === 'ACTIVE' && (
                                                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-green-50 text-green-700 text-xs font-bold uppercase tracking-wider border border-green-200">
                                                            <span className="w-1.5 h-1.5 rounded-full bg-green-600"></span>
                                                            Available
                                                        </span>
                                                    )}
                                                    {copy.status === 'BORROWED' && (
                                                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-blue-50 text-blue-700 text-xs font-bold uppercase tracking-wider border border-blue-200">
                                                            <span className="w-1.5 h-1.5 rounded-full bg-blue-600"></span>
                                                            Borrowed
                                                        </span>
                                                    )}
                                                    {copy.status === 'MAINTENANCE' && (
                                                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-50 text-amber-700 text-xs font-bold uppercase tracking-wider border border-amber-200">
                                                            <span className="w-1.5 h-1.5 rounded-full bg-amber-500"></span>
                                                            Maintenance
                                                        </span>
                                                    )}
                                                    {copy.status === 'LOST' && (
                                                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-red-50 text-red-700 text-xs font-bold uppercase tracking-wider border border-red-200">
                                                            <span className="w-1.5 h-1.5 rounded-full bg-red-600"></span>
                                                            Lost
                                                        </span>
                                                    )}
                                                    {copy.status === 'REMOVED' && (
                                                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-gray-100 text-gray-700 text-xs font-bold uppercase tracking-wider border border-gray-300">
                                                            <span className="w-1.5 h-1.5 rounded-full bg-gray-500"></span>
                                                            Removed
                                                        </span>
                                                    )}
                                                </td>
                                                <td className="px-6 py-4 text-sm text-muted-foreground">
                                                    {copy.createdAt ? new Date(copy.createdAt).toLocaleDateString() : 'N/A'}
                                                </td>
                                                <td className="px-6 py-4 text-right">
                                                    <button 
                                                        onClick={() => setEditingCopy(copy)}
                                                        title="Edit Copy"
                                                        className="p-1 hover:text-blue-600 text-muted-foreground transition-colors flex items-center justify-center mx-auto sm:ml-auto sm:mr-0"
                                                    >
                                                        <span className="material-symbols-outlined text-[20px]">edit</span>
                                                    </button>
                                                </td>
                                            </tr>
                                        )) : (
                                            <tr>
                                                <td colSpan="6" className="px-6 py-8 text-center text-muted-foreground text-sm">No physical copies found for this book.</td>
                                            </tr>
                                        )}
                                    </tbody>
                                </table>
                            </div>
                            
                            {/* Table Footer */}
                            <div className="px-6 py-4 bg-muted/30 border-t border-border flex justify-between items-center">
                                <span className="text-xs font-semibold text-muted-foreground">
                                    Showing {book.copies?.length || 0} entries
                                </span>
                                <div className="flex items-center gap-2">
                                    <button className="p-1.5 border border-border rounded-lg bg-background disabled:opacity-50" disabled>
                                        <span className="material-symbols-outlined text-[18px]">chevron_left</span>
                                    </button>
                                    <button className="w-8 h-8 bg-blue-600 text-white rounded-lg text-sm font-bold">1</button>
                                    <button className="p-1.5 border border-border rounded-lg bg-background disabled:opacity-50" disabled>
                                        <span className="material-symbols-outlined text-[18px]">chevron_right</span>
                                    </button>
                                </div>
                            </div>
                        </section>
                    </div>
                </div>
            </div>

            {/* Sticky Footer */}
            <footer className="fixed bottom-0 right-0 lg:left-64 left-0 bg-background/95 backdrop-blur border-t border-border py-4 px-6 flex justify-between items-center z-40">
                <button onClick={() => navigate('/dashboard/catalog')} className="flex items-center gap-2 px-6 py-2.5 text-muted-foreground hover:bg-muted transition-colors rounded-xl font-semibold text-sm">
                    <span className="material-symbols-outlined text-[20px]">arrow_back</span>
                    Back to Catalog
                </button>
                <div className="flex items-center gap-4">
                    <button onClick={() => navigate(`/dashboard/catalog/edit/${id}`)} className="px-8 py-2.5 bg-primary text-primary-foreground rounded-xl hover:opacity-90 transition-opacity font-semibold shadow-sm">
                        Edit Book Information
                    </button>
                </div>
            </footer>

            <EditCopyModal 
                isOpen={!!editingCopy}
                onClose={() => setEditingCopy(null)}
                copy={editingCopy}
                onUpdateSuccess={fetchBookDetails}
            />
        </div>
    );
}
