import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getWishlist, removeFromWishlistApi } from '@/api/myLibraryApi';
import apiClient from '@/api/apiClient';
import toast from 'react-hot-toast';

export default function Favorite() {
    const [favorites, setFavorites] = useState([]);
    const [loading, setLoading] = useState(true);

    const loadFavorites = async () => {
        try {
            setLoading(true);
            const bookIds = await getWishlist();
            if (bookIds && Array.isArray(bookIds) && bookIds.length > 0) {
                const { data } = await apiClient.get('/api/books/batch', {
                    params: { ids: bookIds.join(',') }
                });
                setFavorites(Array.isArray(data) ? data : []);
            } else {
                setFavorites([]);
            }
        } catch (err) {
            console.error("Failed to load wishlist:", err);
            setFavorites([]);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadFavorites();
    }, []);

    const removeFavorite = async (bookId) => {
        try {
            await removeFromWishlistApi(bookId);
            setFavorites(prev => prev.filter(b => b.bookId !== bookId));
            toast.success("Removed from favorites");
        } catch (err) {
            toast.error("Failed to remove favorite");
        }
    };

    return (
        <main className="flex-grow w-full max-w-7xl mx-auto px-6 lg:px-16 py-12 bg-background text-foreground">
            {/* Page Header */}
            <div className="mb-12">
                <div className="flex items-center gap-4 mb-2">
                    <h1 className="text-3xl md:text-4xl font-bold text-primary font-serif">My Favorites</h1>
                    <span className="bg-primary/10 text-primary px-3 py-1 rounded-full text-sm font-semibold">
                        {favorites.length} {favorites.length === 1 ? 'Book' : 'Books'}
                    </span>
                </div>
                <p className="text-lg text-muted-foreground">Quickly access books you've saved for later.</p>
            </div>

            {loading ? (
                <div className="flex justify-center items-center py-20">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
                </div>
            ) : favorites.length > 0 ? (
                /* Book Grid */
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                    {favorites.map((book) => (
                        <article key={book.bookId} className="bg-card border border-border rounded-xl overflow-hidden flex flex-col h-full hover:-translate-y-1 hover:shadow-lg transition-all duration-300 group">
                            <Link to={`/book/${book.bookId}`} className="relative aspect-[3/4] w-full overflow-hidden bg-muted block">
                                <img 
                                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                                    src={book.coverImage || "/placeholder-book.svg"}
                                    alt={book.title}
                                    onError={(e) => { 
                                        e.currentTarget.onerror = null; 
                                        e.currentTarget.src = "/placeholder-book.svg"; 
                                    }}
                                />
                                <div className="absolute top-3 left-3">
                                    <span className="px-2 py-1 rounded text-xs font-bold shadow-sm bg-primary/90 text-primary-foreground">
                                        {book.bookType || 'Book'}
                                    </span>
                                </div>
                            </Link>
                            
                            <div className="p-5 flex flex-col flex-grow">
                                <div className="flex justify-between items-start mb-1">
                                    <span className="text-xs font-semibold text-primary uppercase tracking-wider">{book.categoryName || 'General'}</span>
                                </div>
                                <Link to={`/book/${book.bookId}`}>
                                    <h3 className="text-lg font-bold text-foreground leading-tight mb-1 truncate hover:text-primary transition-colors" title={book.title}>
                                        {book.title}
                                    </h3>
                                </Link>
                                <p className="text-sm font-medium text-muted-foreground mb-3">{book.authorName || 'Unknown Author'} • {book.publicationYear || ''}</p>
                                <p className="text-sm text-muted-foreground line-clamp-2 mb-6 flex-grow">{book.description || 'No description available.'}</p>
                                
                                <div className="flex gap-2 pt-2 border-t border-border">
                                    <Link 
                                        to={`/book/${book.bookId}`}
                                        className="flex-1 bg-primary text-primary-foreground text-center py-2 rounded-lg text-sm font-semibold hover:opacity-90 transition-opacity"
                                    >
                                        View Details
                                    </Link>
                                    <button 
                                        onClick={() => removeFavorite(book.bookId)}
                                        className="p-2 border border-border rounded-lg text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors"
                                        title="Remove from favorites"
                                    >
                                        <span className="material-symbols-outlined text-[20px]">delete</span>
                                    </button>
                                </div>
                            </div>
                        </article>
                    ))}
                </div>
            ) : (
                /* Empty State */
                <div className="text-center py-20 bg-card border border-border rounded-2xl p-8 max-w-lg mx-auto">
                    <span className="material-symbols-outlined text-6xl text-muted-foreground mb-4">favorite_border</span>
                    <h2 className="text-2xl font-bold font-serif text-foreground mb-2">No favorites yet</h2>
                    <p className="text-muted-foreground mb-6">Explore the library catalog and save books you'd love to read.</p>
                    <Link to="/book" className="inline-flex items-center gap-2 bg-primary text-primary-foreground px-6 py-3 rounded-xl font-bold hover:opacity-90 transition-opacity">
                        <span className="material-symbols-outlined text-sm">search</span>
                        Browse Books
                    </Link>
                </div>
            )}
        </main>
    );
}
