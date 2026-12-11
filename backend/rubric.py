"""Turn-level viva evidence and the summary shared with a classroom."""

import re
from typing import Literal

from pydantic import BaseModel, Field

Dimension = Literal["accuracy", "depth", "reasoning", "application", "completeness"]
DIMENSIONS = {
    "accuracy": "Conceptual accuracy",
    "depth": "Depth of understanding",
    "reasoning": "Reasoning",
    "application": "Practical application",
    "completeness": "Completeness of explanation",
}


class Observation(BaseModel):
    dimension: Dimension
    result: Literal["supported", "review", "uncertain"]
    criterion: str = Field(min_length=1, max_length=250)
    evidence: str = Field(min_length=1, max_length=1500)


def demo_observations(state, extension):
    if state["stage"] not in ("viva", "followup"):
        return []
    answer = state["answer"]
    words = answer.lower()
    bst = state["topic"] == "bst"
    if state["question"] == extension:
        if bst:
            action = bool(re.search(r"\b(remove|delete|unlink)\b", words))
            reason = "right child" in words and any(
                w in words for w in ("promot", "reconnect", "replace", "link")
            )
            checks = [
                (
                    "depth",
                    "Explain how the successor's right child stays connected.",
                    reason,
                ),
                (
                    "completeness",
                    "Describe both removal and reconnection.",
                    action and reason,
                ),
            ]
        else:
            progress = any(
                w in words for w in ("shrink", "progress", "repeat", "infinite")
            )
            exclude = any(
                w in words
                for w in ("exclude", "discard", "already checked", "already tested")
            )
            checks = [
                (
                    "depth",
                    "Explain why the interval must shrink after a miss.",
                    progress,
                ),
                (
                    "completeness",
                    "Explain midpoint exclusion and progress toward termination.",
                    exclude and progress,
                ),
            ]
    elif bst:
        minimum = any(w in words for w in ("smallest", "minimum", "leftmost", "least"))
        checks = [
            (
                "application",
                "Select 29 in the given tree.",
                bool(re.search(r"\b29\b", words)),
            ),
            (
                "accuracy",
                "Identify the right-subtree minimum.",
                minimum and "right" in words,
            ),
            (
                "reasoning",
                "Describe the right-then-left traversal that finds the successor.",
                "right" in words and "left" in words,
            ),
        ]
    else:
        order = "sorted" in words or "order" in words
        checks = [
            ("accuracy", "Identify sorted order as the search precondition.", order),
            (
                "application",
                "Search left or exclude the larger keys on the right.",
                "left" in words
                or (
                    "right" in words
                    and any(
                        w in words for w in ("discard", "exclude", "larger", "greater")
                    )
                ),
            ),
            (
                "reasoning",
                "Use ordering to explain why the discarded keys cannot equal the target.",
                order
                and any(
                    w in words
                    for w in ("larger", "greater", "smaller", "less", "too large")
                ),
            ),
        ]
    unsure = len(words.split()) < 3 or any(
        w in words for w in ("not sure", "unsure", "don't know")
    )
    return [
        Observation(
            dimension=dimension,
            result="uncertain" if unsure else "supported" if found else "review",
            criterion=criterion,
            evidence=answer,
        )
        for dimension, criterion, found in checks
    ]


def summary(history):
    """Project only outcomes. Private criteria, quotations and transcripts stay in the student's report."""
    observed = {dimension: set() for dimension in DIMENSIONS}
    for turn in history:
        if turn["stage"] in ("viva", "followup"):
            for item in turn["mark"].get("observations", []):
                observed[item["dimension"]].add(item["result"])
    return {
        key: "unassessed"
        if not results
        else next(iter(results))
        if len(results) == 1
        else "mixed"
        for key, results in observed.items()
    }
