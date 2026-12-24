import os
import fitz

SAMPLE_DIR = os.path.abspath(
    os.path.join(os.path.dirname(__file__), "..", "sample-papers")
)

PAPERS = {
    "DBMS_2022.pdf": {
        "header": "UNIVERSITY MCA EXAMINATION - 2022\nSubject: Database Management Systems (DBMS)\nTime: 3 Hours | Max. Marks: 70\nAttempt all questions.",
        "questions": [
            "1. Explain the ACID properties of DBMS.",
            "2. What is database normalization? Explain 1NF, 2NF, and 3NF.",
            "3. Explain the difference between BCNF and 3NF with an example.",
            "4. Describe two-phase locking protocol for concurrency control.",
            "5. Explain ER diagram entities, attributes, and cardinality constraints.",
        ],
    },
    "DBMS_2023.pdf": {
        "header": "UNIVERSITY MCA EXAMINATION - 2023\nSubject: Database Management Systems (DBMS)\nTime: 3 Hours | Max. Marks: 70\nAttempt all questions.",
        "questions": [
            "Q1. Explain the ACID properties of DBMS.",
            "Q2. Discuss database normalization and explain the different normal forms.",
            "Q3. What is database indexing? Explain B+ tree indexing.",
            "Q4. Compare deadlock prevention and deadlock detection techniques in DBMS.",
            "Q5. Explain relational algebra operations with suitable examples.",
        ],
    },
    "DBMS_2025.pdf": {
        "header": "UNIVERSITY MCA EXAMINATION - 2025\nSubject: Database Management Systems (DBMS)\nTime: 3 Hours | Max. Marks: 70\nAttempt all questions.",
        "questions": [
            "Question 1. Explain the ACID properties of DBMS.",
            "Question 2. Explain database normalization.",
            "Question 3. Explain the concept of indexing in databases and B+ trees.",
            "Question 4. Explain the difference between BCNF and 3NF with an example.",
            "Question 5. What is query optimization in SQL and why is it important?",
        ],
    },
}


def create_text_pdf(path: str, header: str, questions: list[str]) -> None:
    doc = fitz.open()
    page = doc.new_page()
    y = 55
    for line in header.splitlines():
        page.insert_text((50, y), line, fontsize=11)
        y += 18
    y += 14
    for q in questions:
        rect = fitz.Rect(50, y, 545, y + 48)
        page.insert_textbox(rect, q, fontsize=11)
        y += 42
    page.insert_text((260, 790), "Page 1 of 1", fontsize=9)
    doc.save(path)
    doc.close()


def create_scanned_pdf(path: str) -> None:
    doc = fitz.open()
    page = doc.new_page()
    # Draw shapes instead of text so there is zero extractable text
    shape = page.new_shape()
    shape.draw_rect(fitz.Rect(60, 80, 520, 220))
    shape.finish(color=(0.3, 0.3, 0.3), width=1.5)
    shape.commit()
    doc.save(path)
    doc.close()


def main() -> None:
    os.makedirs(SAMPLE_DIR, exist_ok=True)
    for filename, data in PAPERS.items():
        create_text_pdf(
            os.path.join(SAMPLE_DIR, filename), data["header"], data["questions"]
        )
    create_scanned_pdf(os.path.join(SAMPLE_DIR, "scanned_sample.pdf"))
    print(f"Sample PDFs created in {SAMPLE_DIR}")


if __name__ == "__main__":
    main()
