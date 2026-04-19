# Technical Design Notes

## Chunking Strategy

Choice: Paragraph-Aware Sliding Window (900 chars, 120-char overlap)

Why: Splits on paragraph boundaries before combining, preserving semantic structure. Essential for PDFs which have arbitrary line breaks. The 120-char overlap prevents context loss at chunk boundaries. Alternative of sentence-based chunking fragments too aggressively for policy documents; token-based approaches require external dependencies.

Config: `services/rag.py:chunk_text()` — tunable chunk size and overlap.

---

## Hybrid Merge (RRF)

Method: Reciprocal Rank Fusion

Score each mode independently: `score = 1/(60 + rank + 1)` (k=60 is standard). Fetch top-30 from keyword (Elasticsearch BM25) and top-30 from semantic (Redis Vector cosine). Merge by chunk_id—if chunk appears in both, add scores; otherwise use single score. Sort by fused score, return top-k.

Why RRF: No training required, rank-based (handles heterogeneous score scales), proven in IR literature. Example: keyword misses "enforcement system" but semantic catches it; fusion recovers both keyword exact matches AND semantic paraphrases.

---

## Next Improvements (3 Easiest)

1. Caching & incremental indexing (low effort, high ROI) — Skip duplicate chunks on re-ingest; 10–100x speedup.

2. Query expansion (medium effort) — Expand query with semantic synonyms before search; improves paraphrase coverage.

3. Smart semantic boundaries (medium effort) — Use embedding similarity to detect hard section breaks; prevents splitting across logical boundaries.
