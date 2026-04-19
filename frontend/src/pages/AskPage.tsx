import React, { useState } from "react";
import { ask, Citation, type RetrievalMode } from "../api";

type AskMode = RetrievalMode;

interface AskState {
  question: string;
  mode: AskMode;
  answer: string | null;
  citations: Citation[];
  isLoading: boolean;
  error: string | null;
  hasAsked: boolean;
}

const RETRIEVAL_MODES: { mode: AskMode; label: string; description: string }[] = [
  { mode: "keyword", label: "Keyword (BM25)", description: "Fast, exact matches" },
  { mode: "semantic", label: "Semantic (Vector)", description: "Meaning-based" },
  { mode: "hybrid", label: "Hybrid (RRF)", description: "Best of both" },
];

export default function AskPage() {
  const [state, setState] = useState<AskState>({
    question: "",
    mode: "hybrid",
    answer: null,
    citations: [],
    isLoading: false,
    error: null,
    hasAsked: false,
  });

  const [expandedCitation, setExpandedCitation] = useState<number | null>(null);

  const handleAsk = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!state.question.trim()) return;

    setState((s) => ({ ...s, isLoading: true, error: null }));

    try {
      const response = await ask(state.question, state.mode, 6);
      setState((s) => ({
        ...s,
        answer: response.answer,
        citations: response.citations,
        hasAsked: true,
        isLoading: false,
      }));
    } catch (err) {
      setState((s) => ({
        ...s,
        error: `Failed to get answer: ${err instanceof Error ? err.message : "Unknown error"}`,
        isLoading: false,
      }));
    }
  };

  return (
    <div style={{ maxWidth: 1000, margin: "0 auto", padding: "0 20px" }}>
      <div style={{ backgroundColor: "white", borderRadius: 8, padding: 24, boxShadow: "0 1px 3px rgba(0,0,0,0.1)" }}>
        <h2 style={{ marginTop: 0, marginBottom: 24, fontSize: 20, fontWeight: 600 }}>
          Ask a Question
        </h2>

        {/* Question Form */}
        <form onSubmit={handleAsk} style={{ marginBottom: 24 }}>
          {/* Question Input */}
          <div style={{ marginBottom: 16 }}>
            <label
              htmlFor="question-input"
              style={{
                display: "block",
                marginBottom: 8,
                fontSize: 14,
                fontWeight: 500,
                color: "#333",
              }}
            >
              Question
            </label>
            <textarea
              id="question-input"
              value={state.question}
              onChange={(e) =>
                setState((s) => ({
                  ...s,
                  question: e.target.value,
                  error: null,
                }))
              }
              placeholder="Ask a question about the documents..."
              rows={3}
              style={{
                width: "100%",
                padding: "10px 12px",
                fontSize: 14,
                border: "1px solid #ddd",
                borderRadius: 6,
                fontFamily: "inherit",
                boxSizing: "border-box",
                resize: "vertical",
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

          {/* Ask Button */}
          <button
            type="submit"
            disabled={!state.question.trim() || state.isLoading}
            style={{
              padding: "10px 20px",
              fontSize: 14,
              fontWeight: 600,
              backgroundColor: "#007bff",
              color: "white",
              border: "none",
              borderRadius: 6,
              cursor: state.isLoading ? "not-allowed" : "pointer",
              opacity: !state.question.trim() || state.isLoading ? 0.6 : 1,
              transition: "opacity 0.2s ease",
            }}
          >
            {state.isLoading ? "Getting answer..." : "Ask"}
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

        {/* Answer Section */}
        {state.hasAsked && state.answer && (
          <div>
            {/* Answer */}
            <div
              style={{
                backgroundColor: "#f0f8ff",
                border: "1px solid #cce5ff",
                borderRadius: 6,
                padding: 16,
                marginBottom: 24,
              }}
            >
              <h3
                style={{
                  marginTop: 0,
                  marginBottom: 12,
                  fontSize: 14,
                  fontWeight: 600,
                  color: "#0052a3",
                }}
              >
                Answer
              </h3>
              <p
                style={{
                  margin: 0,
                  fontSize: 14,
                  lineHeight: 1.6,
                  color: "#333",
                  whiteSpace: "pre-wrap",
                }}
              >
                {state.answer}
              </p>
            </div>

            {/* Citations */}
            <div>
              <h3
                style={{
                  marginTop: 0,
                  marginBottom: 12,
                  fontSize: 14,
                  fontWeight: 600,
                  color: "#333",
                }}
              >
                Citations ({state.citations.length})
              </h3>

              {state.citations.length === 0 ? (
                <p style={{ color: "#999", fontSize: 13 }}>
                  No citations available for this answer.
                </p>
              ) : (
                <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                  {state.citations.map((citation, index) => (
                    <div
                      key={`${citation.doc_id}-${citation.chunk_id}`}
                      style={{
                        border: "1px solid #e0e0e0",
                        borderRadius: 6,
                        overflow: "hidden",
                      }}
                    >
                      {/* Citation Header (Clickable) */}
                      <button
                        onClick={() =>
                          setExpandedCitation(
                            expandedCitation === index ? null : index
                          )
                        }
                        style={{
                          width: "100%",
                          padding: "12px",
                          backgroundColor:
                            expandedCitation === index ? "#f5f5f5" : "#fafafa",
                          border: "none",
                          cursor: "pointer",
                          textAlign: "left",
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "center",
                          transition: "background-color 0.2s ease",
                        }}
                        onMouseEnter={(e) =>
                          (e.currentTarget.style.backgroundColor = "#f0f0f0")
                        }
                        onMouseLeave={(e) =>
                          (e.currentTarget.style.backgroundColor =
                            expandedCitation === index ? "#f5f5f5" : "#fafafa")
                        }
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
                            Citation {index + 1}
                          </div>
                          <div
                            style={{
                              fontSize: 11,
                              color: "#666",
                              fontFamily: "monospace",
                            }}
                          >
                            {citation.doc_id} • Chunk {citation.chunk_id}
                          </div>
                        </div>
                        <div
                          style={{
                            fontSize: 16,
                            color: "#999",
                            userSelect: "none",
                          }}
                        >
                          {expandedCitation === index ? "▼" : "▶"}
                        </div>
                      </button>

                      {/* Citation Snippet (Expandable) */}
                      {expandedCitation === index && (
                        <div
                          style={{
                            backgroundColor: "white",
                            borderTop: "1px solid #e0e0e0",
                            padding: 12,
                          }}
                        >
                          <p
                            style={{
                              margin: 0,
                              fontSize: 13,
                              lineHeight: 1.5,
                              color: "#333",
                              whiteSpace: "pre-wrap",
                              wordBreak: "break-word",
                            }}
                          >
                            {citation.snippet}
                          </p>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {!state.hasAsked && (
          <div
            style={{
              textAlign: "center",
              padding: "40px 20px",
              color: "#999",
              fontSize: 14,
            }}
          >
            Ask a question about the documents to get started.
          </div>
        )}
      </div>
    </div>
  );
}
