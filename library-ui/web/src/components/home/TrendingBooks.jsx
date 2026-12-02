import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { BookOpen, RefreshCw } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { getTrendingBooks } from '@/api/homeApi';

const QUERY_OPTIONS = {
    days: 30,
    limit: 6,
};

function BookCover({ book }) {
    const [imageFailed, setImageFailed] = useState(false);

    if (!book.coverImage || imageFailed) {
        return (
            <div className="w-full h-full flex items-center justify-center bg-muted text-muted-foreground">
                <BookOpen size={36} aria-hidden="true" />
            </div>
        );
    }

    return (
        <img
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
            alt={book.title}
            src={book.coverImage}
            onError={() => setImageFailed(true)}
        />
    );
}

function LoadingBooks() {
    return (
        <div className="flex gap-6 overflow-hidden pb-6" aria-label="Loading trending books">
            {Array.from({ length: QUERY_OPTIONS.limit }, (_, index) => (
                <div key={index} className="shrink-0 w-40 md:w-48 animate-pulse">
                    <div className="aspect-[2/3] rounded-xl bg-muted mb-4" />
                    <div className="h-4 bg-muted rounded w-4/5" />
                    <div className="h-3 bg-muted rounded w-3/5 mt-2" />
                </div>
            ))}
        </div>
    );
}

export default function TrendingBooks() {
    const navigate = useNavigate();
    const {
        data: books = [],
        isLoading,
        isError,
        refetch,
    } = useQuery({
        queryKey: ['home', 'trending-books', 'v2', QUERY_OPTIONS],
        queryFn: async () => {
            const response = await getTrendingBooks(QUERY_OPTIONS);
            return response.data;
        },
        staleTime: 0,
        refetchOnMount: 'always',
        refetchOnWindowFocus: true,
    });

    return (
        <section className="space-y-6">
            <div className="flex justify-between items-end gap-4">
                <div>
                    <h2 className="text-2xl md:text-3xl font-bold font-serif text-foreground">
                        Trending Scholar Titles
                    </h2>
                    <p className="text-sm text-muted-foreground mt-1">
                        Most borrowed titles from the past 30 days.
                    </p>
                </div>
                <button
                    type="button"
                    onClick={() => navigate('/book')}
                    className="text-primary font-medium text-sm hover:underline flex items-center gap-1 transition-all shrink-0"
                >
                    View All
                    <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                        chevron_right
                    </span>
                </button>
            </div>

            {isLoading && <LoadingBooks />}

            {isError && (
                <div className="min-h-48 border border-border rounded-lg flex flex-col items-center justify-center gap-3 text-center px-6">
                    <p className="text-sm font-medium text-foreground">
                        Trending books could not be loaded.
                    </p>
                    <button
                        type="button"
                        onClick={() => refetch()}
                        className="h-9 px-4 inline-flex items-center gap-2 rounded-md border border-border text-sm font-semibold hover:bg-muted"
                    >
                        <RefreshCw size={15} aria-hidden="true" />
                        Try again
                    </button>
                </div>
            )}

            {!isLoading && !isError && books.length === 0 && (
                <div className="min-h-48 border border-border rounded-lg flex flex-col items-center justify-center gap-3 text-center px-6">
                    <BookOpen size={32} className="text-muted-foreground" aria-hidden="true" />
                    <div>
                        <p className="text-sm font-semibold text-foreground">No trending books yet</p>
                        <p className="text-sm text-muted-foreground mt-1">
                            Borrowing activity from the past 30 days will appear here.
                        </p>
                    </div>
                </div>
            )}

            {!isLoading && !isError && books.length > 0 && (
                <div className="flex gap-6 overflow-x-auto hide-scrollbar pb-6 -mx-6 px-6 md:-mx-12 md:px-12 scroll-smooth">
                    {books.map((book) => (
                        <article
                            key={book.bookId}
                            tabIndex={0}
                            role="link"
                            onClick={() => navigate(`/book/${book.bookId}`)}
                            onKeyDown={(event) => {
                                if (event.key === 'Enter' || event.key === ' ') {
                                    event.preventDefault();
                                    navigate(`/book/${book.bookId}`);
                                }
                            }}
                            className="shrink-0 w-40 md:w-48 group cursor-pointer transition-transform hover:-translate-y-2 focus-visible:-translate-y-2 duration-300 focus:outline-none"
                        >
                            <div className="aspect-[2/3] rounded-xl overflow-hidden shadow-sm border border-border mb-4 bg-muted group-focus-visible:ring-2 group-focus-visible:ring-ring group-focus-visible:ring-offset-2">
                                <BookCover book={book} />
                            </div>
                            <div className="space-y-1">
                                <h3 className="text-base font-semibold truncate text-foreground">
                                    {book.title}
                                </h3>
                                <p className="text-sm text-muted-foreground truncate">
                                    {book.author || 'Unknown author'}
                                </p>
                                <div className="pt-2 flex items-center justify-between gap-3 text-xs">
                                    <span className="font-bold text-secondary-foreground">
                                        {book.borrowCount} {book.borrowCount === 1 ? 'borrow' : 'borrows'}
                                    </span>
                                    <span className="text-muted-foreground whitespace-nowrap">
                                        {book.availableCopies} available
                                    </span>
                                </div>
                            </div>
                        </article>
                    ))}
                </div>
            )}
        </section>
    );
}
