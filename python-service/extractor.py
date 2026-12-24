import re
from collections import Counter
from typing import Any

import fitz  # PyMuPDF


# Matches common question numbering styles at the start of a line:
# "Q1.", "Q.1", "Q 1)", "Question 1.", "1.", "1)"
TOP_LEVEL_Q_RE = re.compile(
    r"^\s*(?:(?:Q(?:uestion)?\.?\s*0*(\d+))|(\d{1,2}))"
    r"(?=\s|[.:)\-(]|$)\s*(?:[.:)\-]\s*)?(.+)$",
    re.IGNORECASE,
)

# Matches sub-question numbering: "a)", "(a)", "i)", "(i)"
SUB_Q_RE = re.compile(
    r"^\s*(?:\(([a-z]|[ivx]{1,4})\)|([a-z])\))\s*\.?\s+(.+)$",
    re.IGNORECASE,
)

# Lines to discard as page numbers, headers, marks instructions, or section banners
NOISE_LINE_PATTERNS = [
    re.compile(r"^\s*page\s*\d+(?:\s*of\s*\d+)?\s*$", re.IGNORECASE),
    re.compile(r"^\s*[-–—]?\s*\d{1,3}\s*[-–—]?\s*$"),
    re.compile(r"^\s*(?:p\.?\s*t\.?\s*o\.?|end\s+of\s+paper|best\s+of\s+luck)\s*\.?\s*$", re.IGNORECASE),
    re.compile(r"^\s*(?:section|part|unit|module)\s*[-:]?\s*[a-z0-9ivx]+\s*(?:\(.*\))?\s*$", re.IGNORECASE),
    re.compile(r"^\s*(?:time\s*:|max\.?\s*marks\s*:|total\s*marks\s*:|roll\s*no\.?|seat\s*no\.?)", re.IGNORECASE),
    re.compile(r"^\s*(?:note\s*:|instructions\s*:|attempt\s+any|answer\s+all|all\s+questions\s+carry)", re.IGNORECASE),
    re.compile(r"^\s*[_\-=*]{3,}\s*$"),
]

# Trailing marks annotations like "[10]", "(10 Marks)", "- 5M"
TRAILING_MARKS_RE = re.compile(
    r"(?:\s*[\[\(]\s*\d+\s*(?:marks?|pts?|m)?\s*[\]\)]|\s*[-–]\s*\d+\s*(?:marks?|m))\s*$",
    re.IGNORECASE,
)

# Wrapper prompts that only introduce sub-questions (not standalone questions)
WRAPPER_PROMPT_RE = re.compile(
    r"^(?:answer\s+the\s+following|attempt\s+any|write\s+short\s+notes\s+on|explain\s+the\s+following|solve\s+any)\b",
    re.IGNORECASE,
)


def normalize_question_text(text: str) -> str:
    """Normalize question text for exact comparison after stripping formatting."""
    cleaned = text.lower().strip()
    cleaned = TRAILING_MARKS_RE.sub("", cleaned)
    cleaned = re.sub(r"^(?:q(?:uestion)?\.?\s*\d+|\d{1,2})\s*[\.\):\-]\s*", "", cleaned)
    cleaned = re.sub(r"^(?:\([a-z0-9]+\)|[a-z0-9]\))\s*", "", cleaned)
    cleaned = re.sub(r"[^\w\s]", " ", cleaned)
    cleaned = re.sub(r"\s+", " ", cleaned).strip()
    return cleaned


def _clean_question_body(text: str) -> str:
    cleaned = re.sub(r"\s+", " ", text).strip()
    cleaned = TRAILING_MARKS_RE.sub("", cleaned).strip()
    return cleaned


def _is_noise_line(line: str) -> bool:
    stripped = line.strip()
    if not stripped:
        return True
    for pattern in NOISE_LINE_PATTERNS:
        if pattern.match(stripped):
            return True
    return False


def _remove_repeated_headers(page_lines_list: list[list[str]]) -> list[str]:
    """Remove identical short header/footer lines repeated across >= 2 pages."""
    if len(page_lines_list) < 2:
        return [line for lines in page_lines_list for line in lines]

    line_page_counts: Counter[str] = Counter()
    for lines in page_lines_list:
        unique_short = {
            ln.strip()
            for ln in lines
            if 0 < len(ln.strip()) <= 90 and not TOP_LEVEL_Q_RE.match(ln.strip())
        }
        for ln in unique_short:
            line_page_counts[ln] += 1

    repeated = {ln for ln, cnt in line_page_counts.items() if cnt >= 2}
    merged: list[str] = []
    for lines in page_lines_list:
        for ln in lines:
            if ln.strip() not in repeated:
                merged.append(ln)
    return merged


def segment_questions(raw_lines: list[str]) -> list[dict[str, str]]:
    """Segment cleaned PDF text lines into individual question objects."""
    questions: list[dict[str, str]] = []
    current_num = ""
    current_parts: list[str] = []

    def flush_current() -> None:
        nonlocal current_num, current_parts
        if not current_parts:
            current_num = ""
            return
        body = _clean_question_body(" ".join(current_parts))
        current_parts = []
        num = current_num
        current_num = ""

        if len(body) < 10:
            return
        if WRAPPER_PROMPT_RE.match(body) and len(body) < 60:
            return
        normalized = normalize_question_text(body)
        if len(normalized) < 8:
            return

        questions.append(
            {
                "question_number": num,
                "question_text": body,
                "normalized_text": normalized,
            }
        )

    for raw_line in raw_lines:
        line = raw_line.strip()
        if _is_noise_line(line):
            continue

        top_match = TOP_LEVEL_Q_RE.match(line)
        if top_match:
            q_num = top_match.group(1) or top_match.group(2) or ""
            q_body = top_match.group(3).strip()

            # Check if top-level question immediately starts with a sub-question like "1. (a) Explain..."
            sub_inline = SUB_Q_RE.match(q_body)
            flush_current()
            if sub_inline:
                sub_label = sub_inline.group(1) or sub_inline.group(2)
                current_num = f"{q_num}{sub_label}"
                current_parts = [sub_inline.group(3).strip()]
            else:
                current_num = q_num
                current_parts = [q_body]
            continue

        sub_match = SUB_Q_RE.match(line)
        if sub_match:
            sub_label = sub_match.group(1) or sub_match.group(2) or ""
            sub_body = sub_match.group(3).strip()
            if len(sub_body) >= 10:
                parent_prefix = re.match(r"^\d+", current_num or "")
                prefix = parent_prefix.group(0) if parent_prefix else ""
                # Flush previous question or wrapper prompt
                flush_current()
                current_num = f"{prefix}{sub_label}" if prefix else sub_label
                current_parts = [sub_body]
                continue

        # Handle "OR" separator lines between alternative questions
        if re.fullmatch(r"OR", line, re.IGNORECASE):
            flush_current()
            continue

        # Continuation of current question
        if current_parts:
            if current_parts[-1].endswith("-"):
                current_parts[-1] = current_parts[-1][:-1] + line
            else:
                current_parts.append(line)

    flush_current()
    return questions


def extract_pdf(file_path: str) -> dict[str, Any]:
    """Extract text and segmented questions from a text-based PDF file."""
    doc = fitz.open(file_path)
    try:
        page_texts: list[str] = []
        page_lines: list[list[str]] = []

        for page in doc:
            text = page.get_text("text") or ""
            page_texts.append(text)
            page_lines.append(text.splitlines())

        full_text = "\n".join(page_texts).strip()
        non_ws_chars = len(re.sub(r"\s+", "", full_text))

        if non_ws_chars < 20:
            return {
                "is_scanned": True,
                "page_count": len(doc),
                "extracted_text": "",
                "questions": [],
            }

        cleaned_lines = _remove_repeated_headers(page_lines)
        questions = segment_questions(cleaned_lines)

        return {
            "is_scanned": False,
            "page_count": len(doc),
            "extracted_text": full_text,
            "questions": questions,
        }
    finally:
        doc.close()
