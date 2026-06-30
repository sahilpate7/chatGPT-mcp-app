export interface Book {
  id: string;
  name: string;
  image: string;
  edition: string;
  authors: string[];
  format: string[];
  numberOfOptions: number;
  price: string;
  productUrl: string;
  isbn: string;
  description?: string;
  rating?: number;
}
