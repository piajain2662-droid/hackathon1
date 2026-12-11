import unittest

from backend.rubric import summary
from backend.workflow import TOPICS, evaluate, verify


class VivaRubricTests(unittest.TestCase):
    def test_separates_choice_from_reasoning(self):
        state = {
            "topic": "bst",
            "stage": "viva",
            "mode": "demo",
            "question": TOPICS["bst"]["viva"],
            "answer": "I choose 29 for this tree.",
        }
        mark = verify({**state, **evaluate(state)})["mark"]
        ratings = summary([{"stage": "viva", "mark": mark}])
        self.assertEqual(ratings["application"], "supported")
        self.assertEqual(ratings["reasoning"], "review")
        self.assertEqual(ratings["depth"], "unassessed")
        self.assertTrue(
            all(item["evidence"] == state["answer"] for item in mark["observations"])
        )

    def test_unverified_quotation_is_excluded(self):
        answer = "Search the left side."
        candidate = {
            "dimension": "reasoning",
            "result": "supported",
            "criterion": "Explain ordering.",
            "evidence": "I checked the sorted order",
        }
        mark = verify(
            {
                "answer": answer,
                "mark": {
                    "result": "review",
                    "feedback": "Review ordering.",
                    "evidence": answer,
                    "observations": [candidate],
                },
            }
        )["mark"]
        self.assertEqual(mark["observations"], [])

    def test_history_without_dimension_scores(self):
        old = [
            {
                "stage": "viva",
                "mark": {"result": "supported", "evidence": "Earlier answer"},
            }
        ]
        self.assertEqual(set(summary(old).values()), {"unassessed"})
