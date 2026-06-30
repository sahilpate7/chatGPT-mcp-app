import React from "react";
import { Book } from "../services/mcpClient.js";
import { ProductCard } from "./ProductCard.tsx";

interface ProductGridProps {
  books: Book[];
  isLoading: boolean;
  hasSearched: boolean;
}

export const ProductGrid: React.FC<ProductGridProps> = ({ books, isLoading, hasSearched }) => {
  if (isLoading) {
    return (
      <div className="loading-spinner-wrapper">
        <div className="spinner"></div>
      </div>
    );
  }

  if (!hasSearched) {
    return (
      <div className="empty-state animate-fade-in">
        <span className="empty-icon">🔍</span>
        <h3>Ready to search</h3>
        <p>Type a book name, author, or keyword in the search bar above to begin testing the widget grid.</p>
      </div>
    );
  }

  if (books.length === 0) {
    return (
      <div className="empty-state animate-fade-in">
        <span className="empty-icon">📭</span>
        <h3>No products found</h3>
        <p>Your query didn't return any books. Try searching for "Harry Potter" or "Clean Code" or "JavaScript".</p>
      </div>
    );
  }

  return (
    <div className="product-grid">
      {books.map((book) => (
        <ProductCard key={book.id} book={book} />
      ))}
    </div>
  );
};
