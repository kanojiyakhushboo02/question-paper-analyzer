import api, { getApiErrorMessage } from "./api.js";

export async function analyzeRepeatedQuestions(paperIds, similarityThreshold = 0.74) {
  try {
    const response = await api.post("/api/analysis/repeated-questions", {
      paperIds,
      similarityThreshold,
    });
    return response.data;
  } catch (err) {
    throw new Error(
      getApiErrorMessage(err, "Failed to analyze repeated questions."),
      { cause: err }
    );
  }
}
