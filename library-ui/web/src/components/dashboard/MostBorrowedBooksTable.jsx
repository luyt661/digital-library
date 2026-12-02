import React from 'react';
import { useMostBorrowedBooks } from '@/hooks/dashboard/useDashboard';

export default function MostBorrowedBooksTable() {
    const { data, isLoading, error } = useMostBorrowedBooks();

    return (
        <div className="xl:col-span-2 bg-card border border-border rounded-xl overflow-hidden shadow-sm h-full flex flex-col">
            <div className="p-6 border-b border-border flex justify-between items-center">
                <h4 className="text-[20px] font-bold text-primary">Most Borrowed Books</h4>
                <button className="text-primary font-bold text-sm hover:underline">View All</button>
            </div>
            <div className="overflow-x-auto flex-1">
                <table className="w-full text-left">
                    <thead className="bg-muted/30">
                        <tr>
                            <th className="px-6 py-4 font-bold text-xs text-muted-foreground uppercase tracking-wider">Book Details</th>
                            <th className="px-6 py-4 font-bold text-xs text-muted-foreground uppercase tracking-wider">Author</th>
                            <th className="px-6 py-4 font-bold text-xs text-muted-foreground uppercase tracking-wider">Borrows</th>
                            <th className="px-6 py-4 font-bold text-xs text-muted-foreground uppercase tracking-wider">Status</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                        {isLoading ? (
                            <tr>
                                <td colSpan="4" className="px-6 py-8 text-center text-muted-foreground">Loading...</td>
                            </tr>
                        ) : error ? (
                            <tr>
                                <td colSpan="4" className="px-6 py-8 text-center text-destructive">Error loading data</td>
                            </tr>
                        ) : !data || data.length === 0 ? (
                            <tr>
                                <td colSpan="4" className="px-6 py-8 text-center text-muted-foreground">No data available</td>
                            </tr>
                        ) : (
                            data.map((item, index) => {
                                const isAvailable = item.availableCopies > 0;
                                return (
                                    <tr key={index} className="hover:bg-muted/20 transition-colors">
                                        <td className="px-6 py-4 flex items-center gap-4">
                                            <div className="w-10 h-14 bg-accent rounded border border-border flex items-center justify-center shadow-sm flex-shrink-0 overflow-hidden relative">
                                                <img 
                                                    src={item.coverImage || '/placeholder-book.svg'} 
                                                    alt={item.title} 
                                                    className="w-full h-full object-cover absolute inset-0"
                                                    onError={(e) => {
                                                        e.currentTarget.onerror = null;
                                                        e.currentTarget.src = '/placeholder-book.svg';
                                                    }}
                                                />
                                                <span className="material-symbols-outlined text-muted-foreground">book</span>
                                            </div>
                                            <div>
                                                <p className="font-bold text-sm text-primary line-clamp-1">{item.title}</p>
                                                <p className="text-xs text-muted-foreground mt-0.5">ISBN: {item.isbn || 'N/A'}</p>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 text-sm font-medium whitespace-nowrap">{item.authorName || 'Unknown'}</td>
                                        <td className="px-6 py-4 text-sm font-bold">{item.borrowCount}</td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            {isAvailable ? (
                                                <span className="bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 text-[10px] font-bold px-2.5 py-1 rounded-full uppercase tracking-wide">Available</span>
                                            ) : (
                                                <span className="bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400 text-[10px] font-bold px-2.5 py-1 rounded-full uppercase tracking-wide">Checked Out</span>
                                            )}
                                        </td>
                                    </tr>
                                );
                            })
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
