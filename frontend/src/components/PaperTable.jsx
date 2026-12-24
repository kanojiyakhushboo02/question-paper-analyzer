import { Download, Eye, FileText, ListChecks, Trash2 } from "lucide-react";
import Button from "./Button.jsx";
import PaperCard from "./PaperCard.jsx";

export default function PaperTable({
  papers,
  onViewPdf,
  onDownloadPdf,
  onInspectQuestions,
  onDelete,
  deletingId = null,
}) {
  return (
    <>
      <div className="card table-wrap" style={{ padding: 0 }}>
        <table className="papers-table">
          <thead>
            <tr>
              <th>Filename</th>
              <th>Subject</th>
              <th>Year</th>
              <th>Semester</th>
              <th>Questions</th>
              <th>Upload Date</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {papers.map((paper) => (
              <tr key={paper.id}>
                <td>
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "8px",
                      fontWeight: 600,
                    }}
                  >
                    <FileText size={16} color="var(--color-primary)" />
                    <span>{paper.filename}</span>
                  </div>
                </td>
                <td>{paper.subject}</td>
                <td>{paper.year}</td>
                <td>{paper.semester ? `Sem ${paper.semester}` : "—"}</td>
                <td>{paper.questionCount ?? 0}</td>
                <td>{new Date(paper.uploadDate).toLocaleDateString()}</td>
                <td>
                  <div className="table-actions">
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => onInspectQuestions(paper)}
                      title="Review extracted questions"
                    >
                      <ListChecks size={14} />
                      Questions
                    </Button>
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => onViewPdf(paper)}
                      title="View PDF"
                    >
                      <Eye size={14} />
                      View
                    </Button>
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => onDownloadPdf(paper)}
                      title="Download PDF"
                    >
                      <Download size={14} />
                    </Button>
                    <Button
                      variant="danger"
                      size="sm"
                      disabled={deletingId === paper.id}
                      onClick={() => onDelete(paper)}
                      title="Delete paper"
                    >
                      <Trash2 size={14} />
                      {deletingId === paper.id ? "..." : "Delete"}
                    </Button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="papers-cards-mobile">
        {papers.map((paper) => (
          <PaperCard
            key={paper.id}
            paper={paper}
            onViewPdf={onViewPdf}
            onDownloadPdf={onDownloadPdf}
            onInspectQuestions={onInspectQuestions}
            onDelete={onDelete}
            deleting={deletingId === paper.id}
          />
        ))}
      </div>
    </>
  );
}
