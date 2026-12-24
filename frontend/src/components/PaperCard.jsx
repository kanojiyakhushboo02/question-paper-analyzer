import { Calendar, Download, Eye, FileText, ListChecks, Trash2 } from "lucide-react";
import Button from "./Button.jsx";

export default function PaperCard({
  paper,
  onViewPdf,
  onDownloadPdf,
  onInspectQuestions,
  onDelete,
  deleting = false,
  compact = false,
}) {
  const formattedDate = new Date(paper.uploadDate).toLocaleDateString();

  return (
    <div className="card">
      <div className="paper-card-row">
        <div>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "8px",
              fontWeight: 600,
              wordBreak: "break-word",
            }}
          >
            <FileText size={18} color="var(--color-primary)" />
            <span>{paper.filename}</span>
          </div>

          <div className="paper-meta-tags">
            <span className="meta-pill">{paper.subject}</span>
            <span className="meta-pill">
              <Calendar size={12} /> {paper.year}
            </span>
            {paper.semester && (
              <span className="meta-pill">Sem {paper.semester}</span>
            )}
            <span className="meta-pill">
              {paper.questionCount ?? 0} questions
            </span>
            <span className="meta-pill">Uploaded {formattedDate}</span>
          </div>
        </div>

        {!compact && (
          <div className="table-actions">
            {onInspectQuestions && (
              <Button
                variant="secondary"
                size="sm"
                onClick={() => onInspectQuestions(paper)}
              >
                <ListChecks size={15} />
                Questions
              </Button>
            )}
            {onViewPdf && (
              <Button
                variant="secondary"
                size="sm"
                onClick={() => onViewPdf(paper)}
              >
                <Eye size={15} />
                View
              </Button>
            )}
            {onDownloadPdf && (
              <Button
                variant="secondary"
                size="sm"
                onClick={() => onDownloadPdf(paper)}
              >
                <Download size={15} />
                Download
              </Button>
            )}
            {onDelete && (
              <Button
                variant="danger"
                size="sm"
                disabled={deleting}
                onClick={() => onDelete(paper)}
              >
                <Trash2 size={15} />
                Delete
              </Button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
