import React from "react";
import { Book } from "../services/mcpClient.js";

interface ProductCardProps {
  book: Book;
}

export const ProductCard: React.FC<ProductCardProps> = ({ book }) => {
  return (
    <div className="product-card animate-fade-in">
      <div className="product-image-container">
        <img
          src={book.image}
          alt={book.name}
          className="product-image"
          loading="lazy"
        />
        {book.edition && (
          <span className="product-badge">{book.edition}</span>
        )}
      </div>
      
      <div className="product-content">
        <div className="product-header">
          <h3 className="product-name" title={book.name}>
            {book.name}
          </h3>
          <span className="product-author">by {book.authors ? book.authors.join(", ") : "Unknown Author"}</span>
        </div>
        
        {book.description && (
          <p style={{
            fontSize: "0.825rem",
            color: "var(--text-secondary)",
            display: "-webkit-box",
            WebkitLineClamp: 2,
            WebkitBoxOrient: "vertical",
            overflow: "hidden",
            margin: "0.25rem 0",
            lineHeight: "1.4",
            height: "2.8em"
          }}>
            {book.description}
          </p>
        )}
        
        <div className="product-details" style={{ display: "flex", flexDirection: "column", alignItems: "flex-start", gap: "0.35rem", fontSize: "0.8rem", color: "var(--text-secondary)" }}>
          {book.isbn && (
            <div style={{ display: "flex", alignItems: "center", gap: "0.25rem" }}>
              <span style={{ fontWeight: 600, color: "var(--text-muted)", fontSize: "0.75rem" }}>ISBN:</span>
              <span style={{ fontFamily: "monospace", fontSize: "0.75rem" }}>{book.isbn}</span>
            </div>
          )}
          <div style={{ display: "flex", justifyContent: "space-between", width: "100%", alignItems: "center" }}>
            {book.numberOfOptions !== undefined && (
              <span style={{ color: "var(--accent-secondary)", fontWeight: 500, fontSize: "0.75rem" }}>
                {book.numberOfOptions} format option{book.numberOfOptions === 1 ? "" : "s"}
              </span>
            )}
            {book.rating && (
              <div className="product-rating" style={{ display: "flex", alignItems: "center", gap: "0.25rem" }}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
                  <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
                </svg>
                <span>{book.rating.toFixed(1)}</span>
              </div>
            )}
          </div>
        </div>
        
        {book.format && book.format.length > 0 && (
          <div style={{ display: "flex", flexDirection: "column", gap: "0.25rem" }}>
            <span className="product-options-label">Available Formats:</span>
            <div className="product-options-tags">
              {book.format.map((option, idx) => (
                <span key={idx} className="option-tag">
                  {option}
                </span>
              ))}
            </div>
          </div>
        )}
        
        <div className="product-footer">
          <span className="product-price">{book.price || "Buy Now"}</span>
          <a
            href={book.productUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="product-link-btn"
          >
            <span>View Details</span>
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <line x1="7" y1="17" x2="17" y2="7"></line>
              <polyline points="7 7 17 7 17 17"></polyline>
            </svg>
          </a>
        </div>
      </div>
    </div>
  );
};
