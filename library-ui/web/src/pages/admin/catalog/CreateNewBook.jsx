import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import BarcodeScannerModal from '../../../components/common/BarcodeScannerModal';
import { createBook, getAuthors, getCategories, getPublishers, uploadImage } from '../../../api/bookApi';
import AutocompleteSelect from '../../../components/common/AutocompleteSelect';
import AuthorModal from '../../../components/admin/modals/AuthorModal';
import PublisherModal from '../../../components/admin/modals/PublisherModal';
import CategoryModal from '../../../components/admin/modals/CategoryModal';
import ErrorModal from '../../../components/admin/modals/ErrorModal';
import { logger } from '../../../utils/logger';
import toast from 'react-hot-toast';

export default function CreateNewBook() {
    const navigate = useNavigate();
    const location = useLocation();
    
    // Lookups
    const [authors, setAuthors] = useState([]);
    const [publishers, setPublishers] = useState([]);
    const [categories, setCategories] = useState([]);

    // Book Form State
    const [bookType, setBookType] = useState('PHYSICAL');
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [year, setYear] = useState('');
    const [lang, setLang] = useState('English');
    const [isbn, setIsbn] = useState('');
    const [status, setStatus] = useState('ACTIVE');
    const [authorId, setAuthorId] = useState('');
    const [publisherId, setPublisherId] = useState('');
    const [categoryId, setCategoryId] = useState('');
    const [coverImage, setCoverImage] = useState('');
    
    // Digital Details
    const [fileUrl, setFileUrl] = useState('');
    const [format, setFormat] = useState('PDF');
    const [maxLoans, setMaxLoans] = useState(10);
    const [accessDays, setAccessDays] = useState(14);
    const [downloadAllowed, setDownloadAllowed] = useState(false);

    // Physical Copies State
    const [copies, setCopies] = useState([{ id: 1, barcode: '', shelf: '', condition: 'New' }]);

    // Modal State
    const [isAuthorModalOpen, setIsAuthorModalOpen] = useState(false);
    const [isPublisherModalOpen, setIsPublisherModalOpen] = useState(false);
    const [isCategoryModalOpen, setIsCategoryModalOpen] = useState(false);
    const [inlineName, setInlineName] = useState('');
    const [errorModalMsg, setErrorModalMsg] = useState(null);

    // UI State
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isUploading, setIsUploading] = useState(false);
    
    // Scanner State
    const [scannerOpen, setScannerOpen] = useState(false);
    const [activeRowIdForScan, setActiveRowIdForScan] = useState(null);

    useEffect(() => {
        if (location.state?.isbn) {
            setIsbn(location.state.isbn);
            setCopies([{ id: 1, barcode: `${location.state.isbn}-001`, shelf: '', condition: 'New' }]);
        }
        
        // Fetch lookups
        const loadLookups = async () => {
            try {
                const [authorsData, pubsData, catsData] = await Promise.all([
                    getAuthors(),
                    getPublishers(),
                    getCategories()
                ]);
                setAuthors(authorsData || []);
                setPublishers(pubsData || []);
                setCategories(catsData || []);
            } catch (err) {
                console.error("Failed to load lookups", err);
            }
        };
        loadLookups();
    }, [location.state]);

    // File Upload Handler
    const handleImageUpload = async (e) => {
        const file = e.target.files[0];
        if (!file) return;

        setIsUploading(true);
        try {
            const data = await uploadImage(file);
            setCoverImage(data.url);
            toast.success("Image uploaded!");
        } catch (err) {
            console.error("Upload error:", err);
            // Fallback: Read as data URL so preview works immediately
            const reader = new FileReader();
            reader.onloadend = () => {
                setCoverImage(reader.result);
                toast.success("Image selected!");
            };
            reader.readAsDataURL(file);
        } finally {
            setIsUploading(false);
        }
    };

    // Copies Table Handlers
    const addCopyRow = () => {
        setCopies([...copies, { id: Date.now(), barcode: '', shelf: '', condition: 'New' }]);
    };

    const removeCopyRow = (id) => {
        setCopies(copies.filter(c => c.id !== id));
    };

    const handleCopyChange = (id, field, value) => {
        setCopies(copies.map(c => c.id === id ? { ...c, [field]: value } : c));
    };

    // Scanner
    const handleOpenScanner = (rowId) => {
        setActiveRowIdForScan(rowId);
        setScannerOpen(true);
    };

    const handleScanComplete = (code) => {
        if (activeRowIdForScan) {
            handleCopyChange(activeRowIdForScan, 'barcode', code);
        }
    };

    // Submit Handler
    const handleSubmit = async () => {
        if (!title.trim() || !isbn.trim()) {
            setErrorModalMsg("Title and ISBN are required.");
            return;
        }
        if (!authorId || !publisherId || !categoryId) {
            setErrorModalMsg("Author, Publisher, and Category are required.");
            return;
        }
        if (bookType === 'PHYSICAL') {
            if (copies.length === 0) {
                setErrorModalMsg("Physical books must have at least one copy.");
                return;
            }
            const barcodes = copies.map(c => c.barcode.trim()).filter(b => b);
            if (barcodes.length !== copies.length) {
                setErrorModalMsg("All copies must have a barcode.");
                return;
            }
            const uniqueBarcodes = new Set(barcodes);
            if (uniqueBarcodes.size !== barcodes.length) {
                setErrorModalMsg("Duplicate barcodes are not allowed within the same submission.");
                return;
            }
        }

        setIsSubmitting(true);
        try {
            const payload = {
                isbn,
                title,
                description,
                publicationYear: year ? parseInt(year) : null,
                language: lang,
                coverImage,
                authorId: authorId ? parseInt(authorId) : null,
                publisherId: publisherId ? parseInt(publisherId) : null,
                categoryId: categoryId ? parseInt(categoryId) : null,
                bookType,
                status,
                digitalBookDetail: bookType === 'DIGITAL' ? {
                    fileUrl,
                    format,
                    maxSimultaneousLoans: parseInt(maxLoans),
                    accessDurationDays: parseInt(accessDays),
                    downloadAllowed
                } : null,
                bookCopies: bookType === 'PHYSICAL' ? copies.map(c => ({
                    barcode: c.barcode.trim(),
                    shelf: c.shelf,
                    condition: c.condition.toUpperCase()
                })) : null
            };

            logger.info("Submitting Book Registration", { isbn, title });
            await createBook(payload);
            toast.success("Book registered successfully!");
            navigate('/dashboard/catalog');
        } catch (err) {
            logger.error("Failed to register book", err);
            const msg = err.response?.data?.message || "An unexpected error occurred while registering the book.";
            setErrorModalMsg(msg);
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="pb-32 animate-in fade-in duration-500">
            {/* Page Header */}
            <div className="mb-10">
                <nav className="flex items-center gap-2 text-xs text-muted-foreground mb-4 uppercase tracking-wider font-semibold">
                    <span>Catalog</span>
                    <span className="material-symbols-outlined text-[14px]">chevron_right</span>
                    <span>Add Book</span>
                    <span className="material-symbols-outlined text-[14px]">chevron_right</span>
                    <span className="text-primary font-bold">Create Book</span>
                </nav>
                <div className="flex items-center gap-3 mb-2">
                    <h1 className="text-3xl font-bold text-primary">Register New Book</h1>
                    <span className="bg-emerald-100 dark:bg-emerald-900/30 text-emerald-800 dark:text-emerald-300 text-xs px-3 py-1 rounded-full flex items-center gap-1 font-bold">
                        <span className="material-symbols-outlined text-[16px]">check</span> New ISBN
                    </span>
                </div>
                <p className="text-muted-foreground">This ISBN does not exist in the catalog. Complete the information below to register a new book.</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-10 gap-6 items-start">
                {/* Left Column: Forms */}
                <div className="lg:col-span-7 space-y-6">
                    {/* Basic Information Card */}
                    <section className="bg-card border border-border rounded-xl p-6 lg:p-8 shadow-sm transition-all">
                        <div className="flex items-center gap-2 mb-6 text-primary">
                            <span className="material-symbols-outlined">info</span>
                            <h2 className="text-xl font-bold">Basic Information</h2>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                            <div className="sm:col-span-2">
                                <label className="block text-xs font-semibold text-muted-foreground mb-2 uppercase tracking-wider">ISBN</label>
                                <input 
                                    className="w-full bg-muted/50 text-muted-foreground border-border rounded-lg px-4 py-3 cursor-not-allowed outline-none" 
                                    readOnly 
                                    type="text" 
                                    value={isbn} 
                                />
                            </div>
                            <div className="sm:col-span-2">
                                <label className="block text-xs font-semibold text-muted-foreground mb-2 uppercase tracking-wider">Book Title</label>
                                <input 
                                    className="w-full bg-background border border-border rounded-lg px-4 py-3 focus:ring-1 focus:ring-primary focus:border-primary outline-none transition-colors text-lg" 
                                    placeholder="e.g. Clean Code: A Handbook of Agile Software Craftsmanship" 
                                    type="text"
                                    value={title}
                                    onChange={(e) => setTitle(e.target.value)}
                                />
                            </div>
                            <div className="sm:col-span-2">
                                <label className="block text-xs font-semibold text-muted-foreground mb-2 uppercase tracking-wider">Description</label>
                                <textarea 
                                    className="w-full bg-background border border-border rounded-lg px-4 py-3 focus:ring-1 focus:ring-primary focus:border-primary outline-none transition-colors" 
                                    placeholder="Brief summary of the book content..." 
                                    rows="4"
                                    value={description}
                                    onChange={(e) => setDescription(e.target.value)}
                                ></textarea>
                            </div>
                            <div>
                                <label className="block text-xs font-semibold text-muted-foreground mb-2 uppercase tracking-wider">Publication Year</label>
                                <input 
                                    className="w-full bg-background border border-border rounded-lg px-4 py-3 focus:ring-1 focus:ring-primary focus:border-primary outline-none transition-colors" 
                                    placeholder="YYYY" 
                                    type="number"
                                    value={year}
                                    onChange={(e) => setYear(e.target.value)}
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-semibold text-muted-foreground mb-2 uppercase tracking-wider">Language</label>
                                <select 
                                    className="w-full bg-background border border-border rounded-lg px-4 py-3 focus:ring-1 focus:ring-primary focus:border-primary outline-none transition-colors"
                                    value={lang}
                                    onChange={(e) => setLang(e.target.value)}
                                >
                                    <option>English</option>
                                    <option>Spanish</option>
                                    <option>French</option>
                                    <option>German</option>
                                    <option>Vietnamese</option>
                                </select>
                            </div>
                            <div>
                                <label className="block text-xs font-semibold text-muted-foreground mb-2 uppercase tracking-wider">Book Type</label>
                                <select 
                                    className="w-full bg-background border border-border rounded-lg px-4 py-3 focus:ring-1 focus:ring-primary focus:border-primary outline-none transition-colors" 
                                    value={bookType} 
                                    onChange={(e) => setBookType(e.target.value)}
                                >
                                    <option value="PHYSICAL">Physical</option>
                                    <option value="DIGITAL">Digital</option>
                                </select>
                            </div>
                            <div className="sm:col-span-2 space-y-3">
                                <div className="flex justify-between items-center">
                                    <label className="block text-xs font-semibold text-muted-foreground uppercase tracking-wider">Cover Image</label>
                                    <span className="text-xs text-muted-foreground">Upload file or enter URL</span>
                                </div>
                                <div 
                                    className="border-2 border-dashed border-border rounded-xl p-8 flex flex-col items-center justify-center bg-muted/20 hover:bg-muted/50 transition-colors group cursor-pointer"
                                    onClick={() => !isUploading && document.getElementById('cover-upload-input').click()}
                                >
                                    <input 
                                        id="cover-upload-input"
                                        type="file" 
                                        accept="image/png, image/jpeg, image/webp" 
                                        className="hidden"
                                        onChange={handleImageUpload}
                                        disabled={isUploading}
                                    />
                                    {isUploading ? (
                                        <div className="flex flex-col items-center">
                                            <span className="material-symbols-outlined text-4xl text-primary animate-spin mb-2">refresh</span>
                                            <p className="text-sm font-bold text-primary">Uploading image...</p>
                                        </div>
                                    ) : coverImage ? (
                                        <div className="flex flex-col items-center">
                                            <img src={coverImage} alt="Cover Preview" className="h-32 object-contain mb-3 rounded shadow-sm" />
                                            <p className="text-sm font-bold text-primary">Click to change image</p>
                                        </div>
                                    ) : (
                                        <div className="flex flex-col items-center pointer-events-none">
                                            <span className="material-symbols-outlined text-4xl text-muted-foreground group-hover:text-primary transition-colors mb-2">cloud_upload</span>
                                            <p className="text-sm font-bold">Click to upload book cover</p>
                                            <p className="text-xs text-muted-foreground mt-1">JPG, PNG up to 10MB</p>
                                        </div>
                                    )}
                                </div>
                                <div className="flex items-center gap-2">
                                    <span className="text-xs text-muted-foreground font-semibold shrink-0">Or Image URL:</span>
                                    <input 
                                        type="text" 
                                        value={coverImage}
                                        onChange={(e) => setCoverImage(e.target.value)}
                                        placeholder="Enter image URL (e.g. /covers/1.jpg or https://...)" 
                                        className="flex-1 bg-background border border-border rounded-lg px-3 py-2 text-xs focus:ring-1 focus:ring-primary focus:border-primary outline-none"
                                    />
                                    {coverImage && (
                                        <button 
                                            type="button" 
                                            onClick={() => setCoverImage('')}
                                            className="text-xs px-2.5 py-1.5 bg-muted text-muted-foreground hover:text-foreground rounded font-medium"
                                        >
                                            Clear
                                        </button>
                                    )}
                                </div>
                            </div>
                        </div>
                    </section>

                    {/* Classification Card */}
                    <section className="bg-card border border-border rounded-xl p-6 lg:p-8 shadow-sm transition-all">
                        <div className="flex items-center gap-2 mb-6 text-primary">
                            <span className="material-symbols-outlined">category</span>
                            <h2 className="text-xl font-bold">Classification</h2>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                            <div>
                                <label className="block text-xs font-semibold text-muted-foreground mb-2 uppercase tracking-wider">Author <span className="text-red-500">*</span></label>
                                <AutocompleteSelect 
                                    options={authors}
                                    valueKey="authorId"
                                    labelKey="fullName"
                                    value={authorId}
                                    onChange={setAuthorId}
                                    placeholder="Search Author..."
                                    onInlineCreate={(name) => {
                                        setInlineName(name);
                                        setIsAuthorModalOpen(true);
                                    }}
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-semibold text-muted-foreground mb-2 uppercase tracking-wider">Publisher <span className="text-red-500">*</span></label>
                                <AutocompleteSelect 
                                    options={publishers}
                                    valueKey="publisherId"
                                    labelKey="name"
                                    value={publisherId}
                                    onChange={setPublisherId}
                                    placeholder="Search Publisher..."
                                    onInlineCreate={(name) => {
                                        setInlineName(name);
                                        setIsPublisherModalOpen(true);
                                    }}
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-semibold text-muted-foreground mb-2 uppercase tracking-wider">Category <span className="text-red-500">*</span></label>
                                <AutocompleteSelect 
                                    options={categories}
                                    valueKey="categoryId"
                                    labelKey="name"
                                    value={categoryId}
                                    onChange={setCategoryId}
                                    placeholder="Search Category..."
                                    onInlineCreate={(name) => {
                                        setInlineName(name);
                                        setIsCategoryModalOpen(true);
                                    }}
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-semibold text-muted-foreground mb-2 uppercase tracking-wider">Status</label>
                                <select 
                                    className="w-full bg-background border border-border rounded-lg px-4 py-3 focus:ring-1 focus:ring-primary focus:border-primary outline-none transition-colors"
                                    value={status}
                                    onChange={(e) => setStatus(e.target.value)}
                                >
                                    <option value="ACTIVE">ACTIVE</option>
                                    <option value="INACTIVE">INACTIVE</option>
                                    <option value="REMOVED">REMOVED</option>
                                    <option value="LOST">LOST</option>
                                </select>
                            </div>
                        </div>
                    </section>

                    {/* Digital Book Details */}
                    {bookType === 'DIGITAL' && (
                        <section className="bg-card border border-border rounded-xl p-6 lg:p-8 shadow-sm transition-all animate-in fade-in zoom-in-95 duration-300">
                            <div className="flex items-center gap-2 mb-6 text-primary">
                                <span className="material-symbols-outlined">file_download</span>
                                <h2 className="text-xl font-bold">Digital Book Details</h2>
                            </div>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                                <div className="sm:col-span-2">
                                    <label className="block text-xs font-semibold text-muted-foreground mb-2 uppercase tracking-wider">File URL / Source</label>
                                    <input 
                                        className="w-full bg-background border border-border rounded-lg px-4 py-3 focus:ring-1 focus:ring-primary focus:border-primary outline-none transition-colors" 
                                        placeholder="https://cdn.library.com/books/..." 
                                        type="text" 
                                        value={fileUrl}
                                        onChange={(e) => setFileUrl(e.target.value)}
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-semibold text-muted-foreground mb-2 uppercase tracking-wider">Format</label>
                                    <select 
                                        className="w-full bg-background border border-border rounded-lg px-4 py-3 focus:ring-1 focus:ring-primary focus:border-primary outline-none transition-colors"
                                        value={format}
                                        onChange={(e) => setFormat(e.target.value)}
                                    >
                                        <option>PDF</option>
                                        <option>EPUB</option>
                                        <option>MOBI</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-xs font-semibold text-muted-foreground mb-2 uppercase tracking-wider">Max Simultaneous Loans</label>
                                    <input 
                                        className="w-full bg-background border border-border rounded-lg px-4 py-3 focus:ring-1 focus:ring-primary focus:border-primary outline-none transition-colors" 
                                        type="number" 
                                        value={maxLoans}
                                        onChange={(e) => setMaxLoans(e.target.value)}
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-semibold text-muted-foreground mb-2 uppercase tracking-wider">Access Duration (Days)</label>
                                    <input 
                                        className="w-full bg-background border border-border rounded-lg px-4 py-3 focus:ring-1 focus:ring-primary focus:border-primary outline-none transition-colors" 
                                        type="number" 
                                        value={accessDays}
                                        onChange={(e) => setAccessDays(e.target.value)}
                                    />
                                </div>
                                <div className="flex items-center justify-between border border-border rounded-lg px-4 py-3 mt-auto bg-background">
                                    <span className="text-sm font-semibold">Download Allowed</span>
                                    <label className="relative inline-flex items-center cursor-pointer">
                                        <input 
                                            className="sr-only peer" 
                                            type="checkbox" 
                                            checked={downloadAllowed}
                                            onChange={(e) => setDownloadAllowed(e.target.checked)}
                                        />
                                        <div className="w-11 h-6 bg-muted peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary"></div>
                                    </label>
                                </div>
                            </div>
                        </section>
                    )}

                    {/* Physical Copies Card */}
                    {bookType === 'PHYSICAL' && (
                        <section className="bg-card border border-border rounded-xl p-6 lg:p-8 shadow-sm transition-all animate-in fade-in zoom-in-95 duration-300">
                            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-6 gap-4">
                                <div className="flex items-center gap-2 text-primary">
                                    <span className="material-symbols-outlined">inventory_2</span>
                                    <h2 className="text-xl font-bold">Physical Copies</h2>
                                </div>
                            </div>
                            <div className="overflow-hidden border border-border rounded-lg overflow-x-auto">
                                <table className="w-full text-left min-w-[500px]">
                                    <thead className="bg-muted/50 text-xs text-muted-foreground uppercase tracking-wider border-b border-border">
                                        <tr>
                                            <th className="px-6 py-3 font-semibold">Barcode</th>
                                            <th className="px-6 py-3 font-semibold">Shelf Code</th>
                                            <th className="px-6 py-3 font-semibold">Condition</th>
                                            <th className="px-6 py-3 font-semibold w-20 text-center">Remove</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-border text-sm">
                                        {copies.map(copy => (
                                            <tr key={copy.id}>
                                                <td className="px-6 py-4">
                                                    <div className="relative group">
                                                        <span 
                                                            className="material-symbols-outlined absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground text-lg cursor-pointer hover:text-blue-500 transition-colors"
                                                            onClick={() => handleOpenScanner(copy.id)}
                                                            title="Scan Barcode"
                                                        >
                                                            barcode_scanner
                                                        </span>
                                                        <input 
                                                            className="w-full border-none bg-transparent focus:ring-0 p-0 text-sm outline-none placeholder:text-muted-foreground/50" 
                                                            type="text" 
                                                            placeholder="Scan or Type"
                                                            value={copy.barcode}
                                                            onChange={(e) => handleCopyChange(copy.id, 'barcode', e.target.value)}
                                                        />
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4">
                                                    <input 
                                                        className="w-full border-none bg-transparent focus:ring-0 p-0 text-sm outline-none" 
                                                        placeholder="e.g. A-102" 
                                                        type="text" 
                                                        value={copy.shelf}
                                                        onChange={(e) => handleCopyChange(copy.id, 'shelf', e.target.value)}
                                                    />
                                                </td>
                                                <td className="px-6 py-4">
                                                    <select 
                                                        className="w-full border-none bg-transparent focus:ring-0 p-0 text-sm outline-none cursor-pointer"
                                                        value={copy.condition}
                                                        onChange={(e) => handleCopyChange(copy.id, 'condition', e.target.value)}
                                                    >
                                                        <option value="New">New</option>
                                                        <option value="Good">Good</option>
                                                        <option value="Fair">Fair</option>
                                                        <option value="Damaged">Damaged</option>
                                                    </select>
                                                </td>
                                                <td className="px-6 py-4 text-center">
                                                    <button 
                                                        className="text-muted-foreground hover:text-destructive transition-colors p-1 rounded-full hover:bg-destructive/10"
                                                        onClick={() => removeCopyRow(copy.id)}
                                                    >
                                                        <span className="material-symbols-outlined">delete</span>
                                                    </button>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                            <button 
                                className="mt-4 flex items-center gap-2 text-primary font-bold text-sm hover:opacity-80 transition-opacity"
                                onClick={addCopyRow}
                            >
                                <span className="material-symbols-outlined">add_circle</span> Add Row
                            </button>
                        </section>
                    )}
                </div>

                {/* Right Column: Live Preview */}
                <div className="lg:col-span-3 lg:sticky lg:top-24 mt-6 lg:mt-0">
                    <div className="bg-card border border-border rounded-xl shadow-sm overflow-hidden">
                        <div className="bg-muted/30 px-6 py-4 border-b border-border">
                            <h3 className="font-bold text-primary text-lg">Live Preview</h3>
                        </div>
                        <div className="p-6">
                            {/* Book Cover */}
                            <div className="aspect-[2/3] w-full bg-muted/50 rounded-lg mb-6 flex items-center justify-center overflow-hidden relative group border border-border">
                                {coverImage ? (
                                    <img src={coverImage} alt="Cover" className="w-full h-full object-cover" />
                                ) : (
                                    <div className="flex flex-col items-center gap-2 text-muted-foreground">
                                        <span className="material-symbols-outlined text-5xl">menu_book</span>
                                        <span className="text-xs font-semibold uppercase tracking-wider">No cover uploaded</span>
                                    </div>
                                )}
                            </div>
                            
                            <div className="space-y-4">
                                <div>
                                    <h4 className="font-bold text-primary text-xl leading-tight break-words">{title || 'Untitled Book'}</h4>
                                    <p className="text-sm text-muted-foreground">{authorId ? authors.find(a => a.authorId == authorId)?.fullName : 'Author Unknown'}</p>
                                </div>
                                <hr className="border-border" />
                                <div className="grid grid-cols-2 gap-y-4">
                                    <div className="space-y-1">
                                        <span className="text-[10px] text-muted-foreground uppercase tracking-wider block font-bold">Publisher</span>
                                        <span className="text-sm font-bold text-foreground">{publisherId ? publishers.find(p => p.publisherId == publisherId)?.name : 'Not set'}</span>
                                    </div>
                                    <div className="space-y-1">
                                        <span className="text-[10px] text-muted-foreground uppercase tracking-wider block font-bold">Category</span>
                                        <span className="text-sm font-bold text-foreground">{categoryId ? categories.find(c => c.categoryId == categoryId)?.name : 'General'}</span>
                                    </div>
                                    <div className="space-y-1">
                                        <span className="text-[10px] text-muted-foreground uppercase tracking-wider block font-bold">Type</span>
                                        <span className="text-sm font-bold text-foreground">{bookType === 'DIGITAL' ? 'Digital' : 'Physical'}</span>
                                    </div>
                                    <div className="space-y-1">
                                        <span className="text-[10px] text-muted-foreground uppercase tracking-wider block font-bold">Year</span>
                                        <span className="text-sm font-bold text-foreground">{year || '—'}</span>
                                    </div>
                                    <div className="space-y-1">
                                        <span className="text-[10px] text-muted-foreground uppercase tracking-wider block font-bold">Language</span>
                                        <span className="text-sm font-bold text-foreground">{lang}</span>
                                    </div>
                                    <div className="space-y-1">
                                        <span className="text-[10px] text-muted-foreground uppercase tracking-wider block font-bold">Status</span>
                                        <span className="bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-300 text-[10px] px-2 py-0.5 rounded font-bold uppercase tracking-wider inline-block">{status}</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                    
                    {/* Guidance Tips */}
                    <div className="mt-6 p-6 bg-primary/5 border border-primary/20 rounded-xl">
                        <div className="flex items-center gap-2 mb-2 font-bold text-primary">
                            <span className="material-symbols-outlined text-[18px]">lightbulb</span>
                            <span className="text-sm">Pro Tip</span>
                        </div>
                        <p className="text-xs text-muted-foreground leading-relaxed">Ensure the ISBN matches exactly with the physical copy to enable automatic metadata fetching in future updates.</p>
                    </div>
                </div>
            </div>

            {/* Sticky Footer Actions */}
            <div className="fixed bottom-0 lg:left-64 left-0 right-0 bg-background/80 backdrop-blur-md border-t border-border px-4 lg:px-8 py-4 flex flex-col sm:flex-row justify-between items-center z-40 gap-4">
                <div className="flex items-center gap-2 text-muted-foreground">
                    <span className="material-symbols-outlined text-primary text-[20px]">info</span>
                    <span className="text-sm font-bold">Unsaved changes in Catalog registration.</span>
                </div>
                <div className="flex items-center gap-3 w-full sm:w-auto">
                    <button 
                        className="flex-1 sm:flex-none px-6 py-2.5 bg-muted text-foreground font-bold rounded-xl hover:bg-muted/80 transition-colors text-sm"
                        onClick={() => navigate('/dashboard/catalog')}
                        disabled={isSubmitting}
                    >
                        Cancel
                    </button>
                    <button 
                        className={`flex-1 sm:flex-none px-8 py-2.5 bg-primary text-primary-foreground font-bold rounded-xl hover:opacity-90 active:scale-95 transition-all shadow-md flex items-center justify-center gap-2 text-sm ${isSubmitting ? 'opacity-70 cursor-not-allowed' : ''}`}
                        onClick={handleSubmit}
                        disabled={isSubmitting || isUploading}
                    >
                        <span className="material-symbols-outlined text-[18px]">save</span> 
                        {isSubmitting ? 'Registering...' : 'Register Book'}
                    </button>
                </div>
            </div>

            <BarcodeScannerModal 
                isOpen={scannerOpen}
                onClose={() => setScannerOpen(false)}
                onScan={handleScanComplete}
            />

            <AuthorModal 
                isOpen={isAuthorModalOpen}
                onClose={() => setIsAuthorModalOpen(false)}
                initialName={inlineName}
                onSuccess={(newAuthor) => {
                    setIsAuthorModalOpen(false);
                    setAuthors([...authors, newAuthor]);
                    setAuthorId(newAuthor.authorId);
                }}
            />
            
            <PublisherModal 
                isOpen={isPublisherModalOpen}
                onClose={() => setIsPublisherModalOpen(false)}
                initialName={inlineName}
                onSuccess={(newPub) => {
                    setIsPublisherModalOpen(false);
                    setPublishers([...publishers, newPub]);
                    setPublisherId(newPub.publisherId);
                }}
            />
            
            <CategoryModal 
                isOpen={isCategoryModalOpen}
                onClose={() => setIsCategoryModalOpen(false)}
                initialName={inlineName}
                onSuccess={(newCat) => {
                    setIsCategoryModalOpen(false);
                    setCategories([...categories, newCat]);
                    setCategoryId(newCat.categoryId);
                }}
            />

            <ErrorModal 
                isOpen={!!errorModalMsg}
                onClose={() => setErrorModalMsg(null)}
                message={errorModalMsg}
                title="Validation Error"
            />
        </div>
    );
}
