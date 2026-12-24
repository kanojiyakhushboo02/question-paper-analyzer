import mongoose from "mongoose";

const contactMessageSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, "Name is required."],
    trim: true,
    minlength: 2,
    maxlength: 100,
  },
  email: {
    type: String,
    required: [true, "Email is required."],
    trim: true,
    lowercase: true,
    match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, "Please enter a valid email address."],
  },
  subject: {
    type: String,
    required: [true, "Subject is required."],
    trim: true,
    maxlength: 150,
  },
  message: {
    type: String,
    required: [true, "Message is required."],
    trim: true,
    minlength: 10,
    maxlength: 3000,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

const ContactMessage = mongoose.model("ContactMessage", contactMessageSchema);
export default ContactMessage;
