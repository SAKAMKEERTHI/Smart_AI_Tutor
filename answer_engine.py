import json
from difflib import get_close_matches

# ---------------------------
# Load Q&A data from JSON file
# ---------------------------
try:
    with open("qa_data.json", "r", encoding="utf-8") as f:
        qa_data = json.load(f)
except FileNotFoundError:
    qa_data = {}

# ---------------------------
# Answer Logic
# ---------------------------
def answer_question(question: str) -> str:
    """
    Takes a user question (string), searches in qa_data.json,
    and returns the best matching answer.
    """

    if not question or not question.strip():
        return "Please ask a clear question."

    q = question.lower().strip()

    # Exact match
    if q in qa_data:
        return qa_data[q]

    # Fuzzy match (close matches)
    matches = get_close_matches(q, qa_data.keys(), n=1, cutoff=0.6)
    if matches:
        return qa_data[matches[0]]

    # No match found
    return "Sorry, I don't know the answer to that yet."
