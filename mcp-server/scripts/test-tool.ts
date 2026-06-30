import { searchBooks } from "../src/algolia.js";
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";

// Load dotenv from mcp-server root
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.join(__dirname, "../.env") });

async function run() {
  const query = process.argv.slice(2).join(" ");
  
  if (!query) {
    console.error("Error: Please provide a search query.");
    console.log("Usage: npm run test-tool -- \"<search_query>\"");
    console.log("Example: npm run test-tool -- \"harry potter\"");
    process.exit(1);
  }

  console.log(`\x1b[36m[MCP Tester]\x1b[0m Simulating MCP 'search_products' tool call for query: "${query}"\n`);

  try {
    const startTime = Date.now();
    const books = await searchBooks(query);
    const endTime = Date.now();

    // Replicate the exact JSON-RPC tool response format
    const mcpResponse = {
      jsonrpc: "2.0",
      id: 1,
      result: {
        content: [
          {
            type: "text",
            text: JSON.stringify(books, null, 2)
          }
        ]
      }
    };

    console.log("\x1b[32m[SUCCESS]\x1b[0m Response received in " + (endTime - startTime) + "ms:");
    console.log("\n------------------------------------------------------------");
    console.log(JSON.stringify(mcpResponse, null, 2));
    console.log("------------------------------------------------------------");
    console.log(`\nFound ${books.length} book(s) matching your query.`);
  } catch (error: any) {
    console.error("\x1b[31m[ERROR]\x1b[0m Tool execution failed:");
    console.error(error.message || error);
    process.exit(1);
  }
}

run();
