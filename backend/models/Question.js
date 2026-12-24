import mongoose from "mongoose";

const questionSchema = new mongoose.Schema({
  studentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Student",
    required: true,
    index: true,
  },
  paperId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "QuestionPaper",
    required: true,
    index: true,
  },
  questionText: {
    type: String,
    required: true,
    trim: true,
  },
  normalizedText: {
    type: String,
    required: true,
    trim: true,
    index: true,
  },
  questionNumber: {
    type: String,
    default: "",
  },
  subject: {
    type: String,
    required: true,
    trim: true,
  },
  year: {
    type: Number,
    required: true,
  },
});

questionSchema.index({ studentId: 1, paperId: 1 });
questionSchema.index({ studentId: 1, normalizedText: 1 });

const Question = mongoose.model("Question", questionSchema);
export default Question;
