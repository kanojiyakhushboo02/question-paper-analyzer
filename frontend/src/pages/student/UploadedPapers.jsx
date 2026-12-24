import { useCallback, useEffect, useState } from "react";
import { Files, Upload, X } from "lucide-react";
import {
  deletePaper,
  getPaperDetails,
  listPapers,
  openPaperPdf,
} from "../../services/paperService.js";
import SearchBar from "../../components/SearchBar.jsx";
import PaperTable from "../../components/PaperTable.jsx";
import Button from "../../components/Button.jsx";
import Alert from "../../components/Alert.jsx";
import LoadingSpinner from "../../components/LoadingSpinner.jsx";

export default function UploadedPapers() {
  const [papers, setPapers] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [years, setYears] = useState([]);

  const [search, setSearch] = useState("");
  const [subject, setSubject] = useState("");
  const [year, setYear] = useState("");

  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState(null);
  const [error, setError] = useState("");
  const [statusMsg, setStatusMsg] = useState("");

  const [inspectModal, setInspectModal] = useState(null);
  const [inspectLoading, setInspectLoading] = useState(false);

  const loadPapers = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const data = await listPapers({
        search: search.trim(),
        subject,
        year,
      });
      setPapers(data.papers || []);
      setSubjects(data.filters?.subjects || []);
      setYears(data.filters?.years || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [search, subject, year]);

  useEffect(() => {
    const timer = setTimeout(() => {
      loadPapers();
    }, 200);
    return () => clearTimeout(timer);
  }, [loadPapers]);

  const handleViewPdf = async (paper) => {
    try {
      await openPaperPdf(paper.id, paper.filename, false);
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDownloadPdf = async (paper) => {
    try {
      await openPaperPdf(paper.id, paper.filename, true);
    } catch (err) {
      setError(err.message);
    }
  };

  const handleInspectQuestions = async (paper) => {
    setInspectLoading(true);
    setInspectModal({ paper, questions: [] });
    try {
      const data = await getPaperDetails(paper.id);
      setInspectModal({ paper: data.paper, questions: data.questions || [] });
    } catch (err) {
      setError(err.message);
      setInspectModal(null);
    } finally {
      setInspectLoading(false);
    }
  };

  const handleDelete = async (paper) => {
    const confirmed = window.confirm(
      `Delete "${paper.filename}" and its extracted questions? This cannot be undone.`
    );
    if (!confirmed) return;

    setDeletingId(paper.id);
    setError("");
    setStatusMsg("");
    try {
      await deletePaper(paper.id);
      setStatusMsg(`Deleted "${paper.filename}".`);
      await loadPapers();
    } catch (err) {
      setError(err.message);
    } finally {
      setDeletingId(null);
    }
  };

  const hasFilters = Boolean(search.trim() || subject || year);

  return (
    <>
      <div
        className="page-head"
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-start",
          flexWrap: "wrap",
          gap: "12px",
        }}
      >
        <div>
          <h1>Uploaded Papers</h1>
          <p>Search, filter, view, or manage your uploaded question papers.</p>
        </div>
        <Button to="/upload">
          <Upload size={17} />
          Upload New Paper
        </Button>
      </div>

      {error && <Alert type="error">{error}</Alert>}
      {statusMsg && <Alert type="success">{statusMsg}</Alert>}

      <div className="toolbar">
        <SearchBar
          value={search}
          onChange={setSearch}
          placeholder="Search by PDF filename or subject..."
        />

        <select
          className="filter-select"
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
          aria-label="Filter by subject"
        >
          <option value="">All Subjects</option>
          {subjects.map((sub) => (
            <option key={sub} value={sub}>
              {sub}
            </option>
          ))}
        </select>

        <select
          className="filter-select"
          value={year}
          onChange={(e) => setYear(e.target.value)}
          aria-label="Filter by year"
        >
          <option value="">All Years</option>
          {years.map((yr) => (
            <option key={yr} value={String(yr)}>
              {yr}
            </option>
          ))}
        </select>

        {hasFilters && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              setSearch("");
              setSubject("");
              setYear("");
            }}
          >
            Clear Filters
          </Button>
        )}
      </div>

      {loading ? (
        <LoadingSpinner message="Loading uploaded papers..." />
      ) : papers.length === 0 ? (
        <div className="card empty-state">
          <div className="empty-state-icon">
            <Files size={24} />
          </div>
          <h3>
            {hasFilters
              ? "No matching papers found"
              : "No question papers uploaded yet"}
          </h3>
          <p>
            {hasFilters
              ? "Try adjusting your search keyword, subject, or academic year filters."
              : "Upload your first PDF question paper to get started with analysis."}
          </p>
          {!hasFilters && <Button to="/upload">Upload Question Paper</Button>}
        </div>
      ) : (
        <PaperTable
          papers={papers}
          onViewPdf={handleViewPdf}
          onDownloadPdf={handleDownloadPdf}
          onInspectQuestions={handleInspectQuestions}
          onDelete={handleDelete}
          deletingId={deletingId}
        />
      )}

      {inspectModal && (
        <div
          className="modal-backdrop"
          onClick={() => setInspectModal(null)}
          role="dialog"
          aria-modal="true"
        >
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div>
                <h2 style={{ fontSize: "1.1rem" }}>
                  Extracted Questions &mdash; {inspectModal.paper.filename}
                </h2>
                <p style={{ fontSize: "0.84rem", color: "var(--color-muted)" }}>
                  {inspectModal.paper.subject} ({inspectModal.paper.year})
                </p>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setInspectModal(null)}
                aria-label="Close modal"
              >
                <X size={18} />
              </Button>
            </div>

            <div className="modal-body">
              {inspectLoading ? (
                <LoadingSpinner message="Loading extracted questions..." />
              ) : inspectModal.questions.length > 0 ? (
                <div className="extracted-q-list">
                  {inspectModal.questions.map((q, idx) => (
                    <div key={q.id || idx} className="extracted-q-item">
                      <strong>
                        {q.questionNumber ? `Q${q.questionNumber}. ` : `${idx + 1}. `}
                      </strong>
                      {q.questionText}
                    </div>
                  ))}
                </div>
              ) : (
                <div>
                  <Alert type="warning">
                    No standard numbered questions were detected automatically.
                    Review the raw extracted text below:
                  </Alert>
                  <pre
                    style={{
                      whiteSpace: "pre-wrap",
                      fontSize: "0.84rem",
                      background: "var(--color-bg)",
                      padding: "14px",
                      borderRadius: "var(--radius)",
                      border: "1px solid var(--color-border)",
                    }}
                  >
                    {inspectModal.paper.extractedText || "No text available."}
                  </pre>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
