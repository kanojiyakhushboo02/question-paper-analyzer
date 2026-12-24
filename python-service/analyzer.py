import os
from collections import Counter, defaultdict
from typing import Any

MODEL_NAME = os.getenv("EMBEDDING_MODEL", "all-MiniLM-L6-v2")
_model: Any | None = None


def get_embedding_model() -> Any:
    global _model
    if _model is None:
        try:
            from sentence_transformers import SentenceTransformer
        except ImportError as exc:
            raise RuntimeError(
                "Semantic analysis requires the sentence-transformers package."
            ) from exc
        _model = SentenceTransformer(MODEL_NAME)
    return _model


def _content_tokens(normalized_text: str) -> set[str]:
    stop_words = {
        "a", "an", "the", "is", "are", "was", "were", "what", "which", "who",
        "how", "why", "when", "where", "define", "explain", "describe", "discuss",
        "write", "short", "note", "notes", "on", "of", "in", "to", "for", "and",
        "or", "with", "between", "differentiate", "compare", "list", "state",
        "briefly", "detail", "details", "its", "their", "your", "any", "two",
    }
    tokens = [t for t in normalized_text.split() if len(t) > 1 and t not in stop_words]
    return set(tokens)


def analyze_questions(
    questions: list[dict[str, Any]],
    similarity_threshold: float = 0.74,
) -> list[dict[str, Any]]:
    """
    Group exact and semantically similar questions across multiple papers.
    Only returns groups that appear in at least 2 distinct papers.
    """
    if not questions:
        return []

    from sklearn.metrics.pairwise import cosine_similarity

    # Step 1: Group exact normalized matches first
    exact_buckets: dict[tuple[str, str], list[dict[str, Any]]] = defaultdict(list)
    for q in questions:
        norm = q.get("normalized_text", "").strip()
        subject_key = str(q.get("subject", "")).strip().casefold()
        if norm:
            exact_buckets[(subject_key, norm)].append(q)

    bucket_keys = list(exact_buckets.keys())
    bucket_reps = [exact_buckets[k][0]["question_text"] for k in bucket_keys]

    # Step 2: Compute embeddings once per unique normalized question
    model = get_embedding_model()
    embeddings = model.encode(bucket_reps, normalize_embeddings=True)
    sim_matrix = cosine_similarity(embeddings)

    # Step 3: Cluster semantically similar buckets conservatively
    clusters: list[dict[str, Any]] = []
    # Sort buckets by frequency (desc) so common questions anchor clusters
    ordered_indices = sorted(
        range(len(bucket_keys)),
        key=lambda idx: len(exact_buckets[bucket_keys[idx]]),
        reverse=True,
    )

    for idx in ordered_indices:
        subject_key, norm_text = bucket_keys[idx]
        tokens = _content_tokens(norm_text)
        best_cluster = None
        best_score = -1.0

        for cluster in clusters:
            anchor_idx = cluster["anchor_idx"]
            anchor_subject, anchor_norm = bucket_keys[anchor_idx]
            if subject_key != anchor_subject:
                continue

            score = float(sim_matrix[idx][anchor_idx])

            if score < similarity_threshold:
                continue

            # Ensure all existing members in the cluster also meet a strict floor
            min_member_score = min(
                float(sim_matrix[idx][m_idx]) for m_idx in cluster["bucket_indices"]
            )
            if min_member_score < max(0.68, similarity_threshold - 0.08):
                continue

            # Guard against short questions matching only on a single shared topic word
            anchor_tokens = _content_tokens(anchor_norm)
            if tokens and anchor_tokens:
                overlap = tokens & anchor_tokens
                if len(tokens) <= 3 and len(anchor_tokens) <= 3 and len(overlap) == 0:
                    continue

            if score > best_score:
                best_score = score
                best_cluster = cluster

        if best_cluster is not None:
            best_cluster["bucket_indices"].append(idx)
            best_cluster["scores"][idx] = round(best_score, 3)
        else:
            clusters.append(
                {
                    "anchor_idx": idx,
                    "bucket_indices": [idx],
                    "scores": {idx: 1.0},
                }
            )

    # Step 4: Build results, counting DISTINCT papers (never double-counting same paper)
    results: list[dict[str, Any]] = []

    for cluster in clusters:
        items_with_scores: list[tuple[dict[str, Any], float]] = []
        for b_idx in cluster["bucket_indices"]:
            b_key = bucket_keys[b_idx]
            b_score = cluster["scores"][b_idx]
            for item in exact_buckets[b_key]:
                items_with_scores.append((item, b_score))

        # Deduplicate by paper_id so a question appearing twice in one paper counts once
        per_paper: dict[str, tuple[dict[str, Any], float]] = {}
        for item, score in items_with_scores:
            pid = str(item["paper_id"])
            if pid not in per_paper or score > per_paper[pid][1]:
                per_paper[pid] = (item, score)

        if len(per_paper) < 2:
            continue

        distinct_items = list(per_paper.values())
        years = sorted({int(item["year"]) for item, _ in distinct_items})
        subjects = sorted({str(item["subject"]) for item, _ in distinct_items})

        # Pick the most common phrasing as representative
        text_counts = Counter(item["question_text"] for item, _ in distinct_items)
        representative = text_counts.most_common(1)[0][0]

        distinct_norms = {
            bucket_keys[b_idx][1] for b_idx in cluster["bucket_indices"]
        }
        match_type = "exact" if len(distinct_norms) == 1 else "similar"

        variations = [
            {
                "question_text": item["question_text"],
                "paper_id": str(item["paper_id"]),
                "paper_filename": item.get("paper_filename", ""),
                "year": int(item["year"]),
                "subject": str(item["subject"]),
                "similarity_score": round(float(score), 3),
            }
            for item, score in sorted(distinct_items, key=lambda pair: pair[0]["year"])
        ]

        results.append(
            {
                "representative_question": representative,
                "repetition_count": len(per_paper),
                "years": years,
                "subjects": subjects,
                "match_type": match_type,
                "variations": variations,
            }
        )

    results.sort(
        key=lambda r: (r["repetition_count"], max(r["years"]) if r["years"] else 0),
        reverse=True,
    )
    return results
