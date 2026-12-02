import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useOutletContext, useNavigate } from 'react-router-dom';
import apiClient from '@/api/apiClient';
import toast from 'react-hot-toast';
import ExportModal from '../../components/admin/modals/ExportModal';

// ------------------- API Hooks -------------------

const useCatalogStats = () => {
  return useQuery({
    queryKey: ['admin', 'catalog-stats'],
    queryFn: async () => {
      const { data } = await apiClient.get('/api/books/admin/stats');
      return data;
    },
  });
};

const useCatalogList = (page, size, search, type, categoryId, status) => {
  return useQuery({
    queryKey: ['admin', 'catalog', page, size, search, type, categoryId, status],
    queryFn: async () => {
      const params = { page, size };
      if (search) params.search = search;
      if (type && type !== "Book Type (All)") params.type = type.toUpperCase();
      if (categoryId && categoryId !== "Category (All)") params.categoryId = categoryId;
      if (status && status !== "Availability") params.status = status.toUpperCase();
      
      const { data } = await apiClient.get('/api/books/admin', { params });
      return data;
    },
  });
};

const useCategories = () => {
  return useQuery({
    queryKey: ['categories'],
    queryFn: async () => {
      // Fallback or empty if not implemented yet
      try {
        const { data } = await apiClient.get('/api/categories');
        return data;
      } catch (e) {
        return [];
      }
    },
  });
};

const useUpdateBookStatus = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, status }) => {
      const { data } = await apiClient.patch(`/api/books/${id}/status`, { status });
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['admin', 'catalog']);
      queryClient.invalidateQueries(['admin', 'catalog-stats']);
      toast.success('Book deactivated successfully');
    },
    onError: () => {
      toast.error('Failed to deactivate book');
    }
  });
};

// ------------------- Component -------------------

export default function AdminCatalog() {
    const [selectedRow, setSelectedRow] = useState(null);
    const { openAddBookModal } = useOutletContext();
    const navigate = useNavigate();
    
    // Pagination & Filters
    const [page, setPage] = useState(0);
    const [size, setSize] = useState(10);
    const [searchTerm, setSearchTerm] = useState("");
    const [typeFilter, setTypeFilter] = useState("Book Type (All)");
    const [categoryFilter, setCategoryFilter] = useState("Category (All)");
    const [statusFilter, setStatusFilter] = useState("Availability");

    const [deleteModal, setDeleteModal] = useState({ isOpen: false, book: null });
    const [exportModal, setExportModal] = useState(false);

    const { data: stats } = useCatalogStats();
    const { data: categories } = useCategories();
    const { data: pageData, isLoading } = useCatalogList(page, size, searchTerm, typeFilter, categoryFilter, statusFilter);
    const updateStatusMut = useUpdateBookStatus();

    const handleRowClick = (index, e) => {
        if (e.target.closest('button')) return;
        setSelectedRow(index);
    };

    const confirmDelete = () => {
        if (!deleteModal.book) return;
        updateStatusMut.mutate(
            { id: deleteModal.book.bookId, status: "INACTIVE" },
            {
                onSuccess: () => {
                    setDeleteModal({ isOpen: false, book: null });
                }
            }
        );
    };

    const books = pageData?.content || [];
    const totalElements = pageData?.totalElements || 0;
    const totalPages = pageData?.totalPages || 1;

    return (
        <div className="space-y-6">
            {/* Page Header */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4">
                <div>
                    <h2 className="text-3xl font-bold text-primary tracking-tight">Catalog Management</h2>
                    <p className="text-muted-foreground mt-1 text-sm">Manage enterprise book inventory, track physical copies, and monitor availability.</p>
                </div>
                <div className="flex gap-3">
                    <button 
                        className="bg-primary text-primary-foreground px-6 py-3 rounded-lg text-sm font-bold flex items-center gap-2 hover:opacity-90 transition-opacity active:scale-95 whitespace-nowrap"
                        onClick={openAddBookModal}
                    >
                        <span className="material-symbols-outlined">add</span>
                        Add Book
                    </button>
                </div>
            </div>

            {/* Statistics Overview Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
                <div className="bg-card p-6 rounded-xl border border-border flex flex-col gap-2">
                    <span className="material-symbols-outlined text-primary text-3xl">library_books</span>
                    <p className="text-sm font-bold text-muted-foreground">Total Books</p>
                    <p className="text-2xl font-bold text-primary">{stats?.totalBooks || 0}</p>
                </div>
                <div className="bg-card p-6 rounded-xl border border-border flex flex-col gap-2">
                    <span className="material-symbols-outlined text-blue-600 text-3xl">book</span>
                    <p className="text-sm font-bold text-muted-foreground">Physical Books</p>
                    <p className="text-2xl font-bold text-primary">{stats?.physicalBooks || 0}</p>
                </div>
                <div className="bg-card p-6 rounded-xl border border-border flex flex-col gap-2">
                    <span className="material-symbols-outlined text-purple-600 text-3xl">tablet_android</span>
                    <p className="text-sm font-bold text-muted-foreground">Digital Books</p>
                    <p className="text-2xl font-bold text-primary">{stats?.digitalBooks || 0}</p>
                </div>
                <div className="bg-card p-6 rounded-xl border border-border flex flex-col gap-2">
                    <span className="material-symbols-outlined text-green-600 text-3xl">check_circle</span>
                    <p className="text-sm font-bold text-muted-foreground">Available Copies</p>
                    <p className="text-2xl font-bold text-primary">{stats?.availableCopies || 0}</p>
                </div>
            </div>

            {/* Utility Toolbar */}
            <div className="bg-card p-4 rounded-xl border border-border flex flex-wrap items-center gap-4">
                <div className="flex-1 min-w-[300px] relative focus-within:ring-2 focus-within:ring-primary/20 rounded-lg">
                    <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">search</span>
                    <input 
                        className="w-full bg-background border border-border rounded-lg py-2.5 pl-10 pr-4 text-sm focus:outline-none focus:border-primary transition-colors" 
                        placeholder="Search by title, author, ISBN..." 
                        type="text"
                        value={searchTerm}
                        onChange={(e) => { setSearchTerm(e.target.value); setPage(0); }}
                    />
                </div>
                <div className="flex flex-wrap items-center gap-3">
                    <select 
                        className="bg-background border border-border rounded-lg py-2.5 px-4 text-sm font-medium focus:outline-none focus:ring-1 focus:ring-primary"
                        value={typeFilter}
                        onChange={(e) => { setTypeFilter(e.target.value); setPage(0); }}
                    >
                        <option>Book Type (All)</option>
                        <option value="PHYSICAL">Physical</option>
                        <option value="DIGITAL">Digital</option>
                    </select>
                    <select 
                        className="bg-background border border-border rounded-lg py-2.5 px-4 text-sm font-medium focus:outline-none focus:ring-1 focus:ring-primary"
                        value={categoryFilter}
                        onChange={(e) => { setCategoryFilter(e.target.value); setPage(0); }}
                    >
                        <option value="Category (All)">Category (All)</option>
                        {categories?.map(c => (
                            <option key={c.categoryId} value={c.categoryId}>{c.name}</option>
                        ))}
                    </select>
                    <select 
                        className="bg-background border border-border rounded-lg py-2.5 px-4 text-sm font-medium focus:outline-none focus:ring-1 focus:ring-primary"
                        value={statusFilter}
                        onChange={(e) => { setStatusFilter(e.target.value); setPage(0); }}
                    >
                        <option>Availability</option>
                        <option value="ACTIVE">Active</option>
                        <option value="INACTIVE">Inactive</option>
                        <option value="REMOVED">Removed</option>
                        <option value="LOST">Lost</option>
                    </select>
                </div>
                <div className="flex items-center gap-2 pl-4 border-l border-border">
                    <button 
                        onClick={() => setExportModal(true)}
                        className="p-2 hover:bg-muted rounded-lg text-primary transition-colors" 
                        title="Export"
                    >
                        <span className="material-symbols-outlined">download</span>
                    </button>
                </div>
            </div>

            {/* Catalog Table */}
            <div className="bg-card rounded-xl border border-border overflow-hidden overflow-x-auto">
                <table className="w-full text-left border-collapse min-w-[800px]">
                    <thead>
                        <tr className="bg-muted/50 border-b border-border">
                            <th className="px-6 py-4 text-sm font-bold text-muted-foreground">Book Details</th>
                            <th className="px-6 py-4 text-sm font-bold text-muted-foreground">Author & Category</th>
                            <th className="px-6 py-4 text-sm font-bold text-muted-foreground">Type</th>
                            <th className="px-6 py-4 text-sm font-bold text-muted-foreground">Inventory/Stats</th>
                            <th className="px-6 py-4 text-sm font-bold text-muted-foreground">Status</th>
                            <th className="px-6 py-4 text-sm font-bold text-muted-foreground text-right">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                        {isLoading ? (
                            <tr>
                                <td colSpan="6" className="px-6 py-8 text-center text-muted-foreground">Loading catalog...</td>
                            </tr>
                        ) : books.length === 0 ? (
                            <tr>
                                <td colSpan="6" className="px-6 py-8 text-center text-muted-foreground">No books found.</td>
                            </tr>
                        ) : books.map((book, idx) => (
                            <tr 
                                key={book.bookId}
                                onClick={(e) => handleRowClick(idx, e)}
                                className={`transition-colors cursor-pointer group ${selectedRow === idx ? 'bg-primary/5' : 'hover:bg-muted/30'}`}
                            >
                                <td className="px-6 py-5">
                                    <div className="flex items-center gap-4">
                                        <div className="w-12 h-16 rounded overflow-hidden flex-shrink-0 bg-muted">
                                            {book.coverImage ? (
                                                <img className="w-full h-full object-cover" src={book.coverImage} alt={book.title} />
                                            ) : (
                                                <div className="w-full h-full flex items-center justify-center bg-muted-foreground/20">
                                                    <span className="material-symbols-outlined text-muted-foreground">book</span>
                                                </div>
                                            )}
                                        </div>
                                        <div>
                                            <p className="text-sm font-bold text-foreground group-hover:text-primary transition-colors">{book.title}</p>
                                            <p className="text-xs text-muted-foreground mt-0.5">ISBN: {book.isbn}</p>
                                        </div>
                                    </div>
                                </td>
                                <td className="px-6 py-5">
                                    <p className="text-sm font-medium text-foreground">{book.authorName || 'Unknown Author'}</p>
                                    <span className="inline-block mt-1 px-2 py-0.5 rounded-full bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-300 text-[10px] uppercase font-bold tracking-wider">{book.categoryName || 'Uncategorized'}</span>
                                </td>
                                <td className="px-6 py-5">
                                    <div className="flex items-center gap-1.5 text-muted-foreground">
                                        <span className="material-symbols-outlined text-[18px]">
                                            {book.bookType === 'DIGITAL' ? 'tablet_android' : 'menu_book'}
                                        </span>
                                        <span className="text-sm">{book.bookType === 'DIGITAL' ? 'Digital' : 'Physical'}</span>
                                    </div>
                                </td>
                                <td className="px-6 py-5">
                                    {book.bookType === 'DIGITAL' ? (
                                        <>
                                            <p className="text-sm font-medium">{book.digitalFormats || 'PDF'}</p>
                                            <p className="text-xs text-muted-foreground mt-0.5">{book.activeReaders || 0} Active Readers</p>
                                        </>
                                    ) : (
                                        <>
                                            <p className="text-sm font-medium">{book.availableCopies} / {book.totalCopies} Available</p>
                                            <div className="w-24 h-1.5 bg-muted rounded-full mt-1.5 overflow-hidden">
                                                <div 
                                                    className={`h-full rounded-full ${book.availableCopies > 0 ? 'bg-blue-500' : 'bg-destructive'}`} 
                                                    style={{ width: book.totalCopies ? `${(book.availableCopies / book.totalCopies) * 100}%` : '0%' }}
                                                ></div>
                                            </div>
                                        </>
                                    )}
                                </td>
                                <td className="px-6 py-5">
                                    <span className={`px-3 py-1 rounded-full text-xs font-bold ${book.status === 'ACTIVE' ? 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-800 dark:text-emerald-300' : 'bg-destructive/10 text-destructive'}`}>
                                        {book.status}
                                    </span>
                                </td>
                                <td className="px-6 py-5 text-right space-x-1">
                                    <button 
                                        className="p-2 hover:bg-muted rounded-lg text-primary transition-colors" 
                                        title="View Details"
                                        onClick={() => navigate(`/dashboard/catalog/book/${book.bookId}`)}
                                    >
                                        <span className="material-symbols-outlined text-[20px]">visibility</span>
                                    </button>
                                    <button 
                                        className="p-2 hover:bg-muted rounded-lg text-blue-600 transition-colors" 
                                        title="Edit Book"
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            navigate(`/dashboard/catalog/edit/${book.bookId}`);
                                        }}
                                    >
                                        <span className="material-symbols-outlined text-[20px]">edit</span>
                                    </button>
                                    <button 
                                        className="p-2 hover:bg-destructive/10 rounded-lg text-destructive" 
                                        title="Deactivate"
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            setDeleteModal({ isOpen: true, book });
                                        }}
                                    >
                                        <span className="material-symbols-outlined text-[20px]">delete</span>
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>

                {/* Pagination */}
                <div className="px-6 py-4 border-t border-border flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <p className="text-sm font-medium text-muted-foreground">
                            Showing {totalElements > 0 ? page * size + 1 : 0} to {Math.min((page + 1) * size, totalElements)} of {totalElements} entries
                        </p>
                        <select 
                            value={size} 
                            onChange={(e) => { setSize(Number(e.target.value)); setPage(0); }}
                            className="bg-background border border-border rounded text-sm px-2 py-1 outline-none cursor-pointer"
                        >
                            {[5, 10, 15, 20, 25].map(s => (
                                <option key={s} value={s}>{s} per page</option>
                            ))}
                        </select>
                    </div>
                    <div className="flex gap-2">
                        <button 
                            onClick={() => setPage(p => Math.max(0, p - 1))}
                            disabled={page === 0}
                            className="p-2 border border-border rounded-lg hover:bg-muted transition-colors disabled:opacity-50"
                        >
                            <span className="material-symbols-outlined">chevron_left</span>
                        </button>
                        
                        <div className="flex items-center px-4">
                            <span className="text-sm font-bold text-muted-foreground">Page {page + 1} of {totalPages}</span>
                        </div>

                        <button 
                            onClick={() => setPage(p => Math.min(totalPages - 1, p + 1))}
                            disabled={page >= totalPages - 1}
                            className="p-2 border border-border rounded-lg hover:bg-muted transition-colors disabled:opacity-50 text-muted-foreground"
                        >
                            <span className="material-symbols-outlined">chevron_right</span>
                        </button>
                    </div>
                </div>
            </div>

            {/* Deactivate Modal */}
            {deleteModal.isOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 animate-in fade-in">
                    <div className="bg-card w-full max-w-md rounded-xl shadow-lg border border-border overflow-hidden">
                        <div className="p-6">
                            <div className="w-12 h-12 bg-red-100 text-red-600 rounded-full flex items-center justify-center mb-4">
                                <span className="material-symbols-outlined text-2xl" style={{ fontVariationSettings: "'FILL' 1" }}>warning</span>
                            </div>
                            <h3 className="text-xl font-bold text-primary mb-2">Deactivate Book</h3>
                            <p className="text-sm text-muted-foreground mb-4">
                                Are you sure you want to deactivate <strong>{deleteModal.book?.title}</strong>? It will no longer be visible to members.
                            </p>
                        </div>
                        <div className="bg-muted/30 px-6 py-4 flex justify-end gap-3 border-t border-border">
                            <button 
                                onClick={() => setDeleteModal({isOpen: false, book: null})} 
                                className="px-4 py-2 rounded-lg font-bold text-muted-foreground hover:bg-muted transition-colors"
                            >
                                Cancel
                            </button>
                            <button 
                                onClick={confirmDelete} 
                                disabled={updateStatusMut.isPending} 
                                className="px-4 py-2 rounded-lg font-bold bg-destructive text-destructive-foreground hover:bg-destructive/90 transition-colors"
                            >
                                {updateStatusMut.isPending ? 'Deactivating...' : 'Deactivate'}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            <ExportModal 
                isOpen={exportModal} 
                onClose={() => setExportModal(false)} 
                searchCriteria={{
                    search: searchTerm,
                    type: typeFilter,
                    categoryId: categoryFilter,
                    status: statusFilter
                }}
                categories={categories}
            />
        </div>
    );
}
