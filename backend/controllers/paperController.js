import fs from "fs";
import path from "path";
import QuestionPaper from "../models/QuestionPaper.js";
import Question from "../models/Question.js";
import {
  removeFileSafely,
  verifyPdfMagicBytes,
} from "../middleware/uploadMiddleware.js";
import { extractPdfQuestions } from "../services/pythonService.js";

export async function uploadPaper(req, res, next) {
  const uploadedFile = req.file;
  let paper;
  try {
    if (!uploadedFile) {
      return res.status(400).json({ message: "Please select a PDF file to upload." });
    }

    if (!verifyPdfMagicBytes(uploadedFile.path)) {
      await removeFileSafely(uploadedFile.path);
      return res.status(400).json({
        message: "The uploaded file does not appear to be a valid PDF document.",
      });
    }

    const subject = String(req.body.subject || "").trim();
    const yearNum = Number(req.body.year);
    const semester = String(req.body.semester || "").trim();

    if (!subject || subject.length < 2) {
      await removeFileSafely(uploadedFile.path);
      return res.status(400).json({ message: "Subject name is required (at least 2 characters)." });
    }
    if (!Number.isInteger(yearNum) || yearNum < 1990 || yearNum > 2100) {
      await removeFileSafely(uploadedFile.path);
      return res.status(400).json({
        message: "Academic year must be a valid four-digit year between 1990 and 2100.",
      });
    }

    const extraction = await extractPdfQuestions(uploadedFile.path);

    if (extraction.is_scanned || !extraction.extracted_text?.trim()) {
      await removeFileSafely(uploadedFile.path);
      return res.status(422).json({
        message:
          "This PDF appears to be scanned or contains no selectable text. OCR support is not available yet, so please upload a text-based PDF.",
      });
    }

    const extractedQuestions = Array.isArray(extraction.questions)
      ? extraction.questions
      : [];

    paper = await QuestionPaper.create({
      studentId: req.student._id,
      filename: uploadedFile.originalname,
      storedFilePath: uploadedFile.path,
      fileSize: uploadedFile.size,
      subject,
      year: yearNum,
      semester,
      extractedText: extraction.extracted_text,
      questionCount: extractedQuestions.length,
    });

    let savedQuestions = [];
    if (extractedQuestions.length > 0) {
      const docs = extractedQuestions.map((q) => ({
        studentId: req.student._id,
        paperId: paper._id,
        questionText: q.question_text,
        normalizedText: q.normalized_text,
        questionNumber: q.question_number || "",
        subject,
        year: yearNum,
      }));
      savedQuestions = await Question.insertMany(docs);
    }

    res.status(201).json({
      message:
        savedQuestions.length > 0
          ? `Paper uploaded and ${savedQuestions.length} questions extracted.`
          : "Paper uploaded and text extracted, but standard numbered questions could not be automatically segmented. Please review the extracted text.",
      paper: {
        id: paper._id,
        filename: paper.filename,
        fileSize: paper.fileSize,
        subject: paper.subject,
        year: paper.year,
        semester: paper.semester,
        questionCount: paper.questionCount,
        uploadDate: paper.uploadDate,
      },
      questions: savedQuestions.map((q) => ({
        id: q._id,
        questionNumber: q.questionNumber,
        questionText: q.questionText,
      })),
    });
  } catch (err) {
    if (paper) {
      try {
        await Question.deleteMany({
          paperId: paper._id,
          studentId: req.student._id,
        });
      } catch (cleanupError) {
        console.error(
          `Failed to remove questions for rolled-back paper ${paper._id}:`,
          cleanupError.message
        );
      }

      try {
        await paper.deleteOne();
      } catch (cleanupError) {
        console.error(
          `Failed to remove rolled-back paper ${paper._id}:`,
          cleanupError.message
        );
      }
    }

    if (uploadedFile?.path) {
      await removeFileSafely(uploadedFile.path);
    }
    next(err);
  }
}

export async function listPapers(req, res, next) {
  try {
    const { search = "", subject = "", year = "" } = req.query;
    const baseFilter = { studentId: req.student._id };

    const allStudentPapers = await QuestionPaper.find(baseFilter)
      .select("subject year")
      .lean();

    const subjects = [...new Set(allStudentPapers.map((p) => p.subject))].sort((a, b) =>
      a.localeCompare(b)
    );
    const years = [...new Set(allStudentPapers.map((p) => p.year))].sort((a, b) => b - a);

    const queryFilter = { ...baseFilter };
    if (search.trim()) {
      const escaped = search.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      queryFilter.$or = [
        { filename: { $regex: escaped, $options: "i" } },
        { subject: { $regex: escaped, $options: "i" } },
      ];
    }
    if (subject.trim()) {
      queryFilter.subject = subject.trim();
    }
    if (year.trim()) {
      const parsedYear = Number(year);
      if (!Number.isNaN(parsedYear)) {
        queryFilter.year = parsedYear;
      }
    }

    const papers = await QuestionPaper.find(queryFilter)
      .select("-extractedText -storedFilePath")
      .sort({ uploadDate: -1 })
      .lean();

    res.json({
      papers: papers.map((p) => ({
        id: p._id,
        filename: p.filename,
        fileSize: p.fileSize,
        subject: p.subject,
        year: p.year,
        semester: p.semester,
        questionCount: p.questionCount,
        uploadDate: p.uploadDate,
      })),
      filters: { subjects, years },
    });
  } catch (err) {
    next(err);
  }
}

export async function getDashboardStats(req, res, next) {
  try {
    const studentId = req.student._id;

    const [totalPapers, totalQuestions, recentPapers, repeatedGroups] =
      await Promise.all([
        QuestionPaper.countDocuments({ studentId }),
        Question.countDocuments({ studentId }),
        QuestionPaper.find({ studentId })
          .select("-extractedText -storedFilePath")
          .sort({ uploadDate: -1 })
          .limit(5)
          .lean(),
        Question.aggregate([
          { $match: { studentId } },
          {
            $group: {
              _id: "$normalizedText",
              distinctPapers: { $addToSet: "$paperId" },
            },
          },
          {
            $project: {
              paperCount: { $size: "$distinctPapers" },
            },
          },
          { $match: { paperCount: { $gte: 2 } } },
          { $count: "total" },
        ]),
      ]);

    const repeatedQuestionsCount = repeatedGroups[0]?.total || 0;

    res.json({
      stats: {
        totalPapers,
        totalQuestions,
        repeatedQuestionsCount,
      },
      recentPapers: recentPapers.map((p) => ({
        id: p._id,
        filename: p.filename,
        fileSize: p.fileSize,
        subject: p.subject,
        year: p.year,
        semester: p.semester,
        questionCount: p.questionCount,
        uploadDate: p.uploadDate,
      })),
    });
  } catch (err) {
    next(err);
  }
}

export async function getPaperById(req, res, next) {
  try {
    const paper = await QuestionPaper.findOne({
      _id: req.params.id,
      studentId: req.student._id,
    })
      .select("-storedFilePath")
      .lean();

    if (!paper) {
      return res.status(404).json({ message: "Question paper not found." });
    }

    const questions = await Question.find({
      paperId: paper._id,
      studentId: req.student._id,
    })
      .select("questionNumber questionText normalizedText subject year")
      .lean();

    res.json({
      paper: {
        id: paper._id,
        filename: paper.filename,
        fileSize: paper.fileSize,
        subject: paper.subject,
        year: paper.year,
        semester: paper.semester,
        questionCount: paper.questionCount,
        extractedText: paper.extractedText,
        uploadDate: paper.uploadDate,
      },
      questions: questions.map((q) => ({
        id: q._id,
        questionNumber: q.questionNumber,
        questionText: q.questionText,
        subject: q.subject,
        year: q.year,
      })),
    });
  } catch (err) {
    next(err);
  }
}

export async function downloadPaperFile(req, res, next) {
  try {
    const paper = await QuestionPaper.findOne({
      _id: req.params.id,
      studentId: req.student._id,
    }).lean();

    if (!paper) {
      return res.status(404).json({ message: "Question paper not found." });
    }

    if (!paper.storedFilePath || !fs.existsSync(paper.storedFilePath)) {
      return res.status(404).json({ message: "Stored PDF file could not be found." });
    }

    const safeFilename = path.basename(paper.filename).replace(/["\r\n]/g, "");
    res.setHeader("Content-Type", "application/pdf");
    res.setHeader("Content-Disposition", `inline; filename="${safeFilename}"`);
    fs.createReadStream(paper.storedFilePath).pipe(res);
  } catch (err) {
    next(err);
  }
}

export async function deletePaper(req, res, next) {
  try {
    const paper = await QuestionPaper.findOne({
      _id: req.params.id,
      studentId: req.student._id,
    });

    if (!paper) {
      return res.status(404).json({ message: "Question paper not found." });
    }

    await Question.deleteMany({
      paperId: paper._id,
      studentId: req.student._id,
    });

    const filePath = paper.storedFilePath;
    await paper.deleteOne();
    await removeFileSafely(filePath);

    res.json({ message: "Question paper deleted successfully." });
  } catch (err) {
    next(err);
  }
}
