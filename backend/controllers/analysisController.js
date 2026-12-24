import mongoose from "mongoose";
import QuestionPaper from "../models/QuestionPaper.js";
import Question from "../models/Question.js";
import { analyzeRepeatedQuestions } from "../services/pythonService.js";

export async function analyzeRepeated(req, res, next) {
  try {
    const { paperIds, similarityThreshold = 0.74 } = req.body;

    if (!Array.isArray(paperIds) || paperIds.length < 2) {
      return res.status(400).json({
        message: "Please select at least 2 question papers to analyze repeated questions.",
      });
    }

    const uniquePaperIds = [...new Set(paperIds.map(String))];
    const allValidIds = uniquePaperIds.every((id) => mongoose.Types.ObjectId.isValid(id));
    if (!allValidIds) {
      return res.status(400).json({ message: "One or more selected paper IDs are invalid." });
    }

    const threshold = Number(similarityThreshold);
    if (Number.isNaN(threshold) || threshold < 0.5 || threshold > 0.99) {
      return res.status(400).json({
        message: "Similarity threshold must be between 0.50 and 0.99.",
      });
    }

    const ownedPapers = await QuestionPaper.find({
      _id: { $in: uniquePaperIds },
      studentId: req.student._id,
    })
      .select("_id filename subject year")
      .lean();

    if (ownedPapers.length !== uniquePaperIds.length) {
      return res.status(403).json({
        message: "One or more selected papers were not found or do not belong to your account.",
      });
    }

    const paperLookup = new Map(ownedPapers.map((p) => [String(p._id), p]));

    const questions = await Question.find({
      paperId: { $in: uniquePaperIds },
      studentId: req.student._id,
    })
      .select("_id paperId questionText normalizedText subject year")
      .lean();

    if (questions.length === 0) {
      return res.json({
        repeatedQuestions: [],
        summary: {
          totalPapersAnalyzed: ownedPapers.length,
          totalQuestionsAnalyzed: 0,
          repeatedGroupsCount: 0,
          similarityThreshold: threshold,
          subjects: [...new Set(ownedPapers.map((p) => p.subject))],
          years: [...new Set(ownedPapers.map((p) => p.year))].sort((a, b) => a - b),
        },
      });
    }

    const pythonPayload = questions.map((q) => {
      const paper = paperLookup.get(String(q.paperId));
      return {
        id: String(q._id),
        paper_id: String(q.paperId),
        paper_filename: paper?.filename || "",
        question_text: q.questionText,
        normalized_text: q.normalizedText,
        subject: q.subject,
        year: q.year,
      };
    });

    const analysisResult = await analyzeRepeatedQuestions(pythonPayload, threshold);

    res.json({
      repeatedQuestions: analysisResult.repeated_questions || [],
      summary: {
        totalPapersAnalyzed: ownedPapers.length,
        totalQuestionsAnalyzed: questions.length,
        repeatedGroupsCount: (analysisResult.repeated_questions || []).length,
        similarityThreshold: threshold,
        subjects: [...new Set(ownedPapers.map((p) => p.subject))].sort(),
        years: [...new Set(ownedPapers.map((p) => p.year))].sort((a, b) => a - b),
      },
    });
  } catch (err) {
    next(err);
  }
}
