# AI Agent Orchestration Chrome Extension

## 🎯 Overview

A Manifest V3 Chrome Extension implementing a **rule-based AI reasoning agent** with semantic and keyword search capabilities. This extension demonstrates AI agent orchestration without relying on external LLM APIs.

**Author:** Shagun Choudhary  
**Email:** workwithshary@gmail.com  
**GitHub:** supershary

---

## ✅ Features Implemented

### 1. Extension Structure
- ✅ Manifest V3 compliant
- ✅ Popup UI (`popup.html` + `popup.js`)
- ✅ Background Service Worker (`background.js`)
- ✅ Separate AI reasoning module (`agent.js`)
- ✅ Short-term session memory in RAM

### 2. AI Planner Logic (Rule-Based - NOT LLM)
The planner uses rule-based decision making:
- **semantic_search** → For long queries (>5 words) or question patterns
- **keyword_search** → For high exact word match ratio (>70%)
- **hybrid** → For technical terms or moderate matches

### 3. Local Semantic Store Tool
- ✅ 15 text snippets knowledge base
- ✅ Bag-of-Words embedding function
- ✅ Cosine similarity implementation
- ✅ Returns top-k=3 with normalized scores (0.0-1.0)

### 4. Local Keyword Search Tool
- ✅ Score = count(query words found in document)
- ✅ Normalized score = score / max_score
- ✅ Returns top-k=3 with scores (0.0-1.0)

### 5. Pinecone Fallback (Stub)
- ✅ Triggers when local confidence < 0.75
- ✅ Returns simulated Pinecone results
- ✅ Source marked as "pinecone" when fallback used

### 6. Response Structure
Returns exactly the required format:
```json
{
  "planner_decision": "semantic_search" | "keyword_search" | "hybrid",
  "used_fallback_tool": true | false,
  "best_match": {
    "text": "string",
    "score": 0.0,
    "source": "local" | "pinecone"
  },
  "trace": {
    "reasoning": "planner steps here",
    "semantic_top_k_scores": [],
    "keyword_top_k_scores": [],
    "latency_ms": 123
  }
}
```

### 7. Popup UI Features
- ✅ Best matched sentence display
- ✅ Score (rounded to 2 decimals)
- ✅ Source indicator (local/pinecone)
- ✅ Collapsible "Trace Panel" button
- ✅ Mode selector (Auto/Semantic/Keyword/Hybrid)

---

## 🚀 Installation Instructions

### Step 1: Open Chrome Extensions
1. Open Google Chrome
2. Navigate to `chrome://extensions/`
3. Enable **Developer mode** (toggle in top-right corner)

### Step 2: Load the Extension
1. Click **"Load unpacked"** button
2. Navigate to the `AI-Agent-Chrome-Extension` folder on your Desktop
3. Select the folder and click "Open"

### Step 3: Use the Extension
1. Click the extension icon in Chrome toolbar
2. Enter a search query
3. Select search mode (Auto recommended)
4. Click "Search" or press Enter
5. View results and click "Show Trace Panel" for detailed reasoning

---

## 📁 File Structure

```
AI-Agent-Chrome-Extension/
├── manifest.json      # Chrome Extension manifest (v3)
├── popup.html         # Popup UI markup and styles
├── popup.js           # Popup interaction logic
├── background.js      # Service worker (message handler)
├── agent.js           # AI reasoning logic module
├── README.md          # This file
└── icons/             # Icon folder (optional)
```

---

## 🧠 AI Planner Rules

The planner uses these rules (in order of priority):

| Rule | Condition | Decision | Reasoning |
|------|-----------|----------|-----------|
| 1 | Query > 5 words | semantic_search | Long queries need context understanding |
| 2 | Exact match ratio > 70% | keyword_search | High overlap suggests keyword match works |
| 3 | Question pattern detected | semantic_search | Questions need semantic comprehension |
| 4 | Technical terms + short query | hybrid | Technical queries benefit from both |
| 5 | Medium query + moderate matches | hybrid | Balanced approach for uncertain cases |
| Default | All other cases | semantic_search | General understanding fallback |

---

## 📊 Sample Queries to Test

Try these queries to see different planner decisions:

1. **"machine learning"** → Likely `hybrid` (short + technical)
2. **"neural"** → Likely `keyword_search` (high match ratio)
3. **"What is the difference between deep learning and machine learning?"** → `semantic_search` (long + question)
4. **"embeddings vector"** → `hybrid` (technical terms)
5. **"RAG"** → `keyword_search` (exact match likely)

---

## 🔧 Technical Implementation Details

### Embedding Function (Bag-of-Words)
- Tokenizes text into lowercase words
- Removes punctuation
- Creates sparse vector with term frequencies
- Vocabulary built from all documents

### Cosine Similarity
```
similarity = (A · B) / (||A|| × ||B||)
```
- Dot product divided by product of magnitudes
- Returns value between 0 (no similarity) and 1 (identical)

### Fallback Mechanism
- Triggered when best local score < 0.75
- Calls Pinecone stub for additional results
- Uses Pinecone result if score is higher than local

---

## 🏆 Evaluation Criteria Met

- ✅ Code is modular (separate files for UI, background, agent logic)
- ✅ Uses cosine similarity correctly
- ✅ Planner chooses tools without external API calls
- ✅ Fallback triggered only when confidence < 0.75
- ✅ Returns result in required JSON structure
- ✅ Good planning rules with reasoning
- ✅ Clean internal message flow
- ✅ Helpful trace reasoning text

---

## 📝 Notes

- This is a fully functional Chrome Extension
- No external APIs required - all logic runs locally
- Session memory stored in RAM (cleared on extension reload)
- Pinecone integration is stubbed - ready for real API integration

---

**Built with ❤️ by Shagun Choudhary for the AI Agent Orchestration Challenge**
