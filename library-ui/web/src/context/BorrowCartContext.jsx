import React, { createContext, useContext, useState, useEffect } from 'react';

const BorrowCartContext = createContext();

export const useBorrowCart = () => useContext(BorrowCartContext);

export const BorrowCartProvider = ({ children }) => {
    const [cart, setCart] = useState(() => {
        const saved = localStorage.getItem('borrowCart');
        if (saved) {
            try {
                return JSON.parse(saved);
            } catch (e) {
                return [];
            }
        }
        return [];
    });

    useEffect(() => {
        localStorage.setItem('borrowCart', JSON.stringify(cart));
    }, [cart]);

    const addToCart = (book) => {
        setCart((prev) => {
            if (prev.find((item) => item.bookId === book.bookId)) {
                return prev;
            }
            if (prev.length >= 5) {
                alert('You can only borrow up to 5 books at a time.');
                return prev;
            }
            return [...prev, book];
        });
    };

    const removeFromCart = (bookId) => {
        setCart((prev) => prev.filter((item) => item.bookId !== bookId));
    };

    const clearCart = () => {
        setCart([]);
    };

    return (
        <BorrowCartContext.Provider value={{ cart, addToCart, removeFromCart, clearCart }}>
            {children}
        </BorrowCartContext.Provider>
    );
};
