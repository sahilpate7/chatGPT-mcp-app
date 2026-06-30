import { algoliasearch } from "algoliasearch";
import { Book } from "./types.js";

// Mock book database for fallback testing
const MOCK_BOOKS: Book[] = [
  {
    id: "mock-1",
    name: "Harry Potter and the Sorcerer's Stone",
    authors: ["J.K. Rowling"],
    edition: "Special Anniversary Edition",
    image: "https://images.unsplash.com/photo-1544947950-fa07a98d237f?auto=format&fit=crop&w=400&q=80",
    format: ["Hardcover", "Paperback", "E-Book", "Audiobook"],
    numberOfOptions: 4,
    productUrl: "https://example.com/books/harry-potter-1",
    isbn: "9780590353427",
    description: "The classic story of Harry Potter, a young wizard who discovers his magical heritage on his eleventh birthday.",
    price: "$14.99",
    rating: 4.9
  },
  {
    id: "mock-2",
    name: "Harry Potter and the Deathly Hallows",
    authors: ["J.K. Rowling"],
    edition: "First Edition",
    image: "https://images.unsplash.com/photo-1506880018603-83d5b814b5a6?auto=format&fit=crop&w=400&q=80",
    format: ["Hardcover", "Paperback", "Audiobook"],
    numberOfOptions: 3,
    productUrl: "https://example.com/books/harry-potter-7",
    isbn: "9780545010221",
    description: "The seventh and final novel in the Harry Potter series, detailing the final confrontation with Lord Voldemort.",
    price: "$19.99",
    rating: 4.8
  },
  {
    id: "mock-3",
    name: "Clean Code: A Handbook of Agile Software Craftsmanship",
    authors: ["Robert C. Martin"],
    edition: "1st Edition",
    image: "https://images.unsplash.com/photo-1532012197267-da84d127e765?auto=format&fit=crop&w=400&q=80",
    format: ["Paperback", "E-Book"],
    numberOfOptions: 2,
    productUrl: "https://example.com/books/clean-code",
    isbn: "9780132350884",
    description: "Even bad code can function. But if code isn't clean, it can bring a development organization to its knees. Learn how to write good code.",
    price: "$34.99",
    rating: 4.7
  },
  {
    id: "mock-4",
    name: "The Pragmatic Programmer: Your Journey to Mastery",
    authors: ["Andrew Hunt", "David Thomas"],
    edition: "20th Anniversary Edition",
    image: "https://images.unsplash.com/photo-1512820790803-83ca734da794?auto=format&fit=crop&w=400&q=80",
    format: ["Hardcover", "Paperback", "E-Book"],
    numberOfOptions: 3,
    productUrl: "https://example.com/books/pragmatic-programmer",
    isbn: "9780135957059",
    description: "One of the most significant books on software development, helping generations of programmers construct better software.",
    price: "$39.99",
    rating: 4.9
  },
  {
    id: "mock-5",
    name: "JavaScript: The Good Parts",
    authors: ["Douglas Crockford"],
    edition: "1st Edition",
    image: "https://images.unsplash.com/photo-1589829085413-56de8ae18c73?auto=format&fit=crop&w=400&q=80",
    format: ["Paperback", "E-Book"],
    numberOfOptions: 2,
    productUrl: "https://example.com/books/js-the-good-parts",
    isbn: "9780596517748",
    description: "Discover a beautiful, elegant, highly expressive language hidden inside JavaScript's messy details.",
    price: "$19.95",
    rating: 4.4
  },
  {
    id: "mock-6",
    name: "Design Patterns: Elements of Reusable Object-Oriented Software",
    authors: ["Erich Gamma", "Richard Helm", "Ralph Johnson", "John Vlissides"],
    edition: "1st Edition",
    image: "https://images.unsplash.com/photo-1516979187457-637abb4f9353?auto=format&fit=crop&w=400&q=80",
    format: ["Hardcover", "Paperback", "E-Book"],
    numberOfOptions: 3,
    productUrl: "https://example.com/books/design-patterns",
    isbn: "9780201633610",
    description: "The seminal work describing 23 design patterns to solve common software design problems in object-oriented programming.",
    price: "$49.99",
    rating: 4.8
  },
  {
    id: "mock-7",
    name: "Effective TypeScript: 83 Specific Ways to Improve Your TypeScript",
    authors: ["Dan Vanderkam"],
    edition: "2nd Edition",
    image: "https://images.unsplash.com/photo-1629654297299-c8506221ca97?auto=format&fit=crop&w=400&q=80",
    format: ["Paperback", "E-Book"],
    numberOfOptions: 2,
    productUrl: "https://example.com/books/effective-typescript",
    isbn: "9781492053743",
    description: "TypeScript is a programming language that compiles to JavaScript. Guide your transition from JS to TS with intermediate and advanced advice.",
    price: "$29.99",
    rating: 4.7
  },
  {
    id: "mock-8",
    name: "Rust in Action",
    authors: ["Tim McNamara"],
    edition: "1st Edition",
    image: "https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=400&q=80",
    format: ["Paperback", "E-Book"],
    numberOfOptions: 2,
    productUrl: "https://example.com/books/rust-in-action",
    isbn: "9781617294556",
    description: "Systems programming concepts demystified using the Rust language. Builds memory management, CPU architecture, and operating systems knowledge.",
    price: "$42.99",
    rating: 4.6
  }
];

export async function searchBooks(query: string): Promise<Book[]> {
  const appId = process.env.ALGOLIA_APP_ID;
  const apiKey = process.env.ALGOLIA_API_KEY;
  const indexName = process.env.ALGOLIA_INDEX_NAME;
  const apiEndpoint = process.env.ALGOLIA_API_ENDPOINT;

  // Use Algolia client if environment credentials are present
  if (appId && apiKey && indexName) {
    try {
      console.log(`Querying Algolia index "${indexName}" for: "${query}"`);
      
      let clientOptions = undefined;
      if (apiEndpoint) {
        // Strip out protocol (http/https) and trailing slash if present, then extract host
        const protocol = apiEndpoint.startsWith("http://") ? ("http" as const) : ("https" as const);
        const hostUrl = apiEndpoint.replace(/^https?:\/\//, "").split("/")[0];
        console.log(`Using custom Algolia API endpoint host: ${hostUrl} (${protocol})`);
        clientOptions = {
          hosts: [
            {
              url: hostUrl,
              accept: "readWrite" as const,
              protocol: protocol,
            },
          ],
        };
      }

      const client = algoliasearch(appId, apiKey, clientOptions);
      const response = await client.searchSingleIndex({
        indexName: indexName,
        searchParams: {
          query: query,
          hitsPerPage: 10,
        }
      });

      // Map Algolia hits to standard Book objects
      if (response && response.hits) {
        return response.hits.map((hit: any) => {
          let image = hit.smallThumbnail || hit.image || hit.imageUrl || hit.thumbnail || "https://images.unsplash.com/photo-1543002588-bfa74002ed7e?auto=format&fit=crop&w=400&q=80";
          if (image && image.startsWith("/")) {
            image = `https://www.pearson.com${image}`;
          }

          let authors: string[] = [];
          if (Array.isArray(hit.authors)) {
            authors = hit.authors;
          } else if (typeof hit.authorsAggregated === "string") {
            authors = hit.authorsAggregated.split(",").map((s: string) => s.trim());
          } else if (typeof hit.author === "string") {
            authors = [hit.author];
          } else if (typeof hit.creator === "string") {
            authors = [hit.creator];
          }

          let format: string[] = [];
          if (Array.isArray(hit.subFormats)) {
            format = hit.subFormats;
          } else if (Array.isArray(hit.mainFormats)) {
            format = hit.mainFormats;
          } else if (Array.isArray(hit.subFormatBuckets)) {
            format = hit.subFormatBuckets;
          } else if (typeof hit.format === "string") {
            format = [hit.format];
          }

          let numberOfOptions = typeof hit.availableOptions === "number"
            ? hit.availableOptions
            : (Array.isArray(hit.availableOptions) ? hit.availableOptions.length : 1);

          let priceVal = hit.lowestDiscountedProgramPriceValue ?? hit.lowestProgramPriceValue ?? hit.price;
          let symbol = hit.currencySymbol ?? "$";
          let priceStr = "";
          if (typeof priceVal === "number") {
            priceStr = `${symbol}${priceVal.toFixed(2)}`;
          } else if (typeof priceVal === "string") {
            priceStr = priceVal.startsWith("$") ? priceVal : `${symbol}${priceVal}`;
          } else {
            priceStr = "N/A";
          }

          let isbn = "";
          if (Array.isArray(hit.isbn13) && hit.isbn13.length > 0) {
            isbn = hit.isbn13[0];
          } else if (typeof hit.isbn === "string") {
            isbn = hit.isbn;
          }

          return {
            id: hit.objectID || hit.id || String(Math.random()),
            name: hit.name || hit.title || "Untitled Book",
            image,
            edition: hit.programEdition || hit.edition || (hit.programEditionNumber ? `${hit.programEditionNumber}th` : "1st Edition"),
            authors,
            format,
            numberOfOptions,
            price: priceStr,
            productUrl: hit.url || hit.productLink || hit.primaryIsbnUrl || "https://example.com/books",
            isbn,
            description: hit.description || hit.summary || "",
            rating: hit.rating ? Number(hit.rating) : undefined
          };
        });
      }
    } catch (error) {
      console.error("Algolia search failed, falling back to mock database:", error);
    }
  }

  // Local mock search logic
  console.log(`Querying mock book database for: "${query}"`);
  const normalizedQuery = query.toLowerCase().trim();
  
  if (!normalizedQuery) {
    return MOCK_BOOKS; // return all books if empty search
  }

  return MOCK_BOOKS.filter(book => 
    book.name.toLowerCase().includes(normalizedQuery) ||
    book.authors.some(a => a.toLowerCase().includes(normalizedQuery)) ||
    (book.description && book.description.toLowerCase().includes(normalizedQuery))
  );
}
