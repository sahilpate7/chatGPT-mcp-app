import React, { useState } from "react";

interface RawJsonViewProps {
  apiData: any;
  mcpLogs: { request: object; response: object } | null;
}

type TabType = "api" | "mcp-req" | "mcp-res";

export const RawJsonView: React.FC<RawJsonViewProps> = ({ apiData, mcpLogs }) => {
  const [activeTab, setActiveTab] = useState<TabType>("api");

  const getDisplayContent = () => {
    if (activeTab === "api") {
      return apiData ? JSON.stringify(apiData, null, 2) : "// No search performed yet. Perform a search to see the API response.";
    }
    if (activeTab === "mcp-req") {
      return mcpLogs ? JSON.stringify(mcpLogs.request, null, 2) : "// Perform a search to view simulated MCP client request.";
    }
    if (activeTab === "mcp-res") {
      return mcpLogs ? JSON.stringify(mcpLogs.response, null, 2) : "// Perform a search to view simulated MCP server response.";
    }
    return "";
  };

  return (
    <div className="inspect-panel">
      <div className="inspect-header">
        <h2 className="inspect-title">
          <span>⚙️</span> Inspector Panel
        </h2>
        <div className="inspect-tabs">
          <button
            className={`inspect-tab ${activeTab === "api" ? "active" : ""}`}
            onClick={() => setActiveTab("api")}
          >
            Direct API
          </button>
          <button
            className={`inspect-tab ${activeTab === "mcp-req" ? "active" : ""}`}
            onClick={() => setActiveTab("mcp-req")}
            disabled={!mcpLogs}
          >
            MCP Request
          </button>
          <button
            className={`inspect-tab ${activeTab === "mcp-res" ? "active" : ""}`}
            onClick={() => setActiveTab("mcp-res")}
            disabled={!mcpLogs}
          >
            MCP Response
          </button>
        </div>
      </div>
      
      <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
        <p style={{ fontSize: "0.85rem", color: "var(--text-secondary)" }}>
          {activeTab === "api" && "The raw HTTP response returned by the backend service (/api/search)."}
          {activeTab === "mcp-req" && "The simulated JSON-RPC request sent by ChatGPT to call the tool."}
          {activeTab === "mcp-res" && "The JSON-RPC output that the MCP Server sends back to ChatGPT."}
        </p>
        <pre className="json-pre-wrapper">
          <code>{getDisplayContent()}</code>
        </pre>
      </div>
    </div>
  );
};
