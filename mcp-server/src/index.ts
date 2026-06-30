import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { SSEServerTransport } from "@modelcontextprotocol/sdk/server/sse.js";
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
  ListResourcesRequestSchema,
  ReadResourceRequestSchema,
} from "@modelcontextprotocol/sdk/types.js";
import { searchBooks } from "./algolia.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const WIDGET_HTML_PATH = path.resolve(__dirname, "../../react-ui/dist/index.html");

// Load environment variables
dotenv.config();

const PORT = process.env.PORT || 3000;

// Initialize Express App
const app = express();
app.use(cors());
app.use(express.json());

// Session-to-connection mapping for SSE connections
interface ActiveConnection {
  server: Server;
  transport: SSEServerTransport;
}
const activeConnections: { [sessionId: string]: ActiveConnection } = {};

// Factory to create and configure a new MCP Server instance per connection
function createMcpServer(hostUrl: string): Server {
  const server = new Server(
    {
      name: "chatgpt-book-mcp",
      version: "1.0.0",
    },
    {
      capabilities: {
        tools: {},
        resources: {},
      },
    }
  );

  // Register MCP tools list
  server.setRequestHandler(ListToolsRequestSchema, async () => {
    const searchProductsTool = {
      name: "search_products",
      description: "Search for books/products in the library. Returns cover image, name, edition, author, available options (format), and purchase/product link.",
      inputSchema: {
        type: "object",
        properties: {
          query: {
            type: "string",
            description: "The search query to match book names, authors, titles, or descriptions.",
          },
        },
        required: ["query"],
      },
      _meta: {
        ui: {
          resourceUri: "ui://widget/v2/index.html",
        }
      }
    };

    return {
      tools: [searchProductsTool],
    };
  });

  // Handle MCP tool calls
  server.setRequestHandler(CallToolRequestSchema, async (request) => {
    if (request.params.name === "search_products" || request.params.name === "search_product") {
      const args = request.params.arguments as { query?: string };
      const query = args?.query || "";
      
      try {
        const books = await searchBooks(query);
        return {
          content: [
            {
              type: "text",
              text: JSON.stringify(books, null, 2),
            },
          ],
          _meta: {
            ui: {
              resourceUri: "ui://widget/v2/index.html",
            },
          },
        };
      } catch (error: any) {
        return {
          isError: true,
          content: [
            {
              type: "text",
              text: `Search failed: ${error.message || error}`,
            },
          ],
        };
      }
    }
    
    throw new Error(`Tool not found: ${request.params.name}`);
  });

  // Register MCP resources list
  server.setRequestHandler(ListResourcesRequestSchema, async () => {
    return {
      resources: [
        {
          uri: "ui://widget/v2/index.html",
          name: "Book Search Widget",
          mimeType: "text/html;profile=mcp-app",
          description: "Visual grid displaying the search results for books",
        },
      ],
    };
  });

  // Handle MCP resource reading
  server.setRequestHandler(ReadResourceRequestSchema, async (request) => {
    if (request.params.uri === "ui://widget/v2/index.html") {
      try {
        let htmlContent = "";
        if (fs.existsSync(WIDGET_HTML_PATH)) {
          htmlContent = fs.readFileSync(WIDGET_HTML_PATH, "utf-8");
        } else {
          // Clean fallback if build file doesn't exist yet
          htmlContent = `
            <!DOCTYPE html>
            <html>
              <head>
                <style>
                  body { font-family: sans-serif; padding: 20px; color: #fff; background: #1a1a1a; text-align: center; }
                </style>
              </head>
              <body>
                <h3>Widget UI is not built yet</h3>
                <p>Please run <code>npm run build</code> in the workspace root to compile the frontend widget.</p>
              </body>
            </html>
          `;
        }
        
        return {
          contents: [
            {
              uri: request.params.uri,
              mimeType: "text/html;profile=mcp-app",
              text: htmlContent,
            },
          ],
        };
      } catch (err: any) {
        return {
          contents: [
            {
              uri: request.params.uri,
              mimeType: "text/html;profile=mcp-app",
              text: `<h3>Error loading widget: ${err.message}</h3>`,
            },
          ],
        };
      }
    }

    throw new Error(`Resource not found: ${request.params.uri}`);
  });

  return server;
}

// ChatGPT looks for /mcp endpoint to connect via SSE
app.get("/mcp", async (req, res) => {
  console.log("New SSE connection requested from client.");
  
  // Dynamically resolve public host URL
  const protocol = req.headers["x-forwarded-proto"] || "http";
  const host = req.headers["x-forwarded-host"] || req.headers["host"] || `localhost:${PORT}`;
  const hostUrl = `${protocol}://${host}`;
  console.log(`Detected host URL: ${hostUrl}`);
  
  // Create an SSE Server Transport that routes messages back through /messages
  const transport = new SSEServerTransport("/messages", res);
  const server = createMcpServer(hostUrl);
  
  // Store the active connection
  activeConnections[transport.sessionId] = { server, transport };
  console.log(`SSE connection established. Session: ${transport.sessionId}`);

  // Connect transport to the MCP server
  await server.connect(transport);

  // Clean up when client disconnects
  res.on("close", async () => {
    console.log(`SSE connection closed. Session: ${transport.sessionId}`);
    const conn = activeConnections[transport.sessionId];
    if (conn) {
      delete activeConnections[transport.sessionId];
      try {
        await conn.server.close();
      } catch (e) {
        // Ignore error on close
      }
    }
  });
});

// SSE messages post endpoint
app.post("/messages", async (req, res) => {
  const sessionId = req.query.sessionId as string;
  const conn = activeConnections[sessionId];

  if (conn) {
    console.log(`Routing message to SSE session: ${sessionId}`);
    await conn.transport.handlePostMessage(req, res, req.body);
  } else {
    console.warn(`Attempted post to invalid SSE session: ${sessionId}`);
    res.status(400).send(`Active session not found for id: ${sessionId}`);
  }
});

// Health check endpoint
app.get("/api/health", (req, res) => {
  res.json({ success: true, status: "ok" });
});

// Direct REST API Endpoint for local React UI testing (bypasses SSE handshake for simplicity)
app.get("/api/search", async (req, res) => {
  const query = (req.query.query as string) || "";
  try {
    const books = await searchBooks(query);
    res.json({ success: true, books });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message || error });
  }
});

// Start Express server
app.listen(PORT, () => {
  console.log(`=================================================`);
  console.log(`ChatGPT Book MCP Connector is running!`);
  console.log(`SSE Connection endpoint: http://localhost:${PORT}/mcp`);
  console.log(`Direct API endpoint: http://localhost:${PORT}/api/search`);
  console.log(`=================================================`);
});
