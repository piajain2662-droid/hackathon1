"""Rule-based learning decisions for the 0/1 Knapsack lesson."""

LESSONS = {
    ("state", "visual"): "The highlighted cell is 5: the best value from items A and B at capacity 3.",
    ("state", "analogy"): "Each row adds one eligible item. Each column changes how much weight your bag can carry.",
    ("reuse", "visual"): "To take B at capacity 3, read 3 from row A at capacity 2, then add B’s value of 2.",
    ("reuse", "analogy"): "When you pack B, fill the remaining space with earlier items. B is already in the bag.",
}

CLASS_SAMPLE = {
    "size": 10,
    "topics": [
        {"label": "Item reuse", "count": 8},
        {"label": "State meaning", "count": 5},
        {"label": "Base cases", "count": 2},
    ],
    "warmup": "Ask students what happens if taking an item reads from its own row.",
}


def suggest_topic(doubt):
    text = doubt.lower()
    if any(term in text for term in ("previous", "reuse", "twice", "current row", "once")):
        return "reuse"
    if any(term in text for term in ("state", "cell", "column", "represent", "table")):
        return "state"
    return ""


def viva_result(row, rationale):
    if row == "current":
        return "review", "Reading from the current row can count item B again. Trace the take branch from row A."
    if rationale != "earlier":
        return "review", "The previous row contains only earlier items. That’s what keeps item B from being counted twice."
    return "verified", "You chose the previous row and explained why it excludes B. Item reuse is verified for this exercise."
