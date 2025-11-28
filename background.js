/**
 * background.js - Background Service Worker
 * 
 * This service worker:
 * - Receives messages from the popup
 * - Calls the AI reasoning planner in agent.js
 * - Returns structured results
 * 
 * Author: Shagun Choudhary
 */

import { executeQuery, sessionMemory } from './agent.js';

// ============================================================================
// MESSAGE LISTENER
// ============================================================================

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  console.log('[Background] Received message:', message);
  
  // Handle query requests
  if (message.query !== undefined) {
    const { query, mode = "auto" } = message;
    
    try {
      // Execute the AI agent query
      const result = executeQuery(query, mode);
      
      // Store in session memory
      sessionMemory.add(query, result);
      
      console.log('[Background] Query result:', result);
      
      // Send response back to popup
      sendResponse({
        success: true,
        data: result
      });
      
    } catch (error) {
      console.error('[Background] Error executing query:', error);
      sendResponse({
        success: false,
        error: error.message
      });
    }
    
    // Return true to indicate async response
    return true;
  }
  
  // Handle history request
  if (message.action === 'getHistory') {
    const history = sessionMemory.getRecent(message.count || 5);
    sendResponse({
      success: true,
      data: history
    });
    return true;
  }
  
  // Handle clear history request
  if (message.action === 'clearHistory') {
    sessionMemory.clear();
    sendResponse({
      success: true,
      message: 'History cleared'
    });
    return true;
  }
  
  return false;
});

// ============================================================================
// SERVICE WORKER LIFECYCLE
// ============================================================================

chrome.runtime.onInstalled.addListener((details) => {
  console.log('[Background] Extension installed:', details.reason);
  
  if (details.reason === 'install') {
    console.log('[Background] First time installation - AI Agent ready!');
  } else if (details.reason === 'update') {
    console.log('[Background] Extension updated to version:', chrome.runtime.getManifest().version);
  }
});

// Log when service worker starts
console.log('[Background] AI Agent Service Worker initialized');
console.log('[Background] Ready to process queries with semantic and keyword search');
