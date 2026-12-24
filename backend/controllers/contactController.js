import ContactMessage from "../models/ContactMessage.js";

export async function submitContact(req, res, next) {
  try {
    const { name, email, subject, message } = req.body;

    if (!name || name.trim().length < 2) {
      return res.status(400).json({ message: "Name must be at least 2 characters." });
    }
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      return res.status(400).json({ message: "Please provide a valid email address." });
    }
    if (!subject || !subject.trim()) {
      return res.status(400).json({ message: "Subject is required." });
    }
    if (!message || message.trim().length < 10) {
      return res.status(400).json({ message: "Message must be at least 10 characters." });
    }

    const saved = await ContactMessage.create({
      name: name.trim(),
      email: email.trim().toLowerCase(),
      subject: subject.trim(),
      message: message.trim(),
    });

    res.status(201).json({
      message: "Thank you! Your message has been received.",
      id: saved._id,
    });
  } catch (err) {
    next(err);
  }
}
