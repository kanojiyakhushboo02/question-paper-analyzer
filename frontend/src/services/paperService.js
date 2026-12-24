import api, { getApiErrorMessage } from "./api.js";

export async function uploadPaper(formData) {
  try {
    const response = await api.post("/api/papers/upload", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return response.data;
  } catch (err) {
    throw new Error(
      getApiErrorMessage(err, "Failed to upload question paper."),
      { cause: err }
    );
  }
}

export async function listPapers(params = {}) {
  try {
    const response = await api.get("/api/papers", { params });
    return response.data;
  } catch (err) {
    throw new Error(
      getApiErrorMessage(err, "Failed to load uploaded papers."),
      { cause: err }
    );
  }
}

export async function getDashboardStats() {
  try {
    const response = await api.get("/api/papers/stats");
    return response.data;
  } catch (err) {
    throw new Error(
      getApiErrorMessage(err, "Failed to load dashboard stats."),
      { cause: err }
    );
  }
}

export async function getPaperDetails(paperId) {
  try {
    const response = await api.get(`/api/papers/${paperId}`);
    return response.data;
  } catch (err) {
    throw new Error(getApiErrorMessage(err, "Failed to load paper details."), {
      cause: err,
    });
  }
}

export async function openPaperPdf(paperId, filename = "paper.pdf", download = false) {
  try {
    const response = await api.get(`/api/papers/${paperId}/file`, {
      responseType: "blob",
    });
    const blobUrl = window.URL.createObjectURL(
      new Blob([response.data], { type: "application/pdf" })
    );
    if (download) {
      const link = document.createElement("a");
      link.href = blobUrl;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      link.remove();
    } else {
      window.open(blobUrl, "_blank", "noopener,noreferrer");
    }
    setTimeout(() => window.URL.revokeObjectURL(blobUrl), 60000);
  } catch (err) {
    throw new Error(getApiErrorMessage(err, "Failed to open PDF file."), {
      cause: err,
    });
  }
}

export async function deletePaper(paperId) {
  try {
    const response = await api.delete(`/api/papers/${paperId}`);
    return response.data;
  } catch (err) {
    throw new Error(getApiErrorMessage(err, "Failed to delete paper."), {
      cause: err,
    });
  }
}
