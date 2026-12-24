import { useState } from "react";
import { ChevronDown, ChevronUp } from "lucide-react";

export default function QuestionCard({ index, group }) {
  const [showVariations, setShowVariations] = useState(
    group.match_type === "similar"
  );

  const isExact = group.match_type === "exact";

  return (
    <div className="card question-card">
      <div className="question-card-top">
        <span style={{ fontWeight: 700, color: "var(--color-muted)", fontSize: "0.85rem" }}>
          Question {index + 1}
        </span>
        <span className={isExact ? "badge badge-exact" : "badge badge-similar"}>
          {isExact ? "Exact Match" : "Semantically Similar"}
        </span>
      </div>

      <p className="question-title-text">
        &ldquo;{group.representative_question}&rdquo;
      </p>

      <div className="question-stats-row">
        <span className="repeat-count-pill">
          Repeated {group.repetition_count} times
        </span>

        <span>Appeared in:</span>
        {group.years.map((yr) => (
          <span key={yr} className="year-chip">
            {yr}
          </span>
        ))}

        {group.subjects?.length > 0 && (
          <span className="meta-pill">{group.subjects.join(", ")}</span>
        )}
      </div>

      {group.variations?.length > 0 && (
        <div className="variations-box">
          <button
            type="button"
            className="variations-toggle"
            onClick={() => setShowVariations((prev) => !prev)}
            style={{ display: "inline-flex", alignItems: "center", gap: "6px" }}
          >
            {showVariations ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
            {showVariations
              ? "Hide source question occurrences"
              : `View ${group.variations.length} source question occurrences`}
          </button>

          {showVariations && (
            <div className="variations-list">
              {group.variations.map((v, idx) => (
                <div key={`${v.paper_id}-${idx}`} className="variation-item">
                  <div>{v.question_text}</div>
                  <div className="variation-meta">
                    Paper: <strong>{v.paper_filename || "Uploaded PDF"}</strong> &middot;{" "}
                    Year: {v.year} &middot; Subject: {v.subject} &middot;{" "}
                    Similarity: {Math.round((v.similarity_score || 1) * 100)}%
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
