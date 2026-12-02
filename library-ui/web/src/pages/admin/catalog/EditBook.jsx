import React, { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { 
    updateBook, getAdminBookDetails, getAuthors, getCategories, getPublishers, uploadImage 
} from "../../../api/bookApi";
import toast from "react-hot-toast";

import AutocompleteSelect from "../../../components/common/AutocompleteSelect";
import AuthorModal from "../../../components/admin/modals/AuthorModal";
import PublisherModal from "../../../components/admin/modals/PublisherModal";
import CategoryModal from "../../../components/admin/modals/CategoryModal";

export default function EditBook() {
    const navigate = useNavigate();
    const { id } = useParams();
    const [loading, setLoading] = useState(true);

    const [bookInfo, setBookInfo] = useState({
        title: "",
        isbn: "",
        description: "",
        publicationYear: "",
        language: "English",
        bookType: "PHYSICAL",
        categoryId: "",
        authorId: "",
        publisherId: "",
        coverImage: "",
        status: "ACTIVE"
    });

    const [authors, setAuthors] = useState([]);
    const [publishers, setPublishers] = useState([]);
    const [categories, setCategories] = useState([]);

    const [modals, setModals] = useState({
        author: false,
        publisher: false,
        category: false
    });

    const fetchDropdownData = async () => {
        const [authorsData, pubsData, catsData] = await Promise.all([
            getAuthors(), getPublishers(), getCategories()
        ]);
        setAuthors(authorsData);
        setPublishers(pubsData);
        setCategories(catsData);
        return { authorsData, pubsData, catsData };
    };

    useEffect(() => {
        const fetchBookDetails = async () => {
            try {
                const { authorsData, pubsData, catsData } = await fetchDropdownData();
                const book = await getAdminBookDetails(id);
                setBookInfo({
                    title: book.title || "",
                    isbn: book.isbn || "",
                    description: book.description || "",
                    publicationYear: book.publicationYear || "",
                    language: book.language || "English",
                    bookType: book.bookType || "PHYSICAL",
                    categoryId: book.categoryName ? catsData.find(c => c.name === book.categoryName)?.categoryId || "" : "",
                    authorId: book.authorName ? authorsData.find(a => a.fullName === book.authorName)?.authorId || "" : "",
                    publisherId: book.publisherName ? pubsData.find(p => p.name === book.publisherName)?.publisherId || "" : "",
                    coverImage: book.coverImage || "",
                    status: book.status || "ACTIVE"
                });
            } catch (error) {
                console.error("Failed to fetch book details", error);
                toast.error("Failed to fetch book details");
            } finally {
                setLoading(false);
            }
        };
        fetchBookDetails();
    }, [id]);

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setBookInfo({ ...bookInfo, [name]: value });
    };

    const handleImageUpload = async (e) => {
        const file = e.target.files[0];
        if (!file) return;
        const uploadToast = toast.loading("Uploading image...");
        try {
            const response = await uploadImage(file);
            setBookInfo({ ...bookInfo, coverImage: response.url || response.imageUrl });
            toast.success("Image uploaded", { id: uploadToast });
        } catch (error) {
            const reader = new FileReader();
            reader.onloadend = () => {
                setBookInfo({ ...bookInfo, coverImage: reader.result });
                toast.success("Image selected", { id: uploadToast });
            };
            reader.readAsDataURL(file);
        }
    };

    const handleSubmit = async () => {
        if (!bookInfo.title || !bookInfo.categoryId || !bookInfo.authorId || !bookInfo.publisherId) {
            toast.error("Please fill all required fields");
            return;
        }

        const payload = {
            isbn: bookInfo.isbn,
            title: bookInfo.title,
            description: bookInfo.description,
            publicationYear: parseInt(bookInfo.publicationYear),
            language: bookInfo.language,
            bookType: bookInfo.bookType,
            categoryId: bookInfo.categoryId,
            authorId: bookInfo.authorId,
            publisherId: bookInfo.publisherId,
            coverImage: bookInfo.coverImage,
            status: bookInfo.status
        };

        const savingToast = toast.loading("Saving changes...");
        try {
            await updateBook(id, payload);
            toast.success("Book updated successfully", { id: savingToast });
            navigate(`/dashboard/catalog/book/${id}`);
        } catch (error) {
            toast.error("Failed to update book", { id: savingToast });
        }
    };

    if (loading) return <div className="p-8 text-center">Loading...</div>;

    const authorName = authors.find(a => a.authorId === bookInfo.authorId)?.fullName || 'Unknown';
    const publisherName = publishers.find(p => p.publisherId === bookInfo.publisherId)?.name || 'Unknown';
    const categoryName = categories.find(c => c.categoryId === bookInfo.categoryId)?.name || 'Unknown';

    return (
        <div className="pb-32 animate-in fade-in duration-500">
            {/* Page Header */}
            <div className="mb-12">
                <h2 className="text-3xl font-bold text-primary mb-2">Edit Book</h2>
                <p className="text-muted-foreground text-lg">Update the information of an existing book in the enterprise catalog.</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                
                {/* Left Column: Form */}
                <div className="lg:col-span-8 space-y-6">
                    {/* Card 1: Book Information */}
                    <section className="bg-card rounded-xl border border-border p-8 transition-shadow hover:shadow-sm">
                        <div className="flex items-center gap-3 mb-8">
                            <span className="material-symbols-outlined text-primary text-[24px]">info</span>
                            <h3 className="text-2xl font-bold text-primary">Book Information</h3>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="md:col-span-2">
                                <label className="block text-xs font-semibold text-muted-foreground mb-2 tracking-wider">ISBN (READ-ONLY)</label>
                                <div className="px-4 py-3 bg-muted/50 rounded border border-border text-muted-foreground font-medium">
                                    {bookInfo.isbn}
                                </div>
                            </div>
                            <div className="md:col-span-2">
                                <label className="block text-xs font-semibold text-muted-foreground mb-2 tracking-wider uppercase">Book Title</label>
                                <input name="title" value={bookInfo.title} onChange={handleInputChange} className="w-full px-4 py-3 rounded border border-border text-primary bg-background focus:ring-1 focus:ring-primary outline-none" type="text" />
                            </div>
                            <div className="md:col-span-2">
                                <label className="block text-xs font-semibold text-muted-foreground mb-2 tracking-wider uppercase">Description</label>
                                <textarea name="description" value={bookInfo.description} onChange={handleInputChange} className="w-full px-4 py-3 rounded border border-border text-primary bg-background focus:ring-1 focus:ring-primary outline-none min-h-[120px]" rows="4" />
                            </div>
                            <div>
                                <label className="block text-xs font-semibold text-muted-foreground mb-2 tracking-wider uppercase">Publication Year</label>
                                <input name="publicationYear" value={bookInfo.publicationYear} onChange={handleInputChange} className="w-full px-4 py-3 rounded border border-border text-primary bg-background focus:ring-1 focus:ring-primary outline-none" type="number" />
                            </div>
                            <div>
                                <label className="block text-xs font-semibold text-muted-foreground mb-2 tracking-wider uppercase">Language</label>
                                <select name="language" value={bookInfo.language} onChange={handleInputChange} className="w-full px-4 py-3 rounded border border-border text-primary bg-background focus:ring-1 focus:ring-primary outline-none">
                                    <option value="English">English</option>
                                    <option value="Vietnamese">Vietnamese</option>
                                    <option value="Spanish">Spanish</option>
                                    <option value="French">French</option>
                                </select>
                            </div>
                            <div>
                                <label className="block text-xs font-semibold text-muted-foreground mb-2 tracking-wider uppercase">Book Type</label>
                                <select name="bookType" value={bookInfo.bookType} onChange={handleInputChange} className="w-full px-4 py-3 rounded border border-border text-primary bg-background focus:ring-1 focus:ring-primary outline-none">
                                    <option value="PHYSICAL">Physical</option>
                                    <option value="DIGITAL">Digital</option>
                                </select>
                            </div>
                            
                            <div className="md:col-span-2 mt-4">
                                <label className="block text-xs font-semibold text-muted-foreground mb-4 tracking-wider uppercase">Cover Image</label>
                                <div className="flex items-start gap-6 p-4 border-2 border-dashed border-border rounded-xl bg-muted/30">
                                    <div className="w-24 h-36 rounded overflow-hidden flex-shrink-0 bg-card shadow-sm">
                                        <img 
                                            className="w-full h-full object-cover" 
                                            src={bookInfo.coverImage || "/placeholder-book.svg"} 
                                            alt="Cover" 
                                            onError={(e) => { 
                                                e.currentTarget.onerror = null; 
                                                e.currentTarget.src = "/placeholder-book.svg"; 
                                            }}
                                        />
                                    </div>
                                    <div className="flex-grow">
                                        <p className="text-sm font-semibold text-primary mb-1">Update cover artwork</p>
                                        <p className="text-xs text-muted-foreground mb-4">Recommended size: 800x1200px (JPG/PNG)</p>
                                        <label className="px-4 py-2 bg-background border border-border text-primary rounded-lg text-sm font-semibold hover:bg-muted transition-colors flex items-center gap-2 cursor-pointer w-fit">
                                            <span className="material-symbols-outlined text-[18px]">upload</span>
                                            Change Image
                                            <input type="file" className="hidden" accept="image/*" onChange={handleImageUpload} />
                                        </label>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </section>

                    {/* Card 2: Classification */}
                    <section className="bg-card rounded-xl border border-border p-8 transition-shadow hover:shadow-sm">
                        <div className="flex items-center gap-3 mb-8">
                            <span className="material-symbols-outlined text-primary text-[24px]">category</span>
                            <h3 className="text-2xl font-bold text-primary">Classification</h3>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                            <div>
                                <label className="block text-xs font-semibold text-muted-foreground mb-2 tracking-wider uppercase">Author</label>
                                <AutocompleteSelect
                                    options={authors}
                                    valueKey="authorId"
                                    labelKey="fullName"
                                    value={bookInfo.authorId}
                                    onChange={(val) => setBookInfo({ ...bookInfo, authorId: val })}
                                    placeholder="Search author..."
                                    onInlineCreate={() => setModals({ ...modals, author: true })}
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-semibold text-muted-foreground mb-2 tracking-wider uppercase">Publisher</label>
                                <AutocompleteSelect
                                    options={publishers}
                                    valueKey="publisherId"
                                    labelKey="name"
                                    value={bookInfo.publisherId}
                                    onChange={(val) => setBookInfo({ ...bookInfo, publisherId: val })}
                                    placeholder="Search publisher..."
                                    onInlineCreate={() => setModals({ ...modals, publisher: true })}
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-semibold text-muted-foreground mb-2 tracking-wider uppercase">Category</label>
                                <AutocompleteSelect
                                    options={categories}
                                    valueKey="categoryId"
                                    labelKey="name"
                                    value={bookInfo.categoryId}
                                    onChange={(val) => setBookInfo({ ...bookInfo, categoryId: val })}
                                    placeholder="Search category..."
                                    onInlineCreate={() => setModals({ ...modals, category: true })}
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-semibold text-muted-foreground mb-2 tracking-wider uppercase">Status</label>
                                <select name="status" value={bookInfo.status} onChange={handleInputChange} className="w-full px-4 py-3 rounded border border-border text-primary bg-background focus:ring-1 focus:ring-primary outline-none">
                                    <option value="ACTIVE">ACTIVE</option>
                                    <option value="RESTRICTED">RESTRICTED</option>
                                    <option value="INACTIVE">INACTIVE</option>
                                </select>
                            </div>
                        </div>
                    </section>
                </div>

                {/* Right Column: Sticky Preview */}
                <aside className="lg:col-span-4 sticky top-[100px]">
                    <div className="bg-card rounded-xl border border-border overflow-hidden shadow-sm">
                        <div className="p-6 bg-muted/30 border-b border-border flex justify-between items-center">
                            <h4 className="text-sm font-bold text-primary uppercase tracking-wider">Live Preview</h4>
                            <span className="px-2 py-1 bg-green-100 text-green-700 rounded text-[10px] font-bold uppercase">{bookInfo.status}</span>
                        </div>
                        <div className="p-8">
                            <div className="aspect-[2/3] w-full max-w-[200px] mx-auto rounded-lg shadow-md overflow-hidden mb-8">
                                <img 
                                    className="w-full h-full object-cover" 
                                    src={bookInfo.coverImage || "/placeholder-book.svg"} 
                                    alt="Preview" 
                                    onError={(e) => { 
                                        e.currentTarget.onerror = null; 
                                        e.currentTarget.src = "/placeholder-book.svg"; 
                                    }}
                                />
                            </div>
                            <div className="text-center space-y-2 mb-8">
                                <h5 className="text-2xl font-bold text-primary">{bookInfo.title || 'Book Title'}</h5>
                                <p className="text-muted-foreground">{authorName}</p>
                            </div>
                            <div className="space-y-4 border-t border-border pt-6">
                                <div className="flex justify-between items-center">
                                    <span className="text-xs text-muted-foreground uppercase tracking-wider font-semibold">Publisher</span>
                                    <span className="text-sm font-semibold text-primary">{publisherName}</span>
                                </div>
                                <div className="flex justify-between items-center">
                                    <span className="text-xs text-muted-foreground uppercase tracking-wider font-semibold">Category</span>
                                    <span className="text-sm font-semibold text-blue-600">{categoryName}</span>
                                </div>
                                <div className="flex justify-between items-center">
                                    <span className="text-xs text-muted-foreground uppercase tracking-wider font-semibold">Release</span>
                                    <span className="text-sm font-semibold text-primary">{bookInfo.publicationYear || 'N/A'}</span>
                                </div>
                                <div className="flex justify-between items-center">
                                    <span className="text-xs text-muted-foreground uppercase tracking-wider font-semibold">Language</span>
                                    <span className="text-sm font-semibold text-primary">{bookInfo.language}</span>
                                </div>
                                <div className="flex justify-between items-center">
                                    <span className="text-xs text-muted-foreground uppercase tracking-wider font-semibold">Format</span>
                                    <span className="text-sm font-semibold text-primary">{bookInfo.bookType}</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </aside>
            </div>

            {/* Sticky Footer Actions */}
            <footer className="fixed bottom-0 right-0 lg:left-64 left-0 bg-background/95 backdrop-blur border-t border-border py-4 px-6 flex justify-between items-center z-40 shadow-[0_-4px_12px_rgba(0,0,0,0.05)]">
                <div className="flex items-center gap-2 text-muted-foreground">
                    <span className="material-symbols-outlined text-[18px]">history_edu</span>
                    <span className="text-xs font-semibold">Editing: {bookInfo.isbn}</span>
                </div>
                <div className="flex items-center gap-4">
                    <button onClick={() => navigate(`/dashboard/catalog/book/${id}`)} className="px-6 py-2.5 text-muted-foreground font-semibold hover:text-primary transition-colors">Cancel</button>
                    <button onClick={handleSubmit} className="px-8 py-2.5 bg-primary text-primary-foreground rounded-xl font-bold shadow-md hover:bg-primary/90 transition-all flex items-center gap-2">
                        <span className="material-symbols-outlined text-[20px]">save</span>
                        Save Changes
                    </button>
                </div>
            </footer>

            <AuthorModal 
                isOpen={modals.author} 
                onClose={() => setModals({ ...modals, author: false })} 
                onSuccess={(newAuthor) => {
                    setAuthors([...authors, newAuthor]);
                    setBookInfo({ ...bookInfo, authorId: newAuthor.authorId });
                }} 
            />
            <PublisherModal 
                isOpen={modals.publisher} 
                onClose={() => setModals({ ...modals, publisher: false })} 
                onSuccess={(newPub) => {
                    setPublishers([...publishers, newPub]);
                    setBookInfo({ ...bookInfo, publisherId: newPub.publisherId });
                }} 
            />
            <CategoryModal 
                isOpen={modals.category} 
                onClose={() => setModals({ ...modals, category: false })} 
                onSuccess={(newCat) => {
                    setCategories([...categories, newCat]);
                    setBookInfo({ ...bookInfo, categoryId: newCat.categoryId });
                }} 
            />
        </div>
    );
}
