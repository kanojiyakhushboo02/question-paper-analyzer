import { useEffect, useMemo, useState } from "react";
import { FileText, Repeat, Sparkles } from "lucide-react";
import { listPapers } from "../../services/paperService.js";
import { analyzeRepeatedQuestions } from "../../services/analysisService.js";
import QuestionCard from "../../components/QuestionCard.jsx";
import Button from "../../components/Button.jsx";
import Alert from "../../components/Alert.jsx";
import LoadingSpinner from "../../components/LoadingSpinner.jsx";

export default function AnalyzeQuestions() {
  const [papers, setPapers] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [selectedIds, setSelectedIds] = useState([]);
  const [paperFilterSubject, setPaperFilterSubject] = useState("");
  const [similarityThreshold, setSimilarityThreshold] = useState(0.74);

  const [loadingPapers, setLoadingPapers] = useState(true);
  const [analyzing, setAnalyzing] = useState(false);
  const [error, setError] = useState("");
  const [resultsData, setResultsData] = useState(null);

  // Result filters
  const [resultSubjectFilter, setResultSubjectFilter] = useState("");
  const [resultYearFilter, setResultYearFilter] = useState("");
  const [minFrequencyFilter, setMinFrequencyFilter] = useState("2");

  useEffect(() => {
    let active = true;
    listPapers()
      .then((data) => {
        if (!active) return;
        setPapers(data.papers || []);
        setSubjects(data.filters?.subjects || []);
      })
      .catch((err) => {
        if (!active) return;
        setError(err.message);
      })
      .finally(() => {
        if (active) setLoadingPapers(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const visiblePapers = useMemo(() => {
    if (!paperFilterSubject) return papers;
    return papers.filter((p) => p.subject === paperFilterSubject);
  }, [papers, paperFilterSubject]);

  const togglePaper = (id) => {
    setError("");
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const allVisibleSelected =
    visiblePapers.length > 0 &&
    visiblePapers.every((p) => selectedIds.includes(p.id));

  const handleSelectAllToggle = () => {
    setError("");
    if (allVisibleSelected) {
      const visibleSet = new Set(visiblePapers.map((p) => p.id));
      setSelectedIds((prev) => prev.filter((id) => !visibleSet.has(id)));
    } else {
      const merged = new Set([
        ...selectedIds,
        ...visiblePapers.map((p) => p.id),
      ]);
      setSelectedIds(Array.from(merged));
    }
  };

  const handleAnalyze = async () => {
    setError("");
    if (selectedIds.length === 0) {
      setError("Please select at least 2 question papers before analyzing.");
      return;
    }
    if (selectedIds.length < 2) {
      setError(
        "Please select at least 2 question papers to identify repeated questions across papers."
      );
      return;
    }

    setAnalyzing(true);
    setResultSubjectFilter("");
    setResultYearFilter("");
    setMinFrequencyFilter("2");
    try {
      const data = await analyzeRepeatedQuestions(
        selectedIds,
        Number(similarityThreshold)
      );
      setResultsData(data);
    } catch (err) {
      setError(err.message);
      setResultsData(null);
    } finally {
      setAnalyzing(false);
    }
  };

  const filteredResults = useMemo(() => {
    if (!resultsData?.repeatedQuestions) return [];
    return resultsData.repeatedQuestions.filter((group) => {
      if (
        resultSubjectFilter &&
        !group.subjects?.includes(resultSubjectFilter)
      ) {
        return false;
      }
      if (
        resultYearFilter &&
        !group.years?.includes(Number(resultYearFilter))
      ) {
        return false;
      }
      if (
        minFrequencyFilter &&
        group.repetition_count < Number(minFrequencyFilter)
      ) {
        return false;
      }
      return true;
    });
  }, [resultsData, resultSubjectFilter, resultYearFilter, minFrequencyFilter]);

  const resultSubjects = useMemo(() => {
    if (!resultsData?.repeatedQuestions) return [];
    const set = new Set();
    resultsData.repeatedQuestions.forEach((g) =>
      g.subjects?.forEach((s) => set.add(s))
    );
    return Array.from(set).sort();
  }, [resultsData]);

  const resultYears = useMemo(() => {
    if (!resultsData?.repeatedQuestions) return [];
    const set = new Set();
    resultsData.repeatedQuestions.forEach((g) =>
      g.years?.forEach((y) => set.add(y))
    );
    return Array.from(set).sort((a, b) => b - a);
  }, [resultsData]);

  return (
    <>
      <div className="page-head">
        <h1>Analyze Repeated Questions</h1>
        <p>
          Select your uploaded question papers to find questions that have
          appeared multiple times.
        </p>
      </div>

      {error && <Alert type="error">{error}</Alert>}

      <div className="card">
        <div className="section-card-header">
          <div>
            <h2>Select Question Papers</h2>
            <p style={{ fontSize: "0.86rem", color: "var(--color-muted)" }}>
              {selectedIds.length} paper{selectedIds.length === 1 ? "" : "s"}{" "}
              selected
            </p>
          </div>

          <div style={{ display: "flex", gap: "10px", flexWrap: "wrap", alignItems: "center" }}>
            {subjects.length > 0 && (
              <select
                className="filter-select"
                value={paperFilterSubject}
                onChange={(e) => setPaperFilterSubject(e.target.value)}
                aria-label="Filter selectable papers by subject"
              >
                <option value="">All Subjects</option>
                {subjects.map((sub) => (
                  <option key={sub} value={sub}>
                    {sub}
                  </option>
                ))}
              </select>
            )}

            {visiblePapers.length > 0 && (
              <Button
                variant="secondary"
                size="sm"
                onClick={handleSelectAllToggle}
              >
                {allVisibleSelected ? "Deselect All" : "Select All"}
              </Button>
            )}
          </div>
        </div>

        {loadingPapers ? (
          <LoadingSpinner message="Loading your uploaded papers..." />
        ) : papers.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">
              <FileText size={24} />
            </div>
            <h3>No uploaded papers available</h3>
            <p>
              Upload at least two previous-year question papers first so you can
              compare and analyze repeated questions.
            </p>
            <Button to="/upload">Upload Question Papers</Button>
          </div>
        ) : (
          <>
            <div className="paper-select-list">
              {visiblePapers.map((paper) => {
                const isSelected = selectedIds.includes(paper.id);
                return (
                  <label
                    key={paper.id}
                    className={
                      isSelected
                        ? "paper-select-item selected"
                        : "paper-select-item"
                    }
                  >
                    <div className="paper-select-left">
                      <input
                        type="checkbox"
                        checked={isSelected}
                        onChange={() => togglePaper(paper.id)}
                      />
                      <div>
                        <div style={{ fontWeight: 600 }}>{paper.filename}</div>
                        <div style={{ fontSize: "0.82rem", color: "var(--color-muted)" }}>
                          {paper.subject} &middot; {paper.year}
                          {paper.semester ? ` · Sem ${paper.semester}` : ""} &middot;{" "}
                          {paper.questionCount ?? 0} questions
                        </div>
                      </div>
                    </div>
                  </label>
                );
              })}
            </div>

            <div className="analyze-controls">
              <label className="threshold-control">
                <span>
                  Similarity Threshold:{" "}
                  <strong>{Math.round(similarityThreshold * 100)}%</strong>
                </span>
                <input
                  type="range"
                  min="0.65"
                  max="0.95"
                  step="0.01"
                  value={similarityThreshold}
                  onChange={(e) =>
                    setSimilarityThreshold(Number(e.target.value))
                  }
                />
              </label>

              <Button
                size="lg"
                onClick={handleAnalyze}
                disabled={analyzing}
              >
                <Sparkles size={18} />
                {analyzing
                  ? "Analyzing Questions..."
                  : "Analyze Repeated Questions"}
              </Button>
            </div>
          </>
        )}
      </div>

      {analyzing && (
        <div className="card results-section">
          <LoadingSpinner message="Comparing questions for exact and semantic similarity..." />
        </div>
      )}

      {!analyzing && resultsData && (
        <section className="results-section" aria-live="polite">
          <div className="card" style={{ marginBottom: "18px" }}>
            <div className="section-card-header" style={{ marginBottom: "8px" }}>
              <div>
                <h2>Repeated Questions Found</h2>
                <p style={{ fontSize: "0.9rem", color: "var(--color-muted)" }}>
                  Found{" "}
                  <strong>
                    {resultsData.summary?.repeatedGroupsCount ??
                      resultsData.repeatedQuestions.length}
                  </strong>{" "}
                  repeated question group
                  {(resultsData.summary?.repeatedGroupsCount ??
                    resultsData.repeatedQuestions.length) === 1
                    ? ""
                    : "s"}{" "}
                  across {resultsData.summary?.totalPapersAnalyzed} papers (
                  {resultsData.summary?.totalQuestionsAnalyzed} total questions
                  analyzed).
                </p>
              </div>
            </div>

            {resultsData.repeatedQuestions.length > 0 && (
              <div className="toolbar" style={{ marginTop: "14px", marginBottom: 0 }}>
                <select
                  className="filter-select"
                  value={resultSubjectFilter}
                  onChange={(e) => setResultSubjectFilter(e.target.value)}
                  aria-label="Filter results by subject"
                >
                  <option value="">All Subjects</option>
                  {resultSubjects.map((sub) => (
                    <option key={sub} value={sub}>
                      {sub}
                    </option>
                  ))}
                </select>

                <select
                  className="filter-select"
                  value={resultYearFilter}
                  onChange={(e) => setResultYearFilter(e.target.value)}
                  aria-label="Filter results by year"
                >
                  <option value="">All Years</option>
                  {resultYears.map((yr) => (
                    <option key={yr} value={String(yr)}>
                      Year {yr}
                    </option>
                  ))}
                </select>

                <select
                  className="filter-select"
                  value={minFrequencyFilter}
                  onChange={(e) => setMinFrequencyFilter(e.target.value)}
                  aria-label="Filter results by repetition frequency"
                >
                  <option value="2">Repeated 2+ times</option>
                  <option value="3">Repeated 3+ times</option>
                  <option value="4">Repeated 4+ times</option>
                </select>
              </div>
            )}
          </div>

          {filteredResults.length === 0 ? (
            <div className="card empty-state">
              <div className="empty-state-icon">
                <Repeat size={24} />
              </div>
              <h3>No repeated questions found</h3>
              <p>
                {resultsData.repeatedQuestions.length === 0
                  ? "None of the questions met the repetition criteria across the selected papers. Try selecting more papers of the same subject or adjusting the similarity threshold."
                  : "No repeated question groups match the active result filters."}
              </p>
            </div>
          ) : (
            filteredResults.map((group, idx) => (
              <QuestionCard
                key={`${group.representative_question}-${idx}`}
                index={idx}
                group={group}
              />
            ))
          )}
        </section>
      )}
    </>
  );
}
