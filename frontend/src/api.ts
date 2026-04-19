type RetrievalMode = "keyword" | "semantic" | "hybrid";

export interface DocumentInfo {
  doc_id: string;
  filename: string;
  created_at: string;
  ingested: boolean;
  chunk_count: number;
}

export interface SearchResult {
  doc_id: string;
  chunk_id: string;
  score: number;
  snippet: string;
  mode: RetrievalMode;
}

export interface SearchResponse {
  query: string;
  mode: RetrievalMode;
  results: SearchResult[];
}

export interface Citation {
  doc_id: string;
  chunk_id: string;
  snippet: string;
}

export interface AskResponse {
  question: string;
  mode: RetrievalMode;
  answer: string;
  citations: Citation[];
}

const API_BASE =
  (import.meta as any).env?.VITE_API_BASE ?? "http://localhost:8000/api";

async function handleApiResponse<T>(response: Response): Promise<T> {
  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(errorText || `API error: ${response.status}`);
  }
  return response.json();
}

export async function listDocuments(): Promise<{ documents: DocumentInfo[] }> {
  const response = await fetch(`${API_BASE}/documents`);
  return handleApiResponse(response);
}

export async function uploadDocument(
  file: File
): Promise<{ doc_id: string }> {
  const formData = new FormData();
  formData.append("file", file);

  const response = await fetch(`${API_BASE}/documents`, {
    method: "POST",
    body: formData,
  });
  return handleApiResponse(response);
}

export async function ingestDocument(
  docId: string
): Promise<{ doc_id: string; chunks_indexed: number }> {
  const response = await fetch(`${API_BASE}/documents/${docId}/ingest`, {
    method: "POST",
  });
  return handleApiResponse(response);
}

export async function search(
  query: string,
  mode: RetrievalMode = "hybrid",
  top_k: number = 10
): Promise<SearchResponse> {
  const response = await fetch(`${API_BASE}/search`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ query, mode, top_k }),
  });
  return handleApiResponse(response);
}

export async function ask(
  question: string,
  mode: RetrievalMode = "hybrid",
  top_k: number = 6
): Promise<AskResponse> {
  const response = await fetch(`${API_BASE}/ask`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ question, mode, top_k }),
  });
  return handleApiResponse(response);
}