import axios from "axios";

const getClient = () =>
  axios.create({
    baseURL: process.env.PYTHON_SERVICE_URL || "http://127.0.0.1:8000",
    timeout: 120000,
  });

export async function extractPdfQuestions(filePath) {
  try {
    const response = await getClient().post("/extract", {
      file_path: filePath,
    });
    return response.data;
  } catch (err) {
    if (err.response?.data?.detail) {
      const error = new Error(err.response.data.detail);
      error.statusCode = err.response.status || 422;
      throw error;
    }
    const error = new Error(
      "PDF processing service is unavailable. Please ensure the Python service is running."
    );
    error.statusCode = 503;
    throw error;
  }
}

export async function analyzeRepeatedQuestions(questions, similarityThreshold = 0.74) {
  try {
    const response = await getClient().post("/analyze", {
      questions,
      similarity_threshold: similarityThreshold,
    });
    return response.data;
  } catch (err) {
    if (err.response?.data?.detail) {
      const error = new Error(err.response.data.detail);
      error.statusCode = err.response.status || 422;
      throw error;
    }
    const error = new Error(
      "Question analysis service is unavailable. Please ensure the Python service is running."
    );
    error.statusCode = 503;
    throw error;
  }
}

export async function checkPythonHealth() {
  try {
    const response = await getClient().get("/health", { timeout: 3000 });
    return response.data;
  } catch {
    return null;
  }
}
