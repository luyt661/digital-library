import React, { useRef, useState, useEffect } from 'react';
import { Link, useNavigate, useLocation, useParams } from 'react-router-dom';
import apiClient from '../api/apiClient';
import { useBorrowCart } from '@/context/BorrowCartContext';
import { getLoansByMemberId, createReservation, getWishlistStatus, addToWishlistApi, removeFromWishlistApi, getBookReviews, saveBookReview } from '@/api/myLibraryApi';
import { resolveAvatarUrl } from '@/api/memberProfileApi';
import { useQuery } from '@tanstack/react-query';
import toast from 'react-hot-toast';

export default function BookDetail() {
    const { id } = useParams();
    const navigate = useNavigate();
    const location = useLocation();
    const carouselRef = useRef(null);
    const [isDown, setIsDown] = useState(false);
    const [startX, setStartX] = useState(0);
    const [scrollLeft, setScrollLeft] = useState(0);
    const [isWishlisted, setIsWishlisted] = useState(false);
    const { cart, addToCart } = useBorrowCart();
    
    const [book, setBook] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    // Reviews & Ratings State
    const [reviewsData, setReviewsData] = useState({
        averageRating: 0,
        totalReviews: 0,
        ratingDistribution: {},
        reviews: [],
    });
    const [reviewRating, setReviewRating] = useState(5);
    const [hoverRating, setHoverRating] = useState(0);
    const [reviewComment, setReviewComment] = useState('');
    const [submittingReview, setSubmittingReview] = useState(false);

    // In-App Digital Reader Modal State
    const [readerOpen, setReaderOpen] = useState(false);
    const [readerTheme, setReaderTheme] = useState('light'); // 'light' | 'sepia' | 'dark'
    const [readerFontSize, setReaderFontSize] = useState(17);
    const [readerPage, setReaderPage] = useState(1);
    const [readerViewMode, setReaderViewMode] = useState('interactive'); // 'interactive' | 'pdf'

    const isAuthenticated = !!localStorage.getItem('token');
    
    // Decode token to get memberId
    const token = localStorage.getItem('token');
    let memberId = null;
    if (token) {
        try {
            const payload = JSON.parse(atob(token.split('.')[1]));
            memberId = payload.memberId;
        } catch (e) {
            console.error('Invalid token', e);
        }
    }

    const { data: allLoansData } = useQuery({
        queryKey: ['allLoans', memberId],
        queryFn: () => getLoansByMemberId(memberId),
        enabled: !!memberId,
        retry: false,
    });

    const isAlreadyRequestedOrBorrowed = React.useMemo(() => {
        if (!allLoansData || !Array.isArray(allLoansData) || !book) return false;
        
        // Exclude cancelled/rejected/returned/lost loans
        const activeStatuses = ['PENDING', 'APPROVED', 'ACTIVE', 'ON_LOAN', 'OVERDUE'];
        
        return allLoansData.some(loan => {
            const status = (loan.status || '').toUpperCase();
            if (!activeStatuses.includes(status)) return false;
            
            return loan.items?.some(item => item.bookId === book.bookId);
        });
    }, [allLoansData, book]);

    useEffect(() => {
        window.scrollTo(0, 0);
        const fetchBook = async () => {
            try {
                setLoading(true);
                const { data } = await apiClient.get(`/api/books/${id}/details`);
                setBook(data);
                setError(null);
            } catch (err) {
                console.error("Error fetching book details:", err);
                setError("Book not found or failed to load.");
            } finally {
                setLoading(false);
            }
        };
        if (id) {
            fetchBook();
        }
    }, [id, location.pathname]);

    const fetchReviews = async (bookId) => {
        try {
            const res = await getBookReviews(bookId, 0, 20);
            if (res) {
                setReviewsData({
                    averageRating: res.averageRating || 0,
                    totalReviews: res.totalReviews || 0,
                    ratingDistribution: res.ratingDistribution || {},
                    reviews: res.reviews || [],
                });
            }
        } catch (err) {
            console.error("Failed to load reviews:", err);
        }
    };

    useEffect(() => {
        if (book?.bookId) {
            fetchReviews(book.bookId);
        }
        if (book?.bookId && isAuthenticated) {
            getWishlistStatus(book.bookId).then(res => {
                if (res?.wishlisted) setIsWishlisted(true);
            }).catch(() => {});
        }
    }, [book?.bookId, isAuthenticated]);

    const handleSubmitReview = async (e) => {
        e.preventDefault();
        if (!book?.bookId) return;
        if (!isAuthenticated) {
            toast.error("Vui lòng đăng nhập để gửi đánh giá");
            navigate('/login');
            return;
        }
        try {
            setSubmittingReview(true);
            await saveBookReview(book.bookId, {
                rating: reviewRating,
                comment: reviewComment.trim(),
            });
            toast.success("Đã lưu đánh giá của bạn!");
            setReviewComment('');
            await fetchReviews(book.bookId);
        } catch (err) {
            toast.error(err.response?.data?.message || "Không thể gửi đánh giá");
        } finally {
            setSubmittingReview(false);
        }
    };

    const handleToggleWishlist = async () => {
        if (!book?.bookId) return;
        if (!isAuthenticated) {
            toast.error("Please login to save favorites");
            navigate('/login');
            return;
        }
        try {
            if (isWishlisted) {
                await removeFromWishlistApi(book.bookId);
                setIsWishlisted(false);
                toast.success("Removed from wishlist");
            } else {
                await addToWishlistApi(book.bookId);
                setIsWishlisted(true);
                toast.success("Added to wishlist!");
            }
        } catch (err) {
            toast.error("Failed to update wishlist");
        }
    };

    const handleReserve = async () => {
        if (!book?.bookId) return;
        if (!isAuthenticated) {
            toast.error("Please login to reserve books");
            navigate('/login');
            return;
        }
        try {
            await createReservation(book.bookId);
            toast.success("Reserved successfully! You'll be notified when ready for pickup.");
        } catch (err) {
            toast.error(err.response?.data?.message || "Failed to reserve book");
        }
    };

    const handleReadOnline = () => {
        setReaderPage(1);
        setReaderOpen(true);
    };

    const handleMouseDown = (e) => {
        setIsDown(true);
        setStartX(e.pageX - carouselRef.current.offsetLeft);
        setScrollLeft(carouselRef.current.scrollLeft);
    };

    const handleMouseLeave = () => {
        setIsDown(false);
    };

    const handleMouseUp = () => {
        setIsDown(false);
    };

    const handleMouseMove = (e) => {
        if (!isDown) return;
        e.preventDefault();
        const x = e.pageX - carouselRef.current.offsetLeft;
        const walk = (x - startX) * 2;
        carouselRef.current.scrollLeft = scrollLeft - walk;
    };

    const scrollCarousel = (direction) => {
        if (carouselRef.current) {
            const scrollAmount = 300;
            carouselRef.current.scrollBy({
                left: direction === 'left' ? -scrollAmount : scrollAmount,
                behavior: 'smooth'
            });
        }
    };

    if (loading) {
        return (
            <div className="flex justify-center items-center h-96">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
            </div>
        );
    }

    if (error || !book) {
        return (
            <div className="flex flex-col justify-center items-center h-96 space-y-4">
                <span className="material-symbols-outlined text-6xl text-muted-foreground">error</span>
                <p className="text-xl font-bold text-foreground">{error || "Book not found"}</p>
                <button onClick={() => navigate(-1)} className="text-primary hover:underline font-bold">Go Back</button>
            </div>
        );
    }

    const isPhysical = book.bookType === 'PHYSICAL';
    const isDigital = book.bookType === 'DIGITAL';
    const isInCart = book ? cart.some(item => item.bookId === book.bookId) : false;

    const handleBorrowRequest = () => {
        if (!book) return;
        if (isInCart) {
            navigate('/borrow-request');
            return;
        }
        if (cart.length >= 5) {
            toast.error('You can only borrow up to 5 books at a time.');
            return;
        }
        addToCart(book);
        toast.success('Added to borrow request!');
    };

    return (
        <main className="max-w-7xl mx-auto px-6 lg:px-16 py-12 animate-in fade-in slide-in-from-bottom-4 duration-700">
            {/* Back button */}
            <div className="mb-6">
                <button 
                    onClick={() => navigate(-1)} 
                    className="flex items-center text-primary text-sm font-bold hover:underline"
                >
                    <span className="material-symbols-outlined mr-1">arrow_back</span>
                    Back
                </button>
            </div>

            {/* Main Content Grid */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-12">
                {/* Left Column (30%) */}
                <aside className="md:col-span-4 lg:col-span-3">
                    <div className="sticky top-24 space-y-8">
                        {/* Book Cover Card */}
                        <div className="bg-card rounded-xl overflow-hidden border border-border shadow-sm group">
                            <img 
                                className="w-full aspect-[2/3] object-cover group-hover:scale-105 transition-transform duration-500" 
                                alt={book.title} 
                                src={book.coverImage || "/placeholder-book.svg"}
                                onError={(e) => { 
                                    e.currentTarget.onerror = null; 
                                    e.currentTarget.src = "/placeholder-book.svg"; 
                                }}
                            />
                        </div>
                        {/* Sticky Action Card */}
                        <div className="bg-muted/30 rounded-xl p-6 border border-border space-y-4">
                            {isPhysical && (
                                <>
                                    <button 
                                        onClick={handleBorrowRequest}
                                        disabled={isAlreadyRequestedOrBorrowed}
                                        className={`w-full py-4 rounded-xl font-bold transition-all active:scale-95 flex items-center justify-center gap-2 shadow-sm text-sm ${
                                            isAlreadyRequestedOrBorrowed 
                                            ? 'bg-muted text-muted-foreground cursor-not-allowed opacity-70' 
                                            : 'bg-primary text-primary-foreground hover:opacity-90'
                                        }`}
                                    >
                                        <span className="material-symbols-outlined">
                                            {isAlreadyRequestedOrBorrowed ? 'check_circle' : (isInCart ? 'shopping_bag' : 'add_shopping_cart')}
                                        </span>
                                        {isAlreadyRequestedOrBorrowed ? 'Already Requested/Borrowed' : (isInCart ? 'Borrow Book' : 'Borrow Book')}
                                    </button>
                                    {!isAlreadyRequestedOrBorrowed && (
                                        <button 
                                            onClick={handleReserve}
                                            className="w-full border-2 border-primary text-primary py-4 rounded-xl font-bold hover:bg-muted transition-all active:scale-95 flex items-center justify-center gap-2 text-sm"
                                        >
                                            <span className="material-symbols-outlined">bookmark</span>
                                            Reserve Physical Book
                                        </button>
                                    )}
                                </>
                            )}
                            {isDigital && book.digitalInfo && (
                                <>
                                    {book.digitalInfo.downloadAllowed && (
                                        <button 
                                            onClick={handleReadOnline}
                                            className="w-full bg-primary text-primary-foreground py-4 rounded-xl font-bold hover:opacity-90 transition-all active:scale-95 flex items-center justify-center gap-2 shadow-sm text-sm"
                                        >
                                            <span className="material-symbols-outlined">download</span>
                                            Download E-Book
                                        </button>
                                    )}
                                    <button 
                                        onClick={handleReadOnline}
                                        className="w-full border-2 border-primary text-primary py-4 rounded-xl font-bold hover:bg-muted transition-all active:scale-95 flex items-center justify-center gap-2 text-sm cursor-pointer"
                                    >
                                        <span className="material-symbols-outlined">menu_book</span>
                                        Read Online
                                    </button>
                                </>
                            )}
                            {isPhysical && (
                                <button 
                                    onClick={handleReadOnline}
                                    className="w-full bg-card border border-border text-foreground py-3 rounded-xl font-medium hover:bg-muted transition-all flex items-center justify-center gap-2 text-sm cursor-pointer"
                                >
                                    <span className="material-symbols-outlined text-primary">auto_stories</span>
                                    Read Preview (Đọc thử)
                                </button>
                            )}
                            <button 
                                onClick={handleToggleWishlist}
                                className="w-full bg-card border border-border text-foreground py-3 rounded-xl font-medium hover:bg-muted transition-all flex items-center justify-center gap-2 text-sm cursor-pointer"
                            >
                                <span className={`material-symbols-outlined ${isWishlisted ? 'text-destructive' : 'text-muted-foreground'}`} style={{ fontVariationSettings: isWishlisted ? "'FILL' 1" : "'FILL' 0" }}>
                                    favorite
                                </span>
                                {isWishlisted ? 'Wishlisted' : 'Add to Wishlist'}
                            </button>
                            {isPhysical && (
                                <p className="text-center text-xs font-medium text-muted-foreground">Available for 14-day checkout</p>
                            )}
                            {isDigital && book.digitalInfo?.accessDurationDays && (
                                <p className="text-center text-xs font-medium text-muted-foreground">Access for {book.digitalInfo.accessDurationDays} days</p>
                            )}
                        </div>
                    </div>
                </aside>
                
                {/* Right Column (70%) */}
                <section className="md:col-span-8 lg:col-span-9 space-y-12">
                    {/* Header */}
                    <div className="space-y-4">
                        <div className="flex flex-wrap gap-2">
                            {book.category?.name && (
                                <span className="bg-primary/10 text-primary px-3 py-1 rounded-full text-xs font-bold">{book.category.name}</span>
                            )}
                            <span className="bg-muted text-muted-foreground px-3 py-1 rounded-full text-xs font-bold capitalize">
                                {book.bookType?.toLowerCase()} Book
                            </span>
                            {book.language && (
                                <span className="bg-muted text-muted-foreground px-3 py-1 rounded-full text-xs font-bold">{book.language}</span>
                            )}
                        </div>
                        <h1 className="text-4xl lg:text-5xl font-bold text-foreground leading-tight tracking-tight">{book.title}</h1>
                        <div className="flex items-center gap-4">
                            {book.author?.fullName ? (
                                <Link className="text-primary font-bold hover:underline decoration-2" to="#">{book.author.fullName}</Link>
                            ) : (
                                <span className="text-muted-foreground font-bold">Unknown Author</span>
                            )}
                            <div className="h-4 w-px bg-border"></div>
                            <div className="flex items-center gap-1">
                                <span className="text-muted-foreground text-sm font-medium">Published in {book.publicationYear || 'Unknown'}</span>
                            </div>
                        </div>
                    </div>
                    
                    {/* Metadata Grid (Bento Style) */}
                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                        <div className="bg-card border border-border p-4 rounded-xl">
                            <p className="text-xs text-muted-foreground uppercase tracking-wider mb-1 font-bold">ISBN</p>
                            <p className="font-bold text-foreground text-sm">{book.isbn}</p>
                        </div>
                        <div className="bg-card border border-border p-4 rounded-xl">
                            <p className="text-xs text-muted-foreground uppercase tracking-wider mb-1 font-bold">Publisher</p>
                            <p className="font-bold text-foreground text-sm">{book.publisher?.name || 'Unknown'}</p>
                        </div>
                        <div className="bg-card border border-border p-4 rounded-xl">
                            <p className="text-xs text-muted-foreground uppercase tracking-wider mb-1 font-bold">Status</p>
                            <p className="font-bold text-foreground text-sm capitalize">{book.status?.toLowerCase()}</p>
                        </div>
                        {isPhysical && (
                            <div className="bg-card border border-border p-4 rounded-xl">
                                <p className="text-xs text-muted-foreground uppercase tracking-wider mb-1 font-bold">Available</p>
                                <p className="font-bold text-foreground text-sm">{book.copySummary?.availableCopies || 0} / {book.copySummary?.totalCopies || 0}</p>
                            </div>
                        )}
                        {isDigital && book.digitalInfo && (
                            <div className="bg-card border border-border p-4 rounded-xl">
                                <p className="text-xs text-muted-foreground uppercase tracking-wider mb-1 font-bold">Format</p>
                                <p className="font-bold text-foreground text-sm">{book.digitalInfo.fileFormat || 'N/A'}</p>
                            </div>
                        )}
                    </div>

                    {/* Statistics */}
                    {book.statistics && (
                        <div className="bg-muted/30 p-6 rounded-xl border border-border flex justify-around">
                            <div className="text-center">
                                <p className="text-2xl font-extrabold text-foreground">{book.statistics.totalBorrowCount}</p>
                                <p className="text-xs text-muted-foreground font-bold uppercase tracking-wide">Total Borrows</p>
                            </div>
                            <div className="text-center">
                                <p className="text-2xl font-extrabold text-foreground">{book.statistics.currentBorrowedCount}</p>
                                <p className="text-xs text-muted-foreground font-bold uppercase tracking-wide">Currently Borrowed</p>
                            </div>
                            <div className="text-center">
                                <p className="text-2xl font-extrabold text-foreground">{book.statistics.reservationCount}</p>
                                <p className="text-xs text-muted-foreground font-bold uppercase tracking-wide">Reservations</p>
                            </div>
                        </div>
                    )}
                    
                    {/* Description */}
                    {book.description && (
                        <article className="space-y-4 max-w-3xl">
                            <h2 className="text-2xl font-bold text-foreground">About the Book</h2>
                            <p className="text-base text-muted-foreground leading-relaxed whitespace-pre-wrap">
                                {book.description}
                            </p>
                        </article>
                    )}
                    
                    {/* Author Section */}
                    {book.author && (
                        <div className="bg-muted/30 p-8 rounded-xl flex flex-col md:flex-row gap-8 items-start border border-border">
                            <div className="w-24 h-24 rounded-full overflow-hidden flex-shrink-0 border-2 border-background shadow-sm bg-muted flex items-center justify-center">
                                <span className="material-symbols-outlined text-4xl text-muted-foreground">person</span>
                            </div>
                            <div className="space-y-3">
                                <h3 className="text-xl font-bold text-foreground">{book.author.fullName}</h3>
                                {book.author.biography && (
                                    <p className="text-muted-foreground text-sm leading-relaxed">{book.author.biography}</p>
                                )}
                            </div>
                        </div>
                    )}

                    {/* Digital Book Info */}
                    {isDigital && book.digitalInfo && (
                        <div className="space-y-6">
                            <h2 className="text-2xl font-bold text-foreground">Digital Access Details</h2>
                            <div className="bg-card border border-border p-6 rounded-xl grid grid-cols-1 md:grid-cols-3 gap-6">
                                <div>
                                    <p className="text-xs text-muted-foreground font-bold uppercase tracking-wide mb-1">Max Concurrent Loans</p>
                                    <p className="font-medium text-foreground">{book.digitalInfo.maxConcurrentLoans || 'Unlimited'}</p>
                                </div>
                                <div>
                                    <p className="text-xs text-muted-foreground font-bold uppercase tracking-wide mb-1">Access Duration</p>
                                    <p className="font-medium text-foreground">{book.digitalInfo.accessDurationDays ? `${book.digitalInfo.accessDurationDays} Days` : 'Permanent'}</p>
                                </div>
                                <div>
                                    <p className="text-xs text-muted-foreground font-bold uppercase tracking-wide mb-1">Download</p>
                                    <p className="font-medium text-foreground">{book.digitalInfo.downloadAllowed ? 'Allowed' : 'Not Allowed'}</p>
                                </div>
                            </div>
                        </div>
                    )}
                    
                    {/* Book Copies Section - Only for PHYSICAL books */}
                    {isPhysical && book.copies && book.copies.length > 0 && (
                        <div className="space-y-6">
                            <h2 className="text-2xl font-bold text-foreground">Availability &amp; Location</h2>
                            <div className="overflow-x-auto rounded-xl border border-border bg-card">
                                <table className="w-full text-left border-collapse">
                                    <thead>
                                        <tr className="bg-muted/50 text-muted-foreground text-xs border-b border-border">
                                            <th className="px-6 py-4 font-bold uppercase tracking-wider">Barcode</th>
                                            <th className="px-6 py-4 font-bold uppercase tracking-wider">Shelf</th>
                                            <th className="px-6 py-4 font-bold uppercase tracking-wider">Condition</th>
                                            <th className="px-6 py-4 font-bold uppercase tracking-wider">Status</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-border text-sm text-foreground">
                                        {book.copies.map(copy => (
                                            <tr key={copy.copyId} className="hover:bg-muted/30 transition-colors">
                                                <td className="px-6 py-4 font-medium">{copy.barcode}</td>
                                                <td className="px-6 py-4 text-muted-foreground">{copy.shelfCode || 'N/A'}</td>
                                                <td className="px-6 py-4">{copy.conditionStatus || 'N/A'}</td>
                                                <td className="px-6 py-4">
                                                    {copy.status === 'ACTIVE' && (
                                                        <span className="inline-flex items-center gap-1.5 text-green-700 bg-green-50 px-2.5 py-1 rounded-full text-xs font-bold">
                                                            <span className="w-1.5 h-1.5 rounded-full bg-green-600"></span> Available
                                                        </span>
                                                    )}
                                                    {copy.status === 'INACTIVE' && (
                                                        <span className="inline-flex items-center gap-1.5 text-amber-700 bg-amber-50 px-2.5 py-1 rounded-full text-xs font-bold">
                                                            <span className="w-1.5 h-1.5 rounded-full bg-amber-600"></span> On Loan
                                                        </span>
                                                    )}
                                                    {copy.status === 'PENDING' && (
                                                        <span className="inline-flex items-center gap-1.5 text-blue-700 bg-blue-50 px-2.5 py-1 rounded-full text-xs font-bold">
                                                            <span className="w-1.5 h-1.5 rounded-full bg-blue-600"></span> Reserved
                                                        </span>
                                                    )}
                                                    {copy.status === 'MAINTENANCE' && (
                                                        <span className="inline-flex items-center gap-1.5 text-purple-700 bg-purple-50 px-2.5 py-1 rounded-full text-xs font-bold">
                                                            <span className="w-1.5 h-1.5 rounded-full bg-purple-600"></span> Maintenance
                                                        </span>
                                                    )}
                                                    {copy.status === 'LOST' && (
                                                        <span className="inline-flex items-center gap-1.5 text-red-700 bg-red-50 px-2.5 py-1 rounded-full text-xs font-bold">
                                                            <span className="w-1.5 h-1.5 rounded-full bg-red-600"></span> Lost
                                                        </span>
                                                    )}
                                                    {copy.status === 'REMOVED' && (
                                                        <span className="inline-flex items-center gap-1.5 text-gray-700 bg-gray-100 px-2.5 py-1 rounded-full text-xs font-bold">
                                                            <span className="w-1.5 h-1.5 rounded-full bg-gray-500"></span> Removed
                                                        </span>
                                                    )}
                                                    {/* Fallback for other statuses */}
                                                    {!['ACTIVE', 'INACTIVE', 'PENDING', 'MAINTENANCE', 'LOST', 'REMOVED'].includes(copy.status) && (
                                                        <span className="inline-flex items-center gap-1.5 text-gray-700 bg-gray-100 px-2.5 py-1 rounded-full text-xs font-bold capitalize">
                                                            <span className="w-1.5 h-1.5 rounded-full bg-gray-500"></span> {copy.status?.toLowerCase()}
                                                        </span>
                                                    )}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    )}
                    
                    {/* Reviews & Ratings Section */}
                    <div className="space-y-6 pt-4 border-t border-border">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                            <h2 className="text-2xl font-bold text-foreground flex items-center gap-2">
                                <span className="material-symbols-outlined text-amber-500" style={{ fontVariationSettings: "'FILL' 1" }}>star</span>
                                Reader Reviews &amp; Ratings
                            </h2>
                            <span className="text-sm font-medium text-muted-foreground">
                                {reviewsData.totalReviews} {reviewsData.totalReviews === 1 ? 'review' : 'reviews'}
                            </span>
                        </div>

                        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                            {/* Rating Summary Card */}
                            <div className="lg:col-span-5 bg-card border border-border rounded-xl p-6 flex flex-col justify-between space-y-5">
                                <div className="flex items-center gap-5">
                                    <div className="text-center">
                                        <div className="text-5xl font-black text-foreground">
                                            {Number(reviewsData.averageRating || 0).toFixed(1)}
                                        </div>
                                        <div className="flex items-center justify-center gap-0.5 mt-1 text-amber-500">
                                            {[1, 2, 3, 4, 5].map((star) => (
                                                <span
                                                    key={star}
                                                    className="material-symbols-outlined text-[18px]"
                                                    style={{
                                                        fontVariationSettings: star <= Math.round(reviewsData.averageRating || 0) ? "'FILL' 1" : "'FILL' 0"
                                                    }}
                                                >
                                                    star
                                                </span>
                                            ))}
                                        </div>
                                        <p className="text-xs text-muted-foreground mt-1">
                                            {reviewsData.totalReviews} ratings
                                        </p>
                                    </div>

                                    <div className="flex-1 space-y-2">
                                        {[5, 4, 3, 2, 1].map((star) => {
                                            const count = reviewsData.ratingDistribution?.[star] || 0;
                                            const percent = reviewsData.totalReviews > 0
                                                ? Math.round((count / reviewsData.totalReviews) * 100)
                                                : 0;
                                            return (
                                                <div key={star} className="flex items-center gap-2 text-xs">
                                                    <span className="w-3 font-bold text-muted-foreground">{star}</span>
                                                    <span className="material-symbols-outlined text-[14px] text-amber-500" style={{ fontVariationSettings: "'FILL' 1" }}>star</span>
                                                    <div className="flex-1 h-2 bg-muted rounded-full overflow-hidden">
                                                        <div
                                                            className="h-full bg-amber-500 rounded-full transition-all duration-500"
                                                            style={{ width: `${percent}%` }}
                                                        />
                                                    </div>
                                                    <span className="w-8 text-right text-muted-foreground">{count}</span>
                                                </div>
                                            );
                                        })}
                                    </div>
                                </div>
                            </div>

                            {/* Write a Review Card */}
                            <div className="lg:col-span-7 bg-card border border-border rounded-xl p-6">
                                <h3 className="text-base font-bold text-foreground mb-3">Write a Review</h3>
                                {isAuthenticated ? (
                                    <form onSubmit={handleSubmitReview} className="space-y-4">
                                        <div className="flex items-center gap-3">
                                            <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Your Rating:</span>
                                            <div className="flex items-center gap-1">
                                                {[1, 2, 3, 4, 5].map((star) => {
                                                    const active = star <= (hoverRating || reviewRating);
                                                    return (
                                                        <button
                                                            key={star}
                                                            type="button"
                                                            onMouseEnter={() => setHoverRating(star)}
                                                            onMouseLeave={() => setHoverRating(0)}
                                                            onClick={() => setReviewRating(star)}
                                                            className="text-amber-500 hover:scale-110 transition-transform cursor-pointer"
                                                        >
                                                            <span
                                                                className="material-symbols-outlined text-[26px]"
                                                                style={{ fontVariationSettings: active ? "'FILL' 1" : "'FILL' 0" }}
                                                            >
                                                                star
                                                            </span>
                                                        </button>
                                                    );
                                                })}
                                            </div>
                                            <span className="text-xs font-bold text-amber-600">{reviewRating} / 5</span>
                                        </div>

                                        <textarea
                                            rows={3}
                                            value={reviewComment}
                                            onChange={(e) => setReviewComment(e.target.value)}
                                            placeholder="Chia sẻ cảm nhận của bạn về cuốn sách này..."
                                            className="w-full rounded-lg border border-border bg-background p-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                                        />

                                        <div className="flex justify-end">
                                            <button
                                                type="submit"
                                                disabled={submittingReview}
                                                className="px-5 py-2.5 bg-primary text-primary-foreground rounded-lg text-sm font-bold hover:opacity-90 disabled:opacity-50 transition-all cursor-pointer"
                                            >
                                                {submittingReview ? 'Submitting...' : 'Submit Review'}
                                            </button>
                                        </div>
                                    </form>
                                ) : (
                                    <div className="flex flex-col items-center justify-center py-6 text-center bg-muted/30 rounded-lg border border-dashed border-border">
                                        <p className="text-sm text-muted-foreground mb-3">Please sign in to rate and review this book.</p>
                                        <Link to="/login" className="px-4 py-2 bg-primary text-primary-foreground rounded-lg text-xs font-bold hover:opacity-90">
                                            Sign In
                                        </Link>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Review List */}
                        {reviewsData.reviews && reviewsData.reviews.length > 0 ? (
                            <div className="space-y-4">
                                {reviewsData.reviews.map((rev) => (
                                    <div key={rev.reviewId} className="bg-card border border-border rounded-xl p-5 space-y-2">
                                        <div className="flex items-center justify-between">
                                            <div className="flex items-center gap-3">
                                                {rev.memberAvatar ? (
                                                    <img
                                                        src={resolveAvatarUrl(rev.memberAvatar)}
                                                        alt={rev.memberName}
                                                        className="w-9 h-9 rounded-full object-cover border border-border"
                                                    />
                                                ) : (
                                                    <div className="w-9 h-9 rounded-full bg-primary/10 text-primary flex items-center justify-center font-bold text-sm">
                                                        {(rev.memberName || 'U').charAt(0).toUpperCase()}
                                                    </div>
                                                )}
                                                <div>
                                                    <h4 className="text-sm font-bold text-foreground">{rev.memberName || 'Library Member'}</h4>
                                                    <span className="text-[11px] text-muted-foreground">
                                                        {rev.updatedAt || rev.createdAt
                                                            ? new Date(rev.updatedAt || rev.createdAt).toLocaleDateString('vi-VN', {
                                                                  day: '2-digit',
                                                                  month: '2-digit',
                                                                  year: 'numeric',
                                                              })
                                                            : ''}
                                                    </span>
                                                </div>
                                            </div>
                                            <div className="flex items-center text-amber-500">
                                                {[1, 2, 3, 4, 5].map((star) => (
                                                    <span
                                                        key={star}
                                                        className="material-symbols-outlined text-[16px]"
                                                        style={{ fontVariationSettings: star <= rev.rating ? "'FILL' 1" : "'FILL' 0" }}
                                                    >
                                                        star
                                                    </span>
                                                ))}
                                            </div>
                                        </div>
                                        {rev.comment && (
                                            <p className="text-sm text-foreground/90 leading-relaxed pt-1">{rev.comment}</p>
                                        )}
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="text-center py-8 bg-card border border-border rounded-xl text-sm text-muted-foreground">
                                Chưa có đánh giá nào cho cuốn sách này. Hãy là người đầu tiên đánh giá!
                            </div>
                        )}
                    </div>

                    {/* Related Books Carousel */}
                    {book.relatedBooks && book.relatedBooks.length > 0 && (
                        <div className="space-y-6">
                            <div className="flex justify-between items-end">
                                <h2 className="text-2xl font-bold text-foreground">You May Also Like</h2>
                                <div className="flex gap-2">
                                    <button onClick={() => scrollCarousel('left')} className="w-10 h-10 rounded-full border border-border flex items-center justify-center hover:bg-muted transition-colors text-foreground">
                                        <span className="material-symbols-outlined">chevron_left</span>
                                    </button>
                                    <button onClick={() => scrollCarousel('right')} className="w-10 h-10 rounded-full border border-border flex items-center justify-center hover:bg-muted transition-colors text-foreground">
                                        <span className="material-symbols-outlined">chevron_right</span>
                                    </button>
                                </div>
                            </div>
                            <div 
                                className="flex gap-6 overflow-x-auto pb-4 snap-x cursor-grab active:cursor-grabbing"
                                style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
                                ref={carouselRef}
                                onMouseDown={handleMouseDown}
                                onMouseLeave={handleMouseLeave}
                                onMouseUp={handleMouseUp}
                                onMouseMove={handleMouseMove}
                            >
                                {/* Hide scrollbar with styles */}
                                <style>{`
                                    .overflow-x-auto::-webkit-scrollbar {
                                        display: none;
                                    }
                                `}</style>
                                
                                {book.relatedBooks.map((relatedBook) => (
                                    <div key={relatedBook.bookId} className="min-w-[180px] max-w-[180px] snap-start group cursor-pointer" onClick={() => navigate(`/book/${relatedBook.bookId}`)}>
                                        <div className="aspect-[2/3] rounded-lg bg-muted overflow-hidden border border-border mb-3 group-hover:shadow-md transition-all">
                                            <img 
                                                className="w-full h-full object-cover group-hover:scale-105 transition-transform" 
                                                alt={relatedBook.title}
                                                src={relatedBook.coverImage || "/placeholder-book.svg"}
                                                onError={(e) => { 
                                                    e.currentTarget.onerror = null; 
                                                    e.currentTarget.src = "/placeholder-book.svg"; 
                                                }}
                                            />
                                        </div>
                                        <h4 className="font-bold text-foreground leading-tight line-clamp-1 group-hover:text-primary transition-colors text-sm" title={relatedBook.title}>{relatedBook.title}</h4>
                                        <p className="text-xs text-muted-foreground font-medium mt-1 truncate">{relatedBook.authorName || 'Unknown'}</p>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </section>
            </div>

            {/* In-App E-Book / PDF Reader Modal */}
            {readerOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-3 md:p-6 animate-in fade-in duration-200">
                    <div className="w-full max-w-5xl h-[90vh] bg-card border border-border rounded-2xl shadow-2xl flex flex-col overflow-hidden">
                        {/* Reader Top Toolbar */}
                        <div className="px-5 py-3.5 bg-card border-b border-border flex flex-wrap items-center justify-between gap-3">
                            <div className="flex items-center gap-3 min-w-0">
                                <span className="material-symbols-outlined text-primary">auto_stories</span>
                                <div className="min-w-0">
                                    <h3 className="text-sm md:text-base font-bold text-foreground truncate">{book.title}</h3>
                                    <p className="text-xs text-muted-foreground truncate">
                                        {book.author?.fullName || 'Unknown Author'} • {book.digitalInfo?.fileFormat || 'E-Book Preview'}
                                    </p>
                                </div>
                            </div>

                            <div className="flex items-center gap-2">
                                {book.digitalInfo?.fileUrl && (
                                    <div className="flex rounded-lg border border-border overflow-hidden text-xs font-bold">
                                        <button
                                            type="button"
                                            onClick={() => setReaderViewMode('interactive')}
                                            className={`px-3 py-1.5 cursor-pointer ${readerViewMode === 'interactive' ? 'bg-primary text-primary-foreground' : 'bg-background text-muted-foreground hover:bg-muted'}`}
                                        >
                                            Chế độ Đọc Sách
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => setReaderViewMode('pdf')}
                                            className={`px-3 py-1.5 cursor-pointer ${readerViewMode === 'pdf' ? 'bg-primary text-primary-foreground' : 'bg-background text-muted-foreground hover:bg-muted'}`}
                                        >
                                            File gốc (PDF/Link)
                                        </button>
                                    </div>
                                )}

                                {readerViewMode === 'interactive' && (
                                    <>
                                        {/* Theme Selector */}
                                        <div className="hidden sm:flex items-center gap-1 border border-border rounded-lg p-1 bg-background">
                                            <button
                                                type="button"
                                                onClick={() => setReaderTheme('light')}
                                                className={`px-2 py-1 rounded text-xs font-bold cursor-pointer ${readerTheme === 'light' ? 'bg-primary text-primary-foreground' : 'text-muted-foreground'}`}
                                                title="Nền sáng"
                                            >
                                                Sáng
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => setReaderTheme('sepia')}
                                                className={`px-2 py-1 rounded text-xs font-bold cursor-pointer ${readerTheme === 'sepia' ? 'bg-amber-700 text-white' : 'text-muted-foreground'}`}
                                                title="Nền vàng dịu mắt"
                                            >
                                                Sepia
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => setReaderTheme('dark')}
                                                className={`px-2 py-1 rounded text-xs font-bold cursor-pointer ${readerTheme === 'dark' ? 'bg-slate-800 text-white' : 'text-muted-foreground'}`}
                                                title="Nền tối"
                                            >
                                                Tối
                                            </button>
                                        </div>

                                        {/* Font Size */}
                                        <div className="hidden sm:flex items-center gap-1 border border-border rounded-lg p-1 bg-background">
                                            <button
                                                type="button"
                                                onClick={() => setReaderFontSize((s) => Math.max(13, s - 2))}
                                                className="px-2 py-1 text-xs font-bold text-foreground hover:bg-muted rounded cursor-pointer"
                                            >
                                                A-
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => setReaderFontSize((s) => Math.min(25, s + 2))}
                                                className="px-2 py-1 text-xs font-bold text-foreground hover:bg-muted rounded cursor-pointer"
                                            >
                                                A+
                                            </button>
                                        </div>
                                    </>
                                )}

                                {book.digitalInfo?.fileUrl && (
                                    <a
                                        href={book.digitalInfo.fileUrl}
                                        target="_blank"
                                        rel="noreferrer"
                                        className="px-3 py-1.5 rounded-lg border border-border text-xs font-bold text-foreground hover:bg-muted flex items-center gap-1"
                                    >
                                        <span className="material-symbols-outlined text-[16px]">open_in_new</span>
                                        Mở tab mới
                                    </a>
                                )}

                                <button
                                    type="button"
                                    onClick={() => setReaderOpen(false)}
                                    className="p-1.5 rounded-lg hover:bg-muted text-muted-foreground hover:text-foreground cursor-pointer"
                                >
                                    <span className="material-symbols-outlined">close</span>
                                </button>
                            </div>
                        </div>

                        {/* Reader Content Area */}
                        {readerViewMode === 'pdf' && book.digitalInfo?.fileUrl ? (
                            <div className="flex-1 bg-slate-900">
                                <iframe
                                    src={book.digitalInfo.fileUrl}
                                    title={book.title}
                                    className="w-full h-full border-0"
                                />
                            </div>
                        ) : (
                            <div
                                className={`flex-1 overflow-y-auto px-6 md:px-20 py-10 transition-colors duration-300 ${
                                    readerTheme === 'sepia'
                                        ? 'bg-[#f4ecd8] text-[#433422]'
                                        : readerTheme === 'dark'
                                          ? 'bg-slate-900 text-slate-100'
                                          : 'bg-white text-slate-800'
                                }`}
                                style={{ fontSize: `${readerFontSize}px` }}
                            >
                                <div className="max-w-2xl mx-auto space-y-6 leading-relaxed font-serif">
                                    <div className="border-b border-current/15 pb-4 mb-6 flex items-center justify-between text-xs uppercase tracking-widest opacity-70 font-sans">
                                        <span>Chương {readerPage}: {readerPage === 1 ? 'Giới thiệu & Tổng quan' : readerPage === 2 ? 'Nội dung cốt lõi' : 'Tổng kết & Ghi chú'}</span>
                                        <span>Trang {readerPage} / 3</span>
                                    </div>

                                    {readerPage === 1 && (
                                        <>
                                            <h2 className="text-2xl font-bold mb-4">{book.title}</h2>
                                            <p className="italic opacity-80">
                                                Tác giả: {book.author?.fullName || 'Unknown'} • Nhà xuất bản: {book.publisher?.name || 'Academic Press'} ({book.publicationYear || 'N/A'})
                                            </p>
                                            <p>
                                                {book.description || 'Cuốn sách mang đến kiến thức nền tảng và chuyên sâu, được biên soạn dành cho sinh viên, giảng viên và các nhà nghiên cứu trong lĩnh vực chuyên môn.'}
                                            </p>
                                            <p>
                                                Ấn phẩm điện tử này thuộc hệ thống <strong>Thư Viện Số (Digital Library)</strong>, hỗ trợ sinh viên tra cứu nhanh tài liệu học thuật trực tuyến mọi lúc mọi nơi. Bạn có thể tùy chỉnh phông chữ (A+/A-) hoặc chế độ màu nền (Sáng, Sepia, Tối) ở thanh công cụ phía trên để bảo vệ mắt khi đọc lâu.
                                            </p>
                                        </>
                                    )}

                                    {readerPage === 2 && (
                                        <>
                                            <h3 className="text-xl font-bold mb-3">Phần II: Kiến thức Trọng tâm</h3>
                                            <p>
                                                Trong chương này, tác giả trình bày chi tiết các nguyên lý cốt lõi cùng các nghiên cứu tình huống thực tiễn liên quan đến chủ đề <strong>{book.category?.name || 'Chuyên ngành'}</strong>.
                                            </p>
                                            <p>
                                                Mỗi khái niệm đều đi kèm ví dụ minh họa trực quan, sơ đồ phân tích hệ thống và bài tập thực hành giúp người đọc nắm vững lý thuyết lẫn kỹ năng vận dụng vào dự án thực tế.
                                            </p>
                                            <blockquote className="pl-4 border-l-4 border-primary/60 italic my-4 opacity-90">
                                                "Tri thức chỉ thực sự sống động khi được kết nối và ứng dụng vào việc giải quyết những bài toán thực tiễn của cuộc sống."
                                            </blockquote>
                                        </>
                                    )}

                                    {readerPage === 3 && (
                                        <>
                                            <h3 className="text-xl font-bold mb-3">Phần III: Tổng kết &amp; Tài liệu tham khảo</h3>
                                            <p>
                                                Kết thúc bản đọc thử trực tuyến của cuốn sách <strong>{book.title}</strong> (Mã ISBN: {book.isbn}).
                                            </p>
                                            <p>
                                                Nếu bạn muốn mượn bản cứng vật lý của cuốn sách này tại thư viện, hãy nhấn nút <strong>"Borrow Physical Book"</strong> hoặc <strong>"Reserve Physical Book"</strong> ở trang thông tin chi tiết sách. Đừng quên để lại đánh giá 5 sao và bình luận cảm nhận của bạn ở mục <em>Reader Reviews &amp; Ratings</em>!
                                            </p>
                                        </>
                                    )}
                                </div>
                            </div>
                        )}

                        {/* Reader Footer Navigation */}
                        {readerViewMode === 'interactive' && (
                            <div className="px-6 py-3 bg-card border-t border-border flex items-center justify-between text-xs font-bold">
                                <button
                                    type="button"
                                    disabled={readerPage <= 1}
                                    onClick={() => setReaderPage((p) => Math.max(1, p - 1))}
                                    className="px-4 py-2 rounded-lg border border-border hover:bg-muted disabled:opacity-40 cursor-pointer flex items-center gap-1"
                                >
                                    <span className="material-symbols-outlined text-[16px]">chevron_left</span>
                                    Trang trước
                                </button>
                                <span className="text-muted-foreground">
                                    Trang {readerPage} / 3
                                </span>
                                <button
                                    type="button"
                                    disabled={readerPage >= 3}
                                    onClick={() => setReaderPage((p) => Math.min(3, p + 1))}
                                    className="px-4 py-2 rounded-lg border border-border hover:bg-muted disabled:opacity-40 cursor-pointer flex items-center gap-1"
                                >
                                    Trang tiếp
                                    <span className="material-symbols-outlined text-[16px]">chevron_right</span>
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            )}
        </main>
    );
}
