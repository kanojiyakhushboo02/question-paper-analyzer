import unittest
from unittest.mock import patch

import analyzer


class FakeEmbeddingModel:
    def encode(self, texts, normalize_embeddings=True):
        return [[1.0, 0.0] for _ in texts]


def question(paper_id, text, normalized, subject, year):
    return {
        "paper_id": paper_id,
        "paper_filename": f"{year}.pdf",
        "question_text": text,
        "normalized_text": normalized,
        "subject": subject,
        "year": year,
    }


class AnalyzeQuestionsTests(unittest.TestCase):
    def test_similar_questions_group_with_years_and_paper_ids(self):
        questions = [
            question(
                "paper-2022",
                "Explain DBMS architecture.",
                "explain dbms architecture",
                "DBMS",
                2022,
            ),
            question(
                "paper-2023",
                "What is DBMS architecture? Explain.",
                "what is dbms architecture explain",
                "dbms",
                2023,
            ),
        ]

        with patch.object(analyzer, "get_embedding_model", return_value=FakeEmbeddingModel()):
            results = analyzer.analyze_questions(questions, similarity_threshold=0.74)

        self.assertEqual(len(results), 1)
        self.assertEqual(results[0]["repetition_count"], 2)
        self.assertEqual(results[0]["years"], [2022, 2023])
        self.assertEqual(
            {variation["paper_id"] for variation in results[0]["variations"]},
            {"paper-2022", "paper-2023"},
        )

    def test_questions_from_different_subjects_are_not_grouped(self):
        questions = [
            question("paper-a", "Explain DBMS.", "explain dbms", "DBMS", 2022),
            question("paper-b", "Explain DBMS.", "explain dbms", "Operating Systems", 2023),
        ]

        with patch.object(analyzer, "get_embedding_model", return_value=FakeEmbeddingModel()):
            results = analyzer.analyze_questions(questions, similarity_threshold=0.74)

        self.assertEqual(results, [])

    def test_same_paper_is_counted_once(self):
        questions = [
            question("paper-a", "Explain DBMS.", "explain dbms", "DBMS", 2022),
            question("paper-a", "Explain DBMS.", "explain dbms", "DBMS", 2022),
            question("paper-b", "Explain DBMS.", "explain dbms", "DBMS", 2023),
        ]

        with patch.object(analyzer, "get_embedding_model", return_value=FakeEmbeddingModel()):
            results = analyzer.analyze_questions(questions)

        self.assertEqual(len(results), 1)
        self.assertEqual(results[0]["repetition_count"], 2)
        self.assertEqual(len(results[0]["variations"]), 2)


if __name__ == "__main__":
    unittest.main()
