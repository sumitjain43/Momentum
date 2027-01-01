export function chunkText(content, size = 1200, overlap = 120) {
  const text = String(content || "").trim();
  if (!text) return [];
  const chunks = []; let offset = 0;
  while (offset < text.length) {
    const value = text.slice(offset, offset + size).trim();
    if (value) chunks.push({ content: value, offset });
    if (offset + size >= text.length) break;
    offset += size - overlap;
  }
  return chunks;
}

export function searchChunkScore(query, content) {
  const terms = String(query || "").toLowerCase().split(/\s+/).map((term) => term.replace(/[^a-z0-9áéíóúñ]+/gi, "")).filter((term) => term.length > 1);
  if (!terms.length) return 0;
  const haystack = String(content || "").toLowerCase();
  return terms.reduce((score, term) => score + (haystack.includes(term) ? 1 : 0), 0) / terms.length;
}

export function groundedResponse(query, matches) {
  if (!matches.length) return { answer: "Not enough evidence in the authorized knowledge sources.", confidence: 0, citations: [] };
  return {
    answer: `Evidence found in ${matches.length} authorized source${matches.length === 1 ? "" : "s"}. Review the cited excerpts before acting.`,
    confidence: Math.min(1, matches[0].score),
    citations: matches.map((match) => ({ sourceId: String(match.document._id), title: match.document.title, url: match.document.sourceUrl || null, sourceDate: match.document.sourceDate || null, excerpt: match.chunk.content, offset: match.chunk.offset }))
  };
}
