import React from 'react';
import { useRecentlyAddedBooks } from '@/hooks/dashboard/useDashboard';
import dayjs from 'dayjs';

export default function RecentlyAddedBooks() {
    const { data, isLoading, error } = useRecentlyAddedBooks();
    
    // pagination response from /api/books usually has `.content` 
    // depending on Page<Book> in backend. We'll handle both `data` array or `data.content`
    const books = Array.isArray(data) ? data : data?.content || [];

    const isNewArrival = (dateString) => {
        if (!dateString) return false;
        const diff = dayjs().diff(dayjs(dateString), 'day');
        return diff <= 7;
    };

    return (
        <div className="bg-card border border-border rounded-xl p-6 shadow-sm h-full flex flex-col">
            <h4 className="text-[20px] font-bold text-primary mb-6">Recently Added</h4>
            <div className="flex flex-col gap-4 flex-1">
                {isLoading ? (
                    <div className="text-muted-foreground">Loading...</div>
                ) : error ? (
                    <div className="text-destructive">Error loading data</div>
                ) : books.length === 0 ? (
                    <div className="text-muted-foreground">No recent books</div>
                ) : (
                    books.map((book, index) => (
                        <div key={book.bookId || book.id || index} className="flex items-center gap-4 group cursor-pointer p-2 -mx-2 rounded-lg hover:bg-muted/30 transition-all">
                            <div className="w-12 h-16 bg-accent rounded border border-border group-hover:scale-105 transition-transform flex items-center justify-center flex-shrink-0 overflow-hidden relative">
                                <img 
                                    src={book.coverImage || '/placeholder-book.svg'} 
                                    alt={book.title} 
                                    className="w-full h-full object-cover absolute inset-0 z-10"
                                    onError={(e) => {
                                        e.currentTarget.onerror = null;
                                        e.currentTarget.src = '/placeholder-book.svg';
                                    }}
                                />
                                <span className="material-symbols-outlined text-muted-foreground">menu_book</span>
                            </div>
                            <div>
                                <p className="font-bold text-sm group-hover:text-primary transition-colors line-clamp-1" title={book.title}>{book.title}</p>
                                <p className="text-xs text-muted-foreground mb-1">
                                    {book.categoryName || book.category_name || 'Category'}
                                </p>
                                {isNewArrival(book.createdAt) && (
                                    <div className="flex items-center gap-1">
                                        <span className="material-symbols-outlined text-[14px] text-yellow-500" style={{ fontVariationSettings: "'FILL' 1" }}>star</span>
                                        <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">New Arrival</span>
                                    </div>
                                )}
                            </div>
                        </div>
                    ))
                )}
            </div>
            <button className="w-full mt-8 py-2.5 border border-border rounded-lg text-sm font-medium hover:bg-muted transition-colors">View Catalog</button>
        </div>
    );
}
