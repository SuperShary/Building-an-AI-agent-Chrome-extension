/**
 * popup.js - Popup UI Logic
 * 
 * Handles user interactions and displays results from the AI agent
 * 
 * Author: Shagun Choudhary
 */

// DOM Elements
const queryInput = document.getElementById('queryInput');
const searchBtn = document.getElementById('searchBtn');
const modeSelect = document.getElementById('modeSelect');
const resultsDiv = document.getElementById('results');

// ============================================================================
// UI RENDERING FUNCTIONS
// ============================================================================

/**
 * Show loading state
 */
function showLoading() {
  resultsDiv.innerHTML = `
    <div class="loading">
      <div class="spinner"></div>
      <div>Searching with AI agent...</div>
    </div>
  `;
}

/**
 * Show error message
 * @param {string} message - Error message to display
 */
function showError(message) {
  resultsDiv.innerHTML = `
    <div class="error">
      ⚠️ ${message}
    </div>
  `;
}

/**
 * Render search results
 * @param {Object} data - Response data from agent
 */
function renderResults(data) {
  const { planner_decision, used_fallback_tool, best_match, trace } = data;
  
  // Create fallback indicator if used
  const fallbackHtml = used_fallback_tool ? `
    <div class="fallback-indicator">
      🔄 Fallback to Pinecone was triggered (local confidence &lt; 0.75)
    </div>
  ` : '';
  
  // Format decision badge color
  const decisionColors = {
    'semantic_search': '#667eea',
    'keyword_search': '#28a745',
    'hybrid': '#fd7e14'
  };
  
  // Build trace JSON for panel
  const traceJson = JSON.stringify(trace, null, 2);
  
  resultsDiv.innerHTML = `
    ${fallbackHtml}
    <div class="result-card">
      <div class="result-header">
        <span class="badge badge-decision" style="background: ${decisionColors[planner_decision] || '#6c757d'}">
          ${planner_decision.replace('_', ' ')}
        </span>
        <div>
          <span class="badge badge-score">Score: ${best_match.score.toFixed(2)}</span>
          <span class="badge badge-source ${best_match.source === 'pinecone' ? 'pinecone' : ''}">
            ${best_match.source}
          </span>
        </div>
      </div>
      
      <div class="result-text">
        <strong>Best Match:</strong><br>
        ${best_match.text || 'No match found'}
      </div>
      
      <div class="meta-info">
        <span style="font-size: 11px; color: #666;">
          ⏱️ Latency: ${trace.latency_ms}ms
        </span>
        ${trace.semantic_top_k_scores.length > 0 ? `
          <span style="font-size: 11px; color: #666;">
            📊 Semantic scores: [${trace.semantic_top_k_scores.join(', ')}]
          </span>
        ` : ''}
        ${trace.keyword_top_k_scores.length > 0 ? `
          <span style="font-size: 11px; color: #666;">
            🔤 Keyword scores: [${trace.keyword_top_k_scores.join(', ')}]
          </span>
        ` : ''}
      </div>
      
      <button class="trace-toggle" id="traceToggle">
        📋 Show Trace Panel
      </button>
      
      <div class="trace-panel" id="tracePanel">
        <pre>${traceJson}</pre>
      </div>
    </div>
  `;
  
  // Add trace panel toggle functionality
  document.getElementById('traceToggle').addEventListener('click', toggleTrace);
}

/**
 * Toggle trace panel visibility
 */
function toggleTrace() {
  const panel = document.getElementById('tracePanel');
  const toggle = document.getElementById('traceToggle');
  
  if (panel.classList.contains('visible')) {
    panel.classList.remove('visible');
    toggle.textContent = '📋 Show Trace Panel';
  } else {
    panel.classList.add('visible');
    toggle.textContent = '📋 Hide Trace Panel';
  }
}

// ============================================================================
// SEARCH FUNCTIONALITY
// ============================================================================

/**
 * Perform search query
 */
async function performSearch() {
  const query = queryInput.value.trim();
  const mode = modeSelect.value;
  
  if (!query) {
    showError('Please enter a search query');
    return;
  }
  
  showLoading();
  searchBtn.disabled = true;
  
  try {
    // Send message to background service worker
    // Using the exact format specified in requirements
    chrome.runtime.sendMessage(
      { query, mode: mode === 'auto' ? 'auto' : mode },
      (response) => {
        searchBtn.disabled = false;
        
        if (chrome.runtime.lastError) {
          showError('Failed to communicate with agent: ' + chrome.runtime.lastError.message);
          return;
        }
        
        if (response && response.success) {
          renderResults(response.data);
        } else {
          showError(response?.error || 'Unknown error occurred');
        }
      }
    );
  } catch (error) {
    searchBtn.disabled = false;
    showError('Error: ' + error.message);
  }
}

// ============================================================================
// EVENT LISTENERS
// ============================================================================

// Search button click
searchBtn.addEventListener('click', performSearch);

// Enter key in input
queryInput.addEventListener('keypress', (e) => {
  if (e.key === 'Enter') {
    performSearch();
  }
});

// Focus input on popup open
queryInput.focus();

console.log('[Popup] AI Agent Search UI initialized');
