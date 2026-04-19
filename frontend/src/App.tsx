import React, { useState } from "react";
import UploadPage from "./pages/UploadPage";
import SearchPage from "./pages/SearchPage";
import AskPage from "./pages/AskPage";

type Page = "upload" | "search" | "ask";

const TAB_CONFIG: Record<Page, { label: string; icon: string }> = {
  upload: { label: "Upload & Ingest", icon: "📁" },
  search: { label: "Search", icon: "🔍" },
  ask: { label: "Ask", icon: "❓" },
};

export default function App() {
  const [currentPage, setCurrentPage] = useState<Page>("upload");

  return (
    <div style={{ minHeight: "100vh", backgroundColor: "#f5f5f5" }}>
      {/* Navigation Bar */}
      <nav
        style={{
          backgroundColor: "#ffffff",
          borderBottom: "1px solid #e0e0e0",
          boxShadow: "0 2px 4px rgba(0,0,0,0.05)",
        }}
      >
        <div style={{ maxWidth: 1000, margin: "0 auto", padding: "0 20px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 32 }}>
            <h1 style={{ margin: "20px 0", fontSize: 24, fontWeight: 600 }}>
              📚 Doc Q&A
            </h1>
            <div style={{ display: "flex", gap: 4 }}>
              {(Object.entries(TAB_CONFIG) as [Page, typeof TAB_CONFIG[Page]][]).map(
                ([page, { label, icon }]) => (
                  <button
                    key={page}
                    onClick={() => setCurrentPage(page)}
                    style={{
                      padding: "12px 16px",
                      backgroundColor:
                        currentPage === page ? "#007bff" : "transparent",
                      color: currentPage === page ? "white" : "#666",
                      border: "none",
                      cursor: "pointer",
                      fontSize: 14,
                      fontWeight: 500,
                      borderRadius: 6,
                      transition: "all 0.2s ease",
                    }}
                  >
                    {icon} {label}
                  </button>
                )
              )}
            </div>
          </div>
        </div>
      </nav>

      {/* Page Content */}
      <div style={{ padding: "20px 0" }}>
        {currentPage === "upload" && <UploadPage />}
        {currentPage === "search" && <SearchPage />}
        {currentPage === "ask" && <AskPage />}
      </div>
    </div>
  );
}