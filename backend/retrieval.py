"""Deterministic local feature-hash embeddings with cosine retrieval over one document."""

import hashlib
import itertools
import re
from collections import Counter

import faiss
import numpy as np

DIMENSIONS = 2048
STOP = {
    "the",
    "and",
    "for",
    "with",
    "from",
    "you",
    "its",
    "can",
    "any",
    "have",
    "into",
    "that",
    "your",
    "this",
    "what",
    "which",
    "how",
    "why",
    "are",
    "a",
    "an",
    "in",
    "of",
    "to",
}


def embed(text):
    words = [w for w in re.findall(r"[a-z0-9]+", text.lower()) if w not in STOP]
    terms = Counter(words + [" ".join(pair) for pair in itertools.pairwise(words)])
    vector = np.zeros(DIMENSIONS, dtype="float32")
    for term, count in terms.items():
        bucket = (
            int.from_bytes(
                hashlib.blake2s(term.encode(), digest_size=4).digest(), "little"
            )
            % DIMENSIONS
        )
        vector[bucket] += 1 + np.log(count)
    norm = np.linalg.norm(vector)
    return vector / norm if norm else vector


def nearest(rows, query):
    if not rows:
        return None
    vectors = np.stack(
        [
            np.frombuffer(r.vector, dtype="float32") if r.vector else embed(r.passage)
            for r in rows
        ]
    )
    index = faiss.IndexFlatIP(DIMENSIONS)
    index.add(vectors)
    distances, positions = index.search(embed(query).reshape(1, -1), 1)
    return rows[int(positions[0, 0])] if distances[0, 0] > 0.09 else None
