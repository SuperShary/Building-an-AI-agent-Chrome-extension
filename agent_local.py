"""
agent_local.py - Local Python Script for AI Agent Logic

This script replicates the Chrome Extension's AI agent logic
and can be run independently to test the search functionality.

Author: Shagun Choudhary
Email: workwithshary@gmail.com

Usage:
    python agent_local.py
    
Or with a custom query:
    python agent_local.py "your search query here"
"""

import math
import json
import time
import sys
from collections import Counter
from typing import List, Dict, Tuple, Any

# ============================================================================
# LOCAL KNOWLEDGE BASE
# ============================================================================

LOCAL_DOCUMENTS = [
    {
        "id": 1,
        "text": "Machine learning is a subset of artificial intelligence that enables systems to learn from data and improve from experience without being explicitly programmed.",
        "category": "AI/ML"
    },
