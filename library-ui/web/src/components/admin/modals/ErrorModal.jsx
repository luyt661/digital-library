import React from 'react';

export default function ErrorModal({ isOpen, onClose, title = "Error", message }) {
    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-[120] flex items-center justify-center bg-background/60 backdrop-blur-sm transition-all duration-300">
            <div className="bg-card w-full max-w-sm rounded-xl shadow-2xl border border-border overflow-hidden animate-in zoom-in-95 duration-300 relative mx-4 text-center p-6">
                <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-red-100 mb-4">
                    <span className="material-symbols-outlined text-red-600 text-[24px]">error</span>
                </div>
                <h3 className="text-lg leading-6 font-bold text-primary mb-2">{title}</h3>
                <div className="mt-2">
                    <p className="text-sm text-muted-foreground whitespace-pre-wrap">{message}</p>
                </div>
                <div className="mt-6">
                    <button
                        type="button"
                        className="w-full inline-flex justify-center rounded-xl border border-transparent shadow-sm px-4 py-2.5 bg-red-600 text-base font-bold text-white hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 sm:text-sm transition-colors"
                        onClick={onClose}
                    >
                        Acknowledge
                    </button>
                </div>
            </div>
        </div>
    );
}
