import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { searchBooks } from '@/api/bookSearchService';

export default function LatestArrivals() {
    const navigate = useNavigate();
    
    const { data: pageData, isLoading } = useQuery({
        queryKey: ['latest-arrivals'],
        queryFn: () => searchBooks({ sort: 'Newest', size: 3 })
    });
    
    const latestBooks = pageData?.content || [];
    
    return (
        <section className="space-y-6">
            <div className="flex justify-between items-end">
                <h2 className="text-2xl md:text-3xl font-bold font-serif text-foreground">Latest Arrivals</h2>
            </div>
            <div className="flex gap-6 overflow-x-auto hide-scrollbar pb-6 -mx-6 px-6 md:mx-0 md:px-0">
                {isLoading ? (
                    Array.from({ length: 3 }).map((_, idx) => (
                        <div key={idx} className="shrink-0 w-36 md:w-44 space-y-3 animate-pulse">
                            <div className="aspect-[2/3] rounded-xl bg-muted" />
                            <div className="h-4 bg-muted rounded w-3/4" />
                            <div className="h-3 bg-muted rounded w-1/2" />
                        </div>
                    ))
                ) : (
                    latestBooks.map((book, idx) => (
                        <div key={book.bookId || idx} className="shrink-0 w-36 md:w-44 space-y-3 relative group cursor-pointer" onClick={() => navigate(`/book/${book.bookId}`)}>
                            <div className="absolute top-2 left-2 z-10 bg-secondary text-secondary-foreground text-[10px] font-bold px-2 py-0.5 rounded-full uppercase shadow-sm">
                                New
                            </div>
                            <div className="aspect-[2/3] rounded-xl overflow-hidden border border-border shadow-sm bg-muted group-hover:shadow-md transition-shadow">
                                <img 
                                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" 
                                    alt={book.title} 
                                    src={book.coverImage || '/placeholder-book.svg'} 
                                    onError={(e) => { 
                                        e.currentTarget.onerror = null; 
                                        e.currentTarget.src = '/placeholder-book.svg'; 
                                    }}
                                />
                            </div>
                            <div>
                                <h4 className="text-sm font-semibold truncate text-foreground group-hover:text-primary transition-colors">{book.title}</h4>
                                <p className="text-xs text-muted-foreground truncate">{book.author?.fullName || book.authorName || book.author || 'Unknown Author'}</p>
                            </div>
                        </div>
                    ))
                )}
            </div>
        </section>
    );
}
