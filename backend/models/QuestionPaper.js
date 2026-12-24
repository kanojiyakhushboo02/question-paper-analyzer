import mongoose from "mongoose";

const questionPaperSchema = new mongoose.Schema({
  studentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Student",
    required: true,
    index: true,
  },
  filename: {
    type: String,
    required: true,
    trim: true,
  },
  storedFilePath: {
    type: String,
    required: true,
  },
  fileSize: {
    type: Number,
    required: true,
  },
  subject: {
    type: String,
    required: [true, "Subject name is required."],
    trim: true,
    index: true,
  },
  year: {
    type: Number,
    required: [true, "Academic year is required."],
    min: 1990,
    max: 2100,
    index: true,
  },
  semester: {
    type: String,
    trim: true,
    default: "",
  },
  extractedText: {
    type: String,
    default: "",
  },
  questionCount: {
    type: Number,
    default: 0,
  },
  uploadDate: {
    type: Date,
    default: Date.now,
  },
});

questionPaperSchema.index({ studentId: 1, uploadDate: -1 });
questionPaperSchema.index({ studentId: 1, subject: 1, year: 1 });

const QuestionPaper = mongoose.model("QuestionPaper", questionPaperSchema);
export default QuestionPaper;
