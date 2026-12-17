import React, { createContext, useContext, useEffect, useState } from 'react';

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const [items, setItems] = useState(() => {
    try {
      const raw = localStorage.getItem('booknest_cart');
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });
  const [toast, setToast] = useState('');

  useEffect(() => {
    localStorage.setItem('booknest_cart', JSON.stringify(items));
  }, [items]);

  function showToast(message) {
    setToast(message);
    window.clearTimeout(window.__booknestToastTimer);
    window.__booknestToastTimer = window.setTimeout(() => setToast(''), 2800);
  }

  function addToCart(book, quantity = 1) {
    setItems((prev) => {
      const existing = prev.find((i) => i.book.id === book.id);
      if (existing) {
        return prev.map((i) =>
          i.book.id === book.id
            ? { ...i, quantity: Math.min(i.quantity + quantity, book.stock || 99) }
            : i
        );
      }
      return [...prev, { book, quantity: Math.min(quantity, book.stock || 99) }];
    });
    showToast(`"${book.title}" ditambahkan ke keranjang.`);
  }

  function updateQuantity(bookId, quantity) {
    if (quantity <= 0) {
      removeFromCart(bookId);
      return;
    }
    setItems((prev) =>
      prev.map((i) =>
        i.book.id === bookId ? { ...i, quantity: Math.min(quantity, i.book.stock || 99) } : i
      )
    );
  }

  function removeFromCart(bookId) {
    setItems((prev) => prev.filter((i) => i.book.id !== bookId));
  }

  function clearCart() {
    setItems([]);
  }

  const totalItems = items.reduce((sum, i) => sum + i.quantity, 0);
  const totalPrice = items.reduce((sum, i) => sum + Number(i.book.price) * i.quantity, 0);

  return (
    <CartContext.Provider
      value={{
        items,
        totalItems,
        totalPrice,
        toast,
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  return useContext(CartContext);
}
