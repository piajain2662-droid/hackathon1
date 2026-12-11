"""Explicitly invoked live-provider smoke check. Uses only synthetic educational text."""

from dotenv import load_dotenv

from backend.workflow import evaluate, verify

state = {
    "mode": "gemini",
    "topic": "bst",
    "stage": "viva",
    "question": "How is the inorder successor found?",
    "answer": "Choose the minimum of the right subtree.",
    "source": {},
}
if __name__ == "__main__":
    load_dotenv()
    print(verify({**state, **evaluate(state)})["mark"]["result"])
