import React, { useState, useRef, useEffect, useCallback } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { searchBooks, getCategories, getAuthors, getPublishers } from '../api/bookSearchService';

// Custom Dropdown component
const CustomSelect = ({ options, value, onChange, placeholder, className = "" }) => {
    const [isOpen, setIsOpen] = useState(false);
    const dropdownRef = useRef(null);

    useEffect(() => {
        const handleClickOutside = (event) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
                setIsOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const selectedOption = options.find(opt => opt.value === value);

    return (
        <div className={`relative ${className}`} ref={dropdownRef}>
            <div 
                className="w-full h-11 rounded-lg border border-border text-sm flex items-center justify-between px-3 cursor-pointer bg-background text-foreground hover:border-primary transition-colors"
                onClick={() => setIsOpen(!isOpen)}
            >
                <span className={value ? 'text-foreground' : 'text-muted-foreground'}>
                    {selectedOption ? selectedOption.label : placeholder}
                </span>
                <span className={`material-symbols-outlined text-muted-foreground transition-transform ${isOpen ? 'rotate-180' : ''}`}>
                    expand_more
                </span>
            </div>
            
            {isOpen && (
                <div className="absolute z-50 w-full mt-1 bg-background border border-border rounded-lg shadow-lg overflow-hidden max-h-60 overflow-y-auto">
                    {options.map((opt, index) => (
                        <div 
                            key={index}
                            className="px-4 py-2.5 text-sm hover:bg-muted cursor-pointer text-foreground transition-colors"
                            onClick={() => {
                                onChange(opt.value);
                                setIsOpen(false);
                            }}
                        >
                            {opt.label}
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

// Filter Accordion Component
const FilterAccordion = ({ title, options, selectedValues, onChange, defaultOpen = false }) => {
    const [isOpen, setIsOpen] = useState(defaultOpen);

    const handleCheckboxChange = (optValue) => {
        if (selectedValues.includes(optValue)) {
            onChange(selectedValues.filter(v => v !== optValue));
        } else {
            onChange([...selectedValues, optValue]);
        }
    };

    return (
        <div className="border-b border-border pb-4">
            <h3 
                className="text-sm font-bold text-foreground mb-4 flex justify-between items-center cursor-pointer group uppercase tracking-wider"
                onClick={() => setIsOpen(!isOpen)}
            >
                {title}
                <span className={`material-symbols-outlined text-muted-foreground group-hover:text-primary transition-transform ${isOpen ? 'rotate-180' : ''}`}>
                    expand_more
                </span>
            </h3>
            
            {isOpen && (
                <div className="space-y-3 animate-in slide-in-from-top-2 fade-in duration-200 max-h-48 overflow-y-auto pr-2 custom-scrollbar">
                    {options.map((opt, index) => (
                        <label key={index} className="flex items-center gap-3 cursor-pointer group/item">
                            <input 
                                type="checkbox" 
                                className="rounded-sm border-border text-primary focus:ring-primary w-4 h-4"
                                checked={selectedValues.includes(opt.value)}
                                onChange={() => handleCheckboxChange(opt.value)}
                            />
                            <span className="text-sm text-muted-foreground group-hover/item:text-foreground transition-colors">{opt.label}</span>
                        </label>
                    ))}
                </div>
            )}
        </div>
    );
};

export default function Book() {
    const navigate = useNavigate();
    const [isMobileFiltersOpen, setIsMobileFiltersOpen] = useState(false);
    
    // Data states
    const [categories, setCategories] = useState([]);
    const [authors, setAuthors] = useState([]);
    const [publishers, setPublishers] = useState([]);
    
    // Search states
    const [books, setBooks] = useState([]);
    const [totalBooks, setTotalBooks] = useState(0);
    const [totalPages, setTotalPages] = useState(0);
    const [loadingBooks, setLoadingBooks] = useState(true);
    const [searchInput, setSearchInput] = useState('');
    const [searchParams] = useSearchParams();

    const [filters, setFilters] = useState({
        keyword: '',
        categoryId: searchParams.get('category') ? [Number(searchParams.get('category'))] : [],
        authorId: [],
        publisherId: [],
        language: [],
        bookType: [],
        availability: [],
        sort: 'Relevance',
        page: 0,
        size: 12
    });

    const sortOptions = [
        { label: 'Relevance', value: 'Relevance' },
        { label: 'Newest', value: 'Newest' },
        { label: 'Publication Year', value: 'Publication Year' },
        { label: 'Title A-Z', value: 'Title A-Z' },
        { label: 'Title Z-A', value: 'Title Z-A' },
        { label: 'Most Available', value: 'Most Available' }
    ];

    const filterData = {
        bookType: [
            { label: 'Physical Book', value: 'PHYSICAL' },
            { label: 'Digital Edition', value: 'DIGITAL' }
        ],
        language: [
            { label: 'English', value: 'English' },
            { label: 'Vietnamese', value: 'Vietnamese' },
            { label: 'French', value: 'French' },
            { label: 'Spanish', value: 'Spanish' }
        ],
        availability: [
            { label: 'Available Now', value: 'AVAILABLE' },
            { label: 'Unavailable', value: 'UNAVAILABLE' }
        ]
    };

    // Load filter metadata
    useEffect(() => {
        const loadMetadata = async () => {
            try {
                const [cats, auths, pubs] = await Promise.all([
                    getCategories(),
                    getAuthors(),
                    getPublishers()
                ]);
                
                // Map to { label, value } format
                setCategories(cats.map(c => ({ label: c.name, value: c.id })));
                setAuthors(auths.map(a => ({ label: a.name, value: a.id })));
                setPublishers(pubs.map(p => ({ label: p.name, value: p.id })));
            } catch (err) {
                console.error("Failed to load filter metadata", err);
            }
        };
        loadMetadata();
    }, []);

    // Load books whenever filters change
    useEffect(() => {
        const fetchBooks = async () => {
            setLoadingBooks(true);
            try {
                // Convert array filters to comma-separated strings for API
                const queryParams = {
                    ...filters,
                    categoryId: filters.categoryId.join(','),
                    authorId: filters.authorId.join(','),
                    publisherId: filters.publisherId.join(','),
                    language: filters.language.join(','),
                    bookType: filters.bookType.join(','),
                    availability: filters.availability.join(',')
                };
                
                // Clean up empty params
                Object.keys(queryParams).forEach(key => {
                    if (queryParams[key] === '') {
                        delete queryParams[key];
                    }
                });

                const response = await searchBooks(queryParams);
                // Assuming response format: { content: [...], totalElements: N, totalPages: M }
                // Adjust this if your actual API returns a different structure.
                if (response && response.content) {
                    setBooks(response.content);
                    setTotalBooks(response.totalElements || 0);
                    setTotalPages(response.totalPages || 0);
                } else if (Array.isArray(response)) {
                    // Fallback if API returns plain array
                    setBooks(response);
                    setTotalBooks(response.length);
                    setTotalPages(1);
                }
            } catch (err) {
                console.error("Failed to load books", err);
                setBooks([]);
                setTotalBooks(0);
                setTotalPages(0);
            } finally {
                setLoadingBooks(false);
            }
        };

        const debounceTimer = setTimeout(() => {
            fetchBooks();
        }, 300); // 300ms debounce for search typing

        return () => clearTimeout(debounceTimer);
    }, [filters]);

    const handleFilterChange = (filterName, values) => {
        setFilters(prev => ({ ...prev, [filterName]: values, page: 0 }));
    };

    const handleSearchSubmit = (e) => {
        e.preventDefault();
        setFilters(prev => ({ ...prev, keyword: searchInput, page: 0 }));
    };

    const handleClearSearch = () => {
        setSearchInput('');
        setFilters(prev => ({ ...prev, keyword: '', page: 0 }));
    };

    const handlePageChange = (newPage) => {
        if (newPage >= 0 && newPage < totalPages) {
            setFilters(prev => ({ ...prev, page: newPage }));
            window.scrollTo({ top: 0, behavior: 'smooth' });
        }
    };

    const handleAddToBookBag = (e, book) => {
        e.stopPropagation(); // Prevent navigating to book details
        // TODO: Integrate with real Book Bag service
        console.log("Added to book bag:", book.title);
    };

    const renderBookCard = (book) => {
        const isPhysical = book.bookType === 'PHYSICAL';
        const isDigital = book.bookType === 'DIGITAL';
        
        let availabilityText = '';
        let availabilityColor = '';
        
        if (isPhysical) {
            const available = book.availableCopies || 0;
            const total = book.totalCopies || 0;
            if (available > 0) {
                availabilityText = `${available} / ${total} Available`;
                availabilityColor = 'text-green-700 bg-green-100 border-green-200';
            } else {
                availabilityText = 'Unavailable';
                availabilityColor = 'text-red-700 bg-red-100 border-red-200';
            }
        } else if (isDigital) {
            availabilityText = 'Digital Access';
            availabilityColor = 'text-blue-700 bg-blue-100 border-blue-200';
        } else {
            availabilityText = 'Unknown';
            availabilityColor = 'text-gray-700 bg-gray-100 border-gray-200';
        }

        return (
            <article 
                key={book.bookId} 
                className="group relative cursor-pointer" 
                onClick={() => navigate(`/book/${book.bookId}`)}
            >
                <div className="relative aspect-[3/4] mb-4 bg-muted overflow-hidden rounded-lg shadow-sm group-hover:shadow-lg transition-all duration-300">
                    <img 
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" 
                        alt={book.title} 
                        src={book.coverImage || '/placeholder-book.svg'} 
                        onError={(e) => { 
                            e.currentTarget.onerror = null; 
                            e.currentTarget.src = '/placeholder-book.svg'; 
                        }}
                    />
                    
                    {/* Hover Overlay */}
                    <div className="absolute inset-0 bg-primary/20 backdrop-blur-[2px] opacity-0 group-hover:opacity-100 flex flex-col items-center justify-center gap-3 transition-all duration-300 translate-y-4 group-hover:translate-y-0">
                        <button 
                            className="w-40 h-10 bg-primary text-primary-foreground rounded-full flex items-center justify-center gap-2 font-bold text-sm hover:scale-105 active:scale-95 transition-all shadow-lg" 
                            title="View Details"
                        >
                            <span className="material-symbols-outlined text-[18px]">visibility</span>
                            View Details
                        </button>
                        <button 
                            className="w-40 h-10 bg-background text-primary rounded-full flex items-center justify-center gap-2 font-bold text-sm hover:scale-105 active:scale-95 transition-all shadow-lg" 
                            title="Add to Book Bag"
                            onClick={(e) => handleAddToBookBag(e, book)}
                        >
                            <span className="material-symbols-outlined text-[18px]">shopping_bag</span>
                            Add to Bag
                        </button>
                    </div>

                    {/* Book Type Badge */}
                    <div className="absolute top-3 left-3 flex flex-col gap-2">
                        {isPhysical && (
                            <div className="px-3 py-1 bg-amber-100 text-amber-800 border border-amber-200 rounded-full flex items-center shadow-sm">
                                <span className="text-xs font-bold uppercase tracking-wider">Physical</span>
                            </div>
                        )}
                        {isDigital && (
                            <div className="px-3 py-1 bg-purple-100 text-purple-800 border border-purple-200 rounded-full flex items-center shadow-sm">
                                <span className="text-xs font-bold uppercase tracking-wider">Digital</span>
                            </div>
                        )}
                        {/* Availability Chip */}
                        <div className={`px-3 py-1 rounded-full flex items-center border shadow-sm ${availabilityColor}`}>
                            <span className="text-xs font-bold">{availabilityText}</span>
                        </div>
                    </div>
                </div>
                <h3 className="font-bold text-foreground line-clamp-2 mb-1 group-hover:text-primary transition-colors text-lg" title={book.title}>
                    {book.title}
                </h3>
                <p className="text-sm text-muted-foreground font-medium truncate">{book.author?.fullName || book.author || 'Unknown Author'}</p>
            </article>
        );
    };

    const renderPagination = () => {
        if (totalPages <= 1) return null;

        const pages = [];
        let startPage = Math.max(0, filters.page - 2);
        let endPage = Math.min(totalPages - 1, filters.page + 2);

        if (filters.page <= 2) endPage = Math.min(4, totalPages - 1);
        if (filters.page >= totalPages - 3) startPage = Math.max(0, totalPages - 5);

        for (let i = startPage; i <= endPage; i++) {
            pages.push(
                <button 
                    key={i}
                    onClick={() => handlePageChange(i)}
                    className={`w-10 h-10 flex items-center justify-center rounded-full transition-colors text-sm font-medium ${filters.page === i ? 'bg-primary text-primary-foreground font-bold' : 'hover:bg-muted text-muted-foreground hover:text-foreground'}`}
                >
                    {i + 1}
                </button>
            );
        }

        return (
            <nav className="flex items-center justify-center gap-2 mt-16">
                <button 
                    onClick={() => handlePageChange(filters.page - 1)}
                    disabled={filters.page === 0}
                    className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-muted transition-colors text-muted-foreground hover:text-foreground disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    <span className="material-symbols-outlined">chevron_left</span>
                </button>
                
                {startPage > 0 && (
                    <>
                        <button onClick={() => handlePageChange(0)} className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-muted transition-colors text-sm font-medium text-muted-foreground hover:text-foreground">1</button>
                        {startPage > 1 && <span className="px-2 text-muted-foreground">...</span>}
                    </>
                )}
                
                {pages}

                {endPage < totalPages - 1 && (
                    <>
                        {endPage < totalPages - 2 && <span className="px-2 text-muted-foreground">...</span>}
                        <button onClick={() => handlePageChange(totalPages - 1)} className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-muted transition-colors text-sm font-medium text-muted-foreground hover:text-foreground">{totalPages}</button>
                    </>
                )}

                <button 
                    onClick={() => handlePageChange(filters.page + 1)}
                    disabled={filters.page >= totalPages - 1}
                    className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-muted transition-colors text-muted-foreground hover:text-foreground disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    <span className="material-symbols-outlined">chevron_right</span>
                </button>
            </nav>
        );
    };

    return (
        <div className="max-w-7xl mx-auto px-6 lg:px-16 py-8">
            {/* 1. Top Search Bar Area */}
            <section className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 mb-10">
                <div className="w-full md:w-1/2">
                    <form onSubmit={handleSearchSubmit} className="relative group w-full">
                        <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground">search</span>
                        <input 
                            className="w-full h-[48px] pl-12 pr-12 rounded-lg border border-border focus:border-primary focus:ring-1 focus:ring-primary text-sm transition-all bg-background text-foreground" 
                            placeholder="Search by Title, ISBN, Author, Publisher..." 
                            type="text" 
                            value={searchInput}
                            onChange={(e) => setSearchInput(e.target.value)}
                        />
                        {searchInput && (
                            <button 
                                type="button"
                                onClick={handleClearSearch}
                                className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                            >
                                <span className="material-symbols-outlined">close</span>
                            </button>
                        )}
                    </form>
                </div>
                
                {/* Mobile Filter Toggle */}
                <button 
                    className="md:hidden flex items-center gap-2 px-4 py-2 bg-muted text-foreground font-medium text-sm w-full justify-center rounded-lg"
                    onClick={() => setIsMobileFiltersOpen(!isMobileFiltersOpen)}
                >
                    <span className="material-symbols-outlined">filter_list</span>
                    {isMobileFiltersOpen ? 'Hide Filters' : 'Show Filters'}
                </button>
            </section>

            {/* 2. Split Layout */}
            <div className="flex flex-col md:flex-row gap-8">
                
                {/* Left Sidebar (Filters) */}
                <aside className={`w-full md:w-1/4 space-y-6 ${isMobileFiltersOpen ? 'block' : 'hidden md:block'}`}>
                    
                    {/* Category Filter */}
                    <FilterAccordion 
                        title="Category" 
                        options={categories} 
                        selectedValues={filters.categoryId}
                        onChange={(vals) => handleFilterChange('categoryId', vals)}
                        defaultOpen={true}
                    />

                    {/* Book Type */}
                    <FilterAccordion 
                        title="Book Type" 
                        options={filterData.bookType} 
                        selectedValues={filters.bookType}
                        onChange={(vals) => handleFilterChange('bookType', vals)}
                        defaultOpen={true} 
                    />

                    {/* Availability */}
                    <FilterAccordion 
                        title="Availability" 
                        options={filterData.availability} 
                        selectedValues={filters.availability}
                        onChange={(vals) => handleFilterChange('availability', vals)}
                        defaultOpen={true}
                    />

                    {/* Language */}
                    <FilterAccordion 
                        title="Language" 
                        options={filterData.language} 
                        selectedValues={filters.language}
                        onChange={(vals) => handleFilterChange('language', vals)}
                    />

                    {/* Author */}
                    <FilterAccordion 
                        title="Author" 
                        options={authors} 
                        selectedValues={filters.authorId}
                        onChange={(vals) => handleFilterChange('authorId', vals)}
                    />

                    {/* Publisher */}
                    <FilterAccordion 
                        title="Publisher" 
                        options={publishers} 
                        selectedValues={filters.publisherId}
                        onChange={(vals) => handleFilterChange('publisherId', vals)}
                    />
                </aside>

                {/* Right Main Area */}
                <section className="w-full md:w-3/4">
                    {/* Utility Bar */}
                    <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 pb-4 mb-8 border-b border-border">
                        <div>
                            {loadingBooks ? (
                                <p className="text-sm text-muted-foreground">Searching books...</p>
                            ) : (
                                <p className="text-sm text-muted-foreground">
                                    Showing <span className="font-bold text-foreground">{totalBooks}</span> results
                                    {filters.keyword && <span> for "<span className="font-bold text-foreground">{filters.keyword}</span>"</span>}
                                </p>
                            )}
                        </div>
                        <div className="flex flex-wrap items-center gap-4">
                            <div className="flex items-center gap-2">
                                <span className="text-sm text-muted-foreground whitespace-nowrap">Sort by:</span>
                                <CustomSelect 
                                    className="w-48"
                                    options={sortOptions}
                                    value={filters.sort}
                                    onChange={(val) => setFilters(prev => ({ ...prev, sort: val, page: 0 }))}
                                />
                            </div>
                        </div>
                    </div>

                    {/* Book Grid */}
                    {loadingBooks ? (
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-12">
                            {[1, 2, 3, 4, 5, 6].map(skeleton => (
                                <div key={skeleton} className="animate-pulse">
                                    <div className="aspect-[3/4] bg-muted rounded-lg mb-4"></div>
                                    <div className="h-5 bg-muted rounded w-3/4 mb-2"></div>
                                    <div className="h-4 bg-muted rounded w-1/2"></div>
                                </div>
                            ))}
                        </div>
                    ) : books.length > 0 ? (
                        <>
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-12">
                                {books.map(renderBookCard)}
                            </div>
                            {renderPagination()}
                        </>
                    ) : (
                        <div className="flex flex-col items-center justify-center py-20 text-center space-y-4">
                            <span className="material-symbols-outlined text-6xl text-muted-foreground">search_off</span>
                            <h3 className="text-2xl font-bold text-foreground">No books found</h3>
                            <p className="text-muted-foreground max-w-md">Try adjusting your search criteria, removing some filters, or checking for typos.</p>
                            <button 
                                onClick={() => {
                                    handleClearSearch();
                                    setFilters(prev => ({
                                        ...prev,
                                        categoryId: [],
                                        authorId: [],
                                        publisherId: [],
                                        language: [],
                                        bookType: [],
                                        availability: []
                                    }));
                                }}
                                className="mt-4 px-6 py-2 bg-primary text-primary-foreground rounded-lg font-bold hover:opacity-90 transition-opacity"
                            >
                                Clear All Filters
                            </button>
                        </div>
                    )}
                </section>
            </div>
        </div>
    );
}
