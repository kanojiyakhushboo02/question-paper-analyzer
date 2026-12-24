import unittest

from extractor import segment_questions


class SegmentQuestionsTests(unittest.TestCase):
    def test_common_numbering_formats(self):
        examples = [
            "Q1. Explain DBMS.",
            "Q.1 Explain DBMS.",
            "1. Explain DBMS.",
            "Question 1: Explain DBMS.",
        ]

        for example in examples:
            with self.subTest(example=example):
                questions = segment_questions([example])
                self.assertEqual(len(questions), 1)
                self.assertEqual(questions[0]["question_text"], "Explain DBMS.")

    def test_inline_subparts_with_spacing_and_punctuation(self):
        questions = segment_questions(
            [
                "Q1(a). Explain first normal form.",
                "Q1 (b) Explain second normal form.",
            ]
        )

        self.assertEqual(
            [(question["question_number"], question["question_text"]) for question in questions],
            [
                ("1a", "Explain first normal form."),
                ("1b", "Explain second normal form."),
            ],
        )

    def test_multiline_question_and_page_noise(self):
        questions = segment_questions(
            [
                "Page 1 of 2",
                "SECTION A",
                "1. Explain database",
                "normalization.",
                "2",
                "Best of luck",
            ]
        )

        self.assertEqual(len(questions), 1)
        self.assertEqual(
            questions[0]["question_text"],
            "Explain database normalization.",
        )

    def test_unnumbered_text_is_not_invented_as_a_question(self):
        self.assertEqual(
            segment_questions(["Explain DBMS.", "This is a continuation."]),
            [],
        )


if __name__ == "__main__":
    unittest.main()
