import os
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel, Field

from extractor import extract_pdf
from analyzer import analyze_questions

app = FastAPI(title="Question Paper Pattern Analyzer - NLP Service")


class ExtractRequest(BaseModel):
    file_path: str


class QuestionInput(BaseModel):
    id: str | None = None
    paper_id: str
    paper_filename: str = ""
    question_text: str
    normalized_text: str
    subject: str
    year: int


class AnalyzeRequest(BaseModel):
    questions: list[QuestionInput]
    similarity_threshold: float = Field(default=0.74, ge=0.5, le=0.99)


@app.get("/health")
def health():
    return {"status": "ok"}


@app.post("/extract")
def extract_endpoint(payload: ExtractRequest):
    if not os.path.isfile(payload.file_path):
        raise HTTPException(status_code=404, detail="PDF file not found on disk.")
    try:
        return extract_pdf(payload.file_path)
    except Exception as exc:
        raise HTTPException(status_code=422, detail=f"Failed to read PDF: {exc}") from exc


@app.post("/analyze")
def analyze_endpoint(payload: AnalyzeRequest):
    try:
        raw_questions = [q.model_dump() for q in payload.questions]
        grouped = analyze_questions(
            raw_questions, similarity_threshold=payload.similarity_threshold
        )
        return {"repeated_questions": grouped}
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"Analysis failed: {exc}") from exc


if __name__ == "__main__":
    import uvicorn

    port = int(os.getenv("PORT", "8000"))
    uvicorn.run(app, host="127.0.0.1", port=port)
