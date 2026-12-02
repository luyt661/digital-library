import React, { useState, useEffect, useRef } from 'react';

export default function AutocompleteSelect({ 
    options, 
    valueKey, 
    labelKey, 
    value, 
    onChange, 
    onInlineCreate, 
    placeholder 
}) {
    const [isOpen, setIsOpen] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const wrapperRef = useRef(null);

    // Sync input with selected value
    useEffect(() => {
        if (value) {
            const selectedOpt = options.find(opt => String(opt[valueKey]) === String(value));
            if (selectedOpt) {
                setSearchTerm(selectedOpt[labelKey]);
            }
        } else {
            setSearchTerm('');
        }
    }, [value, options, valueKey, labelKey]);

    useEffect(() => {
        function handleClickOutside(event) {
            if (wrapperRef.current && !wrapperRef.current.contains(event.target)) {
                setIsOpen(false);
                // Reset search term to selected value if closed without selecting
                if (value) {
                    const selectedOpt = options.find(opt => String(opt[valueKey]) === String(value));
                    if (selectedOpt) {
                        setSearchTerm(selectedOpt[labelKey]);
                    }
                } else {
                    setSearchTerm('');
                }
            }
        }
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, [value, options, valueKey, labelKey]);

    const filteredOptions = options.filter(opt => 
        String(opt[labelKey]).toLowerCase().includes(searchTerm.toLowerCase())
    );

    const handleSelect = (opt) => {
        setSearchTerm(opt[labelKey]);
        onChange(opt[valueKey]);
        setIsOpen(false);
    };

    const handleCreate = () => {
        setIsOpen(false);
        onInlineCreate(searchTerm);
    };

    return (
        <div className="relative" ref={wrapperRef}>
            <input
                type="text"
                className="w-full bg-background border border-border rounded-lg px-4 py-3 focus:ring-1 focus:ring-primary focus:border-primary outline-none transition-colors"
                placeholder={placeholder}
                value={searchTerm}
                onChange={(e) => {
                    setSearchTerm(e.target.value);
                    setIsOpen(true);
                    if (value) onChange(''); // Clear selection if user starts typing
                }}
                onFocus={() => setIsOpen(true)}
            />
            
            {isOpen && (
                <div className="absolute z-50 w-full mt-1 bg-card border border-border rounded-lg shadow-lg max-h-60 overflow-y-auto">
                    {filteredOptions.length > 0 ? (
                        <ul className="py-1">
                            {filteredOptions.map(opt => (
                                <li 
                                    key={opt[valueKey]}
                                    className="px-4 py-2 hover:bg-muted cursor-pointer text-sm"
                                    onClick={() => handleSelect(opt)}
                                >
                                    {opt[labelKey]}
                                </li>
                            ))}
                            {searchTerm && !options.some(opt => String(opt[labelKey]).toLowerCase() === searchTerm.toLowerCase()) && (
                                <li 
                                    className="px-4 py-2 hover:bg-muted cursor-pointer text-sm text-blue-600 font-medium border-t border-border mt-1 pt-2"
                                    onClick={handleCreate}
                                >
                                    + Create "{searchTerm}"
                                </li>
                            )}
                        </ul>
                    ) : (
                        <div className="p-4 text-center">
                            <p className="text-sm text-muted-foreground mb-3">No results found</p>
                            {searchTerm && (
                                <button
                                    className="px-4 py-2 bg-blue-50 text-blue-600 rounded-lg text-sm font-medium hover:bg-blue-100 transition-colors w-full"
                                    onClick={handleCreate}
                                    type="button"
                                >
                                    + Create "{searchTerm}"
                                </button>
                            )}
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}
