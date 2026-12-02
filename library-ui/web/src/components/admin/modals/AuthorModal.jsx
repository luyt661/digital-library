import React, { useState, useEffect } from 'react';
import { createAuthor } from '../../../api/bookApi';
import toast from 'react-hot-toast';
import { logger } from '../../../utils/logger';

export default function AuthorModal({ isOpen, onClose, onSuccess, initialName = '' }) {
    const [fullName, setFullName] = useState('');
    const [biography, setBiography] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState(null);

    useEffect(() => {
        if (isOpen) {
            setFullName(initialName);
            setBiography('');
            setError(null);
        }
    }, [isOpen, initialName]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!fullName.trim()) {
            setError("Full Name is required.");
            return;
        }

        setIsSubmitting(true);
        setError(null);
        try {
            logger.info("Author created", { fullName });
            const data = await createAuthor({ fullName, biography });
            toast.success("Author created successfully.");
            onSuccess(data);
        } catch (err) {
            const msg = err.response?.data?.message || "Failed to create author.";
            setError(msg);
        } finally {
            setIsSubmitting(false);
        }
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-[110] flex items-center justify-center bg-background/60 backdrop-blur-sm transition-all duration-300">
            <div className="bg-card w-full max-w-md rounded-xl shadow-2xl border border-border overflow-hidden animate-in zoom-in-95 duration-300 relative mx-4">
                <div className="px-6 py-5 border-b border-border bg-card">
                    <h2 className="text-xl font-bold text-primary">Create Author</h2>
                </div>
                
                <form onSubmit={handleSubmit} className="px-6 py-6 space-y-4 bg-card">
                    {error && (
                        <div className="bg-red-50 text-red-600 p-3 rounded-lg text-sm font-medium">
                            {error}
                        </div>
                    )}
                    <div>
                        <label className="block text-xs font-semibold text-muted-foreground mb-2 uppercase tracking-wider">Full Name <span className="text-red-500">*</span></label>
                        <input 
                            className="w-full bg-background border border-border rounded-lg px-4 py-3 focus:ring-1 focus:ring-primary focus:border-primary outline-none transition-colors" 
                            type="text" 
                            value={fullName}
                            onChange={(e) => setFullName(e.target.value)}
                            disabled={isSubmitting}
                            autoFocus
                        />
                    </div>
                    <div>
                        <label className="block text-xs font-semibold text-muted-foreground mb-2 uppercase tracking-wider">Biography</label>
                        <textarea 
                            className="w-full bg-background border border-border rounded-lg px-4 py-3 focus:ring-1 focus:ring-primary focus:border-primary outline-none transition-colors" 
                            rows="3"
                            value={biography}
                            onChange={(e) => setBiography(e.target.value)}
                            disabled={isSubmitting}
                        ></textarea>
                    </div>
                    <div className="flex justify-end gap-3 pt-4 border-t border-border mt-6">
                        <button 
                            type="button" 
                            onClick={onClose}
                            className="px-5 py-2.5 rounded-xl font-bold text-muted-foreground hover:bg-muted transition-colors"
                            disabled={isSubmitting}
                        >
                            Cancel
                        </button>
                        <button 
                            type="submit" 
                            className="px-5 py-2.5 rounded-xl font-bold bg-blue-600 text-white hover:bg-blue-700 transition-colors shadow-sm disabled:opacity-50"
                            disabled={isSubmitting}
                        >
                            {isSubmitting ? 'Creating...' : 'Create'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
