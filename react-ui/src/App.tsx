import { useState, useEffect } from "react";
import { SearchBar } from "./components/SearchBar.tsx";
import { ProductGrid } from "./components/ProductGrid.tsx";
import { RawJsonView } from "./components/RawJsonView.tsx";
import { fetchBooks, pingBackend, generateMcpLogs, Book } from "./services/mcpClient.ts";

function App() {
  const [books, setBooks] = useState<Book[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);
  const [isServerOnline, setIsServerOnline] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isWidgetMode, setIsWidgetMode] = useState(false);
  
  // Debug values for JSON inspection
  const [apiData, setApiData] = useState<any>(null);
  const [mcpLogs, setMcpLogs] = useState<{ request: object; response: object } | null>(null);

  // Listen for MCP/OpenAI widget events
  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      // Check if message is from parent
      if (event.source !== window.parent) return;

      const message = event.data;
      console.log("Widget received message:", message);
      
      if (message?.method === "ui/notifications/tool-result") {
        try {
          let resultText = "";
          
          // 1. Check standard message.params.content[0].text
          if (message.params?.content?.[0]?.text) {
            resultText = message.params.content[0].text;
          }
          // 2. Check message.params.structuredContent
          else if (message.params?.structuredContent) {
            const struct = message.params.structuredContent;
            if (Array.isArray(struct)) {
              setBooks(struct);
              setIsWidgetMode(true);
              setHasSearched(true);
              return;
            }
            if (typeof struct === "string") {
              resultText = struct;
            } else {
              resultText = JSON.stringify(struct);
            }
          }
          // 3. Check fallback result.content
          else if (message.params?.result?.content?.[0]?.text) {
            resultText = message.params.result.content[0].text;
          }
          
          if (resultText) {
            const booksData = JSON.parse(resultText);
            if (Array.isArray(booksData)) {
              setBooks(booksData);
              setIsWidgetMode(true);
              setHasSearched(true);
            } else if (booksData && Array.isArray(booksData.books)) {
              setBooks(booksData.books);
              setIsWidgetMode(true);
              setHasSearched(true);
            }
          }
        } catch (e) {
          console.error("Error parsing tool-result message:", e);
        }
      }
    };

    window.addEventListener("message", handleMessage);

    // Check window.openai for initial tool output
    const checkOpenAiGlobal = () => {
      try {
        const openAiData = (window as any).openai;
        if (openAiData?.toolOutput) {
          let outputText = openAiData.toolOutput;
          if (typeof outputText === "object" && outputText.content) {
            outputText = outputText.content[0]?.text;
          }
          if (typeof outputText === "string") {
            const booksData = JSON.parse(outputText);
            if (Array.isArray(booksData)) {
              setBooks(booksData);
              setIsWidgetMode(true);
              setHasSearched(true);
            }
          }
        }
      } catch (e) {
        console.error("Error reading window.openai:", e);
      }
    };

    checkOpenAiGlobal();
    const timeoutId = setTimeout(checkOpenAiGlobal, 500);

    return () => {
      window.removeEventListener("message", handleMessage);
      clearTimeout(timeoutId);
    };
  }, []);

  // Ping backend on component mount
  useEffect(() => {
    const checkConnection = async () => {
      const online = await pingBackend();
      setIsServerOnline(online);
    };
    checkConnection();
    // Re-check every 5 seconds
    const interval = setInterval(checkConnection, 5000);
    return () => clearInterval(interval);
  }, []);

  const handleSearch = async (query: string) => {
    setIsLoading(true);
    setErrorMsg(null);
    try {
      const results = await fetchBooks(query);
      setBooks(results);
      setApiData({ success: true, count: results.length, books: results });
      setMcpLogs(generateMcpLogs(query, results));
      setHasSearched(true);
    } catch (err: any) {
      console.error(err);
      setErrorMsg(err.message || "Failed to search books. Make sure backend is running on port 3000.");
      setApiData({ success: false, error: err.message || err });
      setMcpLogs(null);
    } finally {
      setIsLoading(false);
    }
  };

  const handleTagClick = (tag: string) => {
    handleSearch(tag);
  };

  if (isWidgetMode) {
    return (
      <div className="app-container widget-mode" style={{ padding: "1rem", background: "transparent", minHeight: "auto" }}>
        <ProductGrid books={books} isLoading={isLoading} hasSearched={hasSearched} />
      </div>
    );
  }

  return (
    <div className="app-container">
      {/* Header */}
      <header className="header">
        <div className="header-content">
          <div className="logo-section">
            <span className="logo-icon">📚</span>
            <div>
              <h1 className="logo-text">ChatGPT Book MCP</h1>
              <p style={{ fontSize: "0.75rem", color: "var(--text-muted)", marginTop: "-2px" }}>
                Connector & UI Sandbox
              </p>
            </div>
          </div>
          
          <div className="status-badge">
            <span className={`status-indicator ${isServerOnline ? "online" : "offline"}`}></span>
            <span>Server: {isServerOnline ? "Online" : "Offline"}</span>
          </div>
        </div>
      </header>

      {/* Main Panel Grid */}
      <main className="main-content">
        {/* Left Hand: Sandbox UI Tester */}
        <section className="sandbox-panel">
          <div style={{ display: "flex", flexDirection: "column", gap: "0.25rem" }}>
            <h2 className="sandbox-title">
              <span>🎨</span> Widgets Sandbox
            </h2>
            <p style={{ fontSize: "0.875rem", color: "var(--text-secondary)" }}>
              Test and preview React widgets locally without going to ChatGPT. It simulates how product grids and cards are displayed.
            </p>
          </div>

          <SearchBar onSearch={handleSearch} isLoading={isLoading} />

          {/* Quick Search Tag Recommendations */}
          <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", flexWrap: "wrap" }}>
            <span style={{ fontSize: "0.85rem", color: "var(--text-muted)" }}>Quick search:</span>
            {["Harry Potter", "Clean Code", "JavaScript", "Rust"].map((tag) => (
              <button
                key={tag}
                onClick={() => handleTagClick(tag)}
                disabled={isLoading}
                style={{
                  background: "var(--bg-tertiary)",
                  border: "1px solid var(--border-color)",
                  borderRadius: "20px",
                  padding: "0.25rem 0.75rem",
                  fontSize: "0.8rem",
                  color: "var(--text-secondary)",
                  cursor: "pointer",
                  transition: "var(--transition-fast)"
                }}
                onMouseOver={(e) => {
                  e.currentTarget.style.borderColor = "var(--accent-primary)";
                  e.currentTarget.style.color = "var(--text-primary)";
                }}
                onMouseOut={(e) => {
                  e.currentTarget.style.borderColor = "var(--border-color)";
                  e.currentTarget.style.color = "var(--text-secondary)";
                }}
              >
                {tag}
              </button>
            ))}
          </div>

          {errorMsg && (
            <div style={{
              padding: "1rem",
              backgroundColor: "rgba(239, 68, 68, 0.1)",
              border: "1px solid var(--color-danger)",
              borderRadius: "10px",
              color: "var(--color-danger)",
              fontSize: "0.9rem"
            }}>
              <strong>Error:</strong> {errorMsg}
            </div>
          )}

          <ProductGrid books={books} isLoading={isLoading} hasSearched={hasSearched} />
        </section>

        {/* Right Hand: JSON Inspector */}
        <section>
          <RawJsonView apiData={apiData} mcpLogs={mcpLogs} />
        </section>
      </main>

      {/* Footer */}
      <footer className="footer">
        <p>
          ChatGPT Book MCP Connector • Monorepo Template • Built using TypeScript & React.
        </p>
      </footer>
    </div>
  );
}

export default App;
