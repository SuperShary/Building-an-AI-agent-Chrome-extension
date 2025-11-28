/**
 * agent.js - AI Reasoning Logic Module
 * 
 * This module implements a rule-based AI planner with:
 * - Local semantic search using bag-of-words embeddings and cosine similarity
 * - Local keyword search with word count scoring
 * - Hybrid search combining both approaches
 * - Optional Pinecone fallback stub
 * 
 * Author: Shagun Choudhary
 */

// ============================================================================
// LOCAL KNOWLEDGE BASE - Sample documents for search
// ============================================================================
const LOCAL_DOCUMENTS = [
  {
    id: 1,
    text: "Machine learning is a subset of artificial intelligence that enables systems to learn from data and improve from experience without being explicitly programmed.",
    category: "AI/ML"
  },
  {
    id: 2,
    text: "Neural networks are computing systems inspired by biological neural networks in the brain, consisting of interconnected nodes that process information.",
    category: "AI/ML"
  },
  {
    id: 3,
    text: "Natural language processing allows computers to understand, interpret, and generate human language in a meaningful way.",
    category: "NLP"
  },
  {
    id: 4,
    text: "Deep learning uses multiple layers of neural networks to progressively extract higher-level features from raw input data.",
    category: "AI/ML"
  },
  {
    id: 5,
    text: "Computer vision enables machines to interpret and understand visual information from the world, including images and videos.",
    category: "CV"
  },
  {
    id: 6,
    text: "Reinforcement learning is a type of machine learning where agents learn optimal behaviors through trial and error interactions with an environment.",
    category: "AI/ML"
  },
  {
    id: 7,
    text: "Transfer learning leverages knowledge from pre-trained models to solve new but related problems with less data and training time.",
    category: "AI/ML"
  },
  {
    id: 8,
    text: "Generative AI creates new content including text, images, music, and code by learning patterns from existing data.",
    category: "GenAI"
  },
  {
    id: 9,
    text: "Large language models like GPT and Claude are trained on massive text datasets to understand and generate human-like text.",
    category: "LLM"
  },
  {
    id: 10,
    text: "RAG or Retrieval Augmented Generation combines information retrieval with language models to provide more accurate and contextual responses.",
    category: "LLM"
  },
  {
    id: 11,
    text: "Vector databases store data as mathematical vectors enabling fast similarity searches for AI applications like semantic search.",
    category: "Database"
  },
  {
    id: 12,
    text: "Prompt engineering is the practice of designing effective prompts to get desired outputs from AI language models.",
    category: "LLM"
  },
  {
    id: 13,
    text: "MLOps combines machine learning, DevOps, and data engineering to deploy and maintain ML models in production reliably.",
    category: "MLOps"
  },
  {
    id: 14,
    text: "Embeddings are numerical vector representations of data that capture semantic meaning and relationships.",
    category: "AI/ML"
  },
  {
    id: 15,
    text: "Cosine similarity measures the cosine of the angle between two vectors, commonly used to determine document similarity.",
    category: "Math"
  }
];

// ============================================================================
// VOCABULARY - Build vocabulary from all documents
// ============================================================================

/**
 * Tokenize text into lowercase words, removing punctuation
 * @param {string} text - Input text
 * @returns {string[]} Array of tokens
 */
function tokenize(text) {
  return text.toLowerCase()
    .replace(/[^\w\s]/g, ' ')
    .split(/\s+/)
    .filter(word => word.length > 1);
}

/**
 * Build vocabulary from all documents
 * @returns {Map} Map of word to index
 */
function buildVocabulary() {
  const vocab = new Map();
  let index = 0;
  
  LOCAL_DOCUMENTS.forEach(doc => {
    const tokens = tokenize(doc.text);
    tokens.forEach(token => {
      if (!vocab.has(token)) {
        vocab.set(token, index++);
      }
    });
  });
  
  return vocab;
}

const VOCABULARY = buildVocabulary();
const VOCAB_SIZE = VOCABULARY.size;

// ============================================================================
// EMBEDDING FUNCTIONS - Bag-of-Words Implementation
// ============================================================================

/**
 * Create bag-of-words embedding vector for text
 * @param {string} text - Input text
 * @returns {number[]} Embedding vector
 */
function createEmbedding(text) {
  const vector = new Array(VOCAB_SIZE).fill(0);
  const tokens = tokenize(text);
  
  tokens.forEach(token => {
    if (VOCABULARY.has(token)) {
      const idx = VOCABULARY.get(token);
      vector[idx] += 1;  // Term frequency
    }
  });
  
  return vector;
}

/**
 * Calculate cosine similarity between two vectors
 * @param {number[]} vecA - First vector
 * @param {number[]} vecB - Second vector
 * @returns {number} Cosine similarity score (0.0 - 1.0)
 */
function cosineSimilarity(vecA, vecB) {
  let dotProduct = 0;
  let normA = 0;
  let normB = 0;
  
  for (let i = 0; i < vecA.length; i++) {
    dotProduct += vecA[i] * vecB[i];
    normA += vecA[i] * vecA[i];
    normB += vecB[i] * vecB[i];
  }
  
  normA = Math.sqrt(normA);
  normB = Math.sqrt(normB);
  
  if (normA === 0 || normB === 0) return 0;
  
  return dotProduct / (normA * normB);
}

// Pre-compute document embeddings for efficiency
const DOCUMENT_EMBEDDINGS = LOCAL_DOCUMENTS.map(doc => ({
  id: doc.id,
  text: doc.text,
  embedding: createEmbedding(doc.text)
}));

// ============================================================================
// SEMANTIC SEARCH TOOL
// ============================================================================

/**
 * Perform semantic search using cosine similarity
 * @param {string} query - Search query
 * @param {number} topK - Number of results to return (default: 3)
 * @returns {Object[]} Top-k results with scores
 */
function semanticSearch(query, topK = 3) {
  const queryEmbedding = createEmbedding(query);
  
  const results = DOCUMENT_EMBEDDINGS.map(doc => ({
    id: doc.id,
    text: doc.text,
    score: cosineSimilarity(queryEmbedding, doc.embedding),
    source: "local"
  }));
  
  // Sort by score descending and take top-k
  return results
    .sort((a, b) => b.score - a.score)
    .slice(0, topK)
    .map(r => ({
      ...r,
      score: Math.round(r.score * 100) / 100  // Round to 2 decimals
    }));
}

// ============================================================================
// KEYWORD SEARCH TOOL
// ============================================================================

/**
 * Perform keyword search with word count scoring
 * @param {string} query - Search query
 * @param {number} topK - Number of results to return (default: 3)
 * @returns {Object[]} Top-k results with normalized scores
 */
function keywordSearch(query, topK = 3) {
  const queryTokens = tokenize(query);
  
  const results = LOCAL_DOCUMENTS.map(doc => {
    const docTokens = new Set(tokenize(doc.text));
    let matchCount = 0;
    
    // Count matching query words in document
    queryTokens.forEach(token => {
      if (docTokens.has(token)) {
        matchCount++;
      }
    });
    
    return {
      id: doc.id,
      text: doc.text,
      rawScore: matchCount,
      source: "local"
    };
  });
  
  // Find max score for normalization
  const maxScore = Math.max(...results.map(r => r.rawScore), 1);
  
  // Normalize and sort
  return results
    .map(r => ({
      id: r.id,
      text: r.text,
      score: Math.round((r.rawScore / maxScore) * 100) / 100,
      source: r.source
    }))
    .sort((a, b) => b.score - a.score)
    .slice(0, topK);
}

// ============================================================================
// PINECONE STUB (Optional Fallback)
// ============================================================================

/**
 * Pinecone fallback stub - simulates external vector DB query
 * In production, this would make actual API calls to Pinecone
 * @param {string} query - Search query
 * @returns {Object[]} Simulated Pinecone results
 */
function pineconeStubSearch(query) {
  // Simulate Pinecone response with slightly higher scores
  // In production, this would be: await pinecone.query({ vector, topK: 3 })
  const queryLower = query.toLowerCase();
  
  const stubResults = [
    {
      text: "Advanced AI systems leverage transformer architectures for improved performance in natural language understanding tasks.",
      score: 0.89,
      source: "pinecone"
    },
    {
      text: "Modern machine learning pipelines incorporate automated feature engineering and model selection for optimal results.",
      score: 0.85,
      source: "pinecone"
    },
    {
      text: "Cloud-based AI platforms enable scalable deployment of intelligent applications across global infrastructure.",
      score: 0.82,
      source: "pinecone"
    }
  ];
  
  return stubResults;
}

// ============================================================================
// AI PLANNER - Rule-Based Decision Logic (NOT LLM)
// ============================================================================

/**
 * Analyze query characteristics for planning decisions
 * @param {string} query - User query
 * @returns {Object} Query analysis results
 */
function analyzeQuery(query) {
  const tokens = tokenize(query);
  const wordCount = tokens.length;
  
  // Check for exact word matches in documents
  const allDocTokens = new Set();
  LOCAL_DOCUMENTS.forEach(doc => {
    tokenize(doc.text).forEach(t => allDocTokens.add(t));
  });
  
  const exactMatches = tokens.filter(t => allDocTokens.has(t));
  const exactMatchRatio = exactMatches.length / Math.max(tokens.length, 1);
  
  // Detect question patterns (suggests semantic understanding needed)
  const questionWords = ['what', 'how', 'why', 'when', 'where', 'who', 'which', 'explain', 'describe'];
  const hasQuestionPattern = tokens.some(t => questionWords.includes(t));
  
  // Detect specific technical terms
  const technicalTerms = ['api', 'model', 'algorithm', 'function', 'code', 'system', 'database'];
  const hasTechnicalTerms = tokens.some(t => technicalTerms.includes(t));
  
  return {
    wordCount,
    exactMatchRatio,
    hasQuestionPattern,
    hasTechnicalTerms,
    tokens
  };
}

/**
 * Rule-based AI Planner - Decides which search strategy to use
 * @param {string} query - User query
 * @returns {Object} Planning decision with reasoning
 */
function planSearchStrategy(query) {
  const analysis = analyzeQuery(query);
  let decision = "hybrid";
  let reasoning = [];
  
  reasoning.push(`Query analysis: ${analysis.wordCount} words, ${(analysis.exactMatchRatio * 100).toFixed(0)}% exact match ratio`);
  
  // Rule 1: Long queries (>5 words) benefit from semantic understanding
  if (analysis.wordCount > 5) {
    decision = "semantic_search";
    reasoning.push("Rule 1 triggered: Long query (>5 words) → using semantic search for better context understanding");
  }
  
  // Rule 2: High exact match ratio suggests keyword search is effective
  else if (analysis.exactMatchRatio > 0.7) {
    decision = "keyword_search";
    reasoning.push("Rule 2 triggered: High exact match ratio (>70%) → using keyword search for precise matching");
  }
  
  // Rule 3: Question patterns need semantic understanding
  else if (analysis.hasQuestionPattern) {
    decision = "semantic_search";
    reasoning.push("Rule 3 triggered: Question pattern detected → using semantic search for comprehension");
  }
  
  // Rule 4: Short queries with technical terms → hybrid approach
  else if (analysis.hasTechnicalTerms && analysis.wordCount <= 3) {
    decision = "hybrid";
    reasoning.push("Rule 4 triggered: Short technical query → using hybrid search for comprehensive results");
  }
  
  // Rule 5: Medium length queries with some exact matches → hybrid
  else if (analysis.wordCount >= 3 && analysis.exactMatchRatio > 0.3 && analysis.exactMatchRatio <= 0.7) {
    decision = "hybrid";
    reasoning.push("Rule 5 triggered: Medium query with moderate matches → using hybrid search");
  }
  
  // Default: Use semantic search for general queries
  else {
    decision = "semantic_search";
    reasoning.push("Default rule: Using semantic search for general understanding");
  }
  
  return {
    decision,
    reasoning: reasoning.join(" | "),
    analysis
  };
}

// ============================================================================
// MAIN AGENT EXECUTION
// ============================================================================

/**
 * Execute search query with AI agent orchestration
 * @param {string} query - User query
 * @param {string} mode - Mode: "auto", "semantic", "keyword", "hybrid"
 * @returns {Object} Structured response matching required format
 */
function executeQuery(query, mode = "auto") {
  const startTime = performance.now();
  
  let plannerDecision;
  let reasoning;
  
  // Determine search strategy
  if (mode === "auto") {
    const plan = planSearchStrategy(query);
    plannerDecision = plan.decision;
    reasoning = plan.reasoning;
  } else {
    plannerDecision = mode === "semantic" ? "semantic_search" : 
                      mode === "keyword" ? "keyword_search" : "hybrid";
    reasoning = `Manual mode selected: ${plannerDecision}`;
  }
  
  // Execute searches based on planner decision
  let semanticResults = [];
  let keywordResults = [];
  
  if (plannerDecision === "semantic_search" || plannerDecision === "hybrid") {
    semanticResults = semanticSearch(query);
  }
  
  if (plannerDecision === "keyword_search" || plannerDecision === "hybrid") {
    keywordResults = keywordSearch(query);
  }
  
  // Combine results for hybrid mode
  let allResults = [];
  if (plannerDecision === "hybrid") {
    // Merge and deduplicate results, averaging scores for duplicates
    const resultMap = new Map();
    
    [...semanticResults, ...keywordResults].forEach(r => {
      if (resultMap.has(r.id)) {
        const existing = resultMap.get(r.id);
        existing.score = (existing.score + r.score) / 2;
      } else {
        resultMap.set(r.id, { ...r });
      }
    });
    
    allResults = Array.from(resultMap.values())
      .sort((a, b) => b.score - a.score)
      .slice(0, 3);
  } else if (plannerDecision === "semantic_search") {
    allResults = semanticResults;
  } else {
    allResults = keywordResults;
  }
  
  // Check if fallback is needed (confidence < 0.75)
  let usedFallback = false;
  let bestMatch = allResults[0] || { text: "", score: 0, source: "local" };
  
  if (bestMatch.score < 0.75) {
    // Trigger Pinecone fallback
    reasoning += " | Fallback triggered: Best local score < 0.75";
    const pineconeResults = pineconeStubSearch(query);
    
    if (pineconeResults.length > 0 && pineconeResults[0].score > bestMatch.score) {
      usedFallback = true;
      bestMatch = pineconeResults[0];
      reasoning += ` | Pinecone provided better match (score: ${pineconeResults[0].score})`;
    } else {
      reasoning += " | Pinecone fallback did not improve results, keeping local match";
    }
  }
  
  const endTime = performance.now();
  const latencyMs = Math.round(endTime - startTime);
  
  // Build response in required structure
  return {
    planner_decision: plannerDecision,
    used_fallback_tool: usedFallback,
    best_match: {
      text: bestMatch.text,
      score: Math.round(bestMatch.score * 100) / 100,
      source: bestMatch.source
    },
    trace: {
      reasoning: reasoning,
      semantic_top_k_scores: semanticResults.map(r => r.score),
      keyword_top_k_scores: keywordResults.map(r => r.score),
      latency_ms: latencyMs
    }
  };
}

// ============================================================================
// SESSION MEMORY (Short-term, RAM only)
// ============================================================================

const sessionMemory = {
  queries: [],
  maxSize: 10,
  
  add(query, result) {
    this.queries.push({
      query,
      result,
      timestamp: Date.now()
    });
    // Keep only last N queries
    if (this.queries.length > this.maxSize) {
      this.queries.shift();
    }
  },
  
  getRecent(n = 5) {
    return this.queries.slice(-n);
  },
  
  clear() {
    this.queries = [];
  }
};

// ============================================================================
// EXPORTS - For use in background.js
// ============================================================================

// Export for ES modules (Manifest V3 service workers)
export {
  executeQuery,
  semanticSearch,
  keywordSearch,
  planSearchStrategy,
  sessionMemory,
  LOCAL_DOCUMENTS
};
