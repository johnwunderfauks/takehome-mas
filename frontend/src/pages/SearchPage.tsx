import React, { useState } from "react";
import { search, SearchResult, type RetrievalMode } from "../api";

type SearchMode = RetrievalMode;

interface SearchState {
  query: string;
  mode: SearchMode;
  results: SearchResult[];
  isLoading: boolean;
  error: string | null;
  hasSearched: boolean;
}

const RETRIEVAL_MODES: { mode: SearchMode; label: string; description: string }[] = [
  { mode: "keyword", label: "Keyword (BM25)", description: "Fast, exact matches" },
  { mode: "semantic", label: "Semantic (Vector)", description: "Meaning-based" },
  { mode: "hybrid", label: "Hybrid (RRF)", description: "Best of both" },
];

export default function SearchPage() {
  const [state, setState] = useState<SearchState>({
    query: "",
    mode: "hybrid",
    results: [],
    isLoading: false,
    error: null,
    hasSearched: false,
  });

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!state.query.trim()) return;

    setState((s) => ({ ...s, isLoading: true, error: null }));

    try {
      const response = await search(state.query, state.mode, 10);
      setState((s) => ({
        ...s,
        results: response.results,
        hasSearched: true,
        isLoading: false,
      }));
    } catch (err) {
      setState((s) => ({
        ...s,
        error: `Search failed: ${err instanceof Error ? err.message : "Unknown error"}`,
        isLoading: false,
      }));
    }
  };

  return (
    <div style={{ maxWidth: 1000, margin: "0 auto", padding: "0 20px" }}>
      <div style={{ backgroundColor: "white", borderRadius: 8, padding: 24, boxShadow: "0 1px 3px rgba(0,0,0,0.1)" }}>
        <h2 style={{ marginTop: 0, marginBottom: 24, fontSize: 20, fontWeight: 600 }}>
          Search Documents
        </h2>

        {/* Search Form */}
        <form onSubmit={handleSearch} style={{ marginBottom: 24 }}>
          {/* Query Input */}
          <div style={{ marginBottom: 16 }}>
            <label
              htmlFor="query-input"
              style={{
                display: "block",
                marginBottom: 8,
                fontSize: 14,
                fontWeight: 500,
                color: "#333",
              }}
            >
              Query
            </label>
            <input
              id="query-input"
              type="text"
              value={state.query}
              onChange={(e) =>
                setState((s) => ({ ...s, query: e.target.value, error: null }))
              }
              placeholder="Enter your search query..."
              style={{
                width: "100%",
                padding: "10px 12px",
                fontSize: 14,
                border: "1px solid #ddd",
                borderRadius: 6,
                fontFamily: "inherit",
                boxSizing: "border-box",
              }}
              disabled={state.isLoading}
            />
          </div>

          {/* Mode Selector */}
          <div style={{ marginBottom: 20 }}>
            <label
              style={{
                display: "block",
                marginBottom: 8,
                fontSize: 14,
                fontWeight: 500,
                color: "#333",
              }}
            >
              Retrieval Mode
            </label>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              {RETRIEVAL_MODES.map(({ mode, label, description }) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => setState((s) => ({ ...s, mode }))}
                  style={{
                    padding: "8px 12px",
                    fontSize: 13,
                    border: state.mode === mode ? "2px solid #007bff" : "1px solid #ddd",
                    backgroundColor: state.mode === mode ? "#e3f2fd" : "white",
                    color: state.mode === mode ? "#007bff" : "#666",
                    borderRadius: 6,
                    cursor: "pointer",
                    fontWeight: state.mode === mode ? 600 : 400,
                    transition: "all 0.2s ease",
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "flex-start",
                  }}
                  disabled={state.isLoading}
                >
                  <div>{label}</div>
                  <div style={{ fontSize: 11, opacity: 0.7, marginTop: 2 }}>
                    {description}
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Search Button */}
          <button
            type="submit"
            disabled={!state.query.trim() || state.isLoading}
            style={{
              padding: "10px 20px",
              fontSize: 14,
              fontWeight: 600,
              backgroundColor: "#007bff",
              color: "white",
              border: "none",
              borderRadius: 6,
              cursor: state.isLoading ? "not-allowed" : "pointer",
              opacity: !state.query.trim() || state.isLoading ? 0.6 : 1,
              transition: "opacity 0.2s ease",
            }}
          >
            {state.isLoading ? "Searching..." : "Search"}
          </button>
        </form>

        {/* Error Message */}
        {state.error && (
          <div
            style={{
              backgroundColor: "#fee",
              border: "1px solid #fcc",
              color: "#c33",
              padding: 12,
              borderRadius: 6,
              marginBottom: 16,
              fontSize: 13,
            }}
          >
            {state.error}
          </div>
        )}

        {/* Results */}
        {state.hasSearched && (
          <div>
            <h3
              style={{
                marginTop: 24,
                marginBottom: 16,
                fontSize: 14,
                fontWeight: 600,
                color: "#666",
              }}
            >
              Results ({state.results.length})
            </h3>

            {state.results.length === 0 ? (
              <p style={{ color: "#999", fontSize: 14 }}>
                No results found. Try a different query or retrieval mode.
              </p>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                {state.results.map((result, index) => (
                  <div
                    key={`${result.doc_id}-${result.chunk_id}`}
                    style={{
                      border: "1px solid #e0e0e0",
                      borderRadius: 6,
                      padding: 12,
                      backgroundColor: "#fafafa",
                      transition: "background-color 0.2s ease",
                    }}
                    onMouseEnter={(e) =>
                      (e.currentTarget.style.backgroundColor = "#f0f0f0")
                    }
                    onMouseLeave={(e) =>
                      (e.currentTarget.style.backgroundColor = "#fafafa")
                    }
                  >
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "flex-start",
                        marginBottom: 8,
                      }}
                    >
                      <div>
                        <div
                          style={{
                            fontSize: 12,
                            fontWeight: 600,
                            color: "#007bff",
                            marginBottom: 2,
                          }}
                        >
                          #{index + 1} • {result.doc_id}
                        </div>
                        <div
                          style={{
                            fontSize: 11,
                            color: "#999",
                            fontFamily: "monospace",
                          }}
                        >
                          Chunk: {result.chunk_id}
                        </div>
                      </div>
                      <div
                        style={{
                          fontSize: 12,
                          fontWeight: 600,
                          color: "#666",
                          backgroundColor: "white",
                          padding: "4px 8px",
                          borderRadius: 4,
                        }}
                      >
                        Score: {result.score.toFixed(3)}
                      </div>
                    </div>
                    <p
                      style={{
                        margin: 0,
                        fontSize: 13,
                        lineHeight: 1.5,
                        color: "#333",
                      }}
                    >
                      {result.snippet}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {!state.hasSearched && (
          <div
            style={{
              textAlign: "center",
              padding: "40px 20px",
              color: "#999",
              fontSize: 14,
            }}
          >
            Enter a query and click Search to get started.
          </div>
        )}
      </div>
    </div>
  );
}
