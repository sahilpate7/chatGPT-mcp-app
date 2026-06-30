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

const BACKEND_URL = "http://localhost:3000";

export async function fetchBooks(query: string): Promise<Book[]> {
  try {
    const url = new URL(`${BACKEND_URL}/api/search`);
    url.searchParams.append("query", query);
    
    const response = await fetch(url.toString(), {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
      },
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();
    if (data && data.success) {
      return data.books;
    } else {
      throw new Error(data.error || "Failed to search books");
    }
  } catch (error) {
    console.error("Error fetching books:", error);
    throw error;
  }
}

export async function pingBackend(): Promise<boolean> {
  try {
    // Simple fetch to see if server is running
    const response = await fetch(`${BACKEND_URL}/api/health`, {
      method: "GET",
      signal: AbortSignal.timeout(2000), // 2s timeout
    });
    return response.ok;
  } catch {
    return false;
  }
}

/**
 * Simulates a JSON-RPC request and response over MCP for search_products tool.
 * Useful for showing the developer the raw JSON-RPC structure ChatGPT receives.
 */
export function generateMcpLogs(query: string, books: Book[]): { request: object; response: object } {
  const requestPayload = {
    jsonrpc: "2.0",
    method: "tools/call",
    params: {
      name: "search_products",
      arguments: {
        query: query
      }
    },
    id: Math.floor(Math.random() * 1000)
  };

  const responsePayload = {
    jsonrpc: "2.0",
    result: {
      content: [
        {
          type: "text",
          text: JSON.stringify(books, null, 2)
        }
      ]
    },
    id: requestPayload.id
  };

  return {
    request: requestPayload,
    response: responsePayload
  };
}
