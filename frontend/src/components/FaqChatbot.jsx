import { useEffect, useRef, useState } from "react";
import { Bot, Send, User } from "lucide-react";
import Button from "./Button.jsx";

const SUGGESTED_QUESTIONS = [
  "How do I upload a question paper?",
  "Which file formats are supported?",
  "How can I analyze repeated questions?",
  "Where can I view uploaded papers?",
  "How does repeated-question detection work?",
  "How do I create an account?",
];

const FAQ_ENTRIES = [
  {
    exact: "How do I upload a question paper?",
    keywords: ["upload", "add paper", "submit pdf", "upload paper"],
    answer:
      "To upload a question paper:\n1. Log in to your student account.\n2. Open 'Upload Papers' from the dashboard sidebar.\n3. Enter the Subject Name, Academic Year, and optional Semester.\n4. Drag and drop your PDF file or click 'Browse Files', then click 'Upload Paper'.",
  },
  {
    exact: "Which file formats are supported?",
    keywords: ["format", "file type", "pdf", "scanned", "ocr", "size"],
    answer:
      "Only text-based PDF (.pdf) files up to 10 MB are supported. Scanned image-only PDFs do not contain selectable text and are not supported because OCR is not available.",
  },
  {
    exact: "How can I analyze repeated questions?",
    keywords: ["analyze", "repeated", "select papers", "compare", "frequency"],
    answer:
      "Go to 'Analyze Questions' in the student sidebar, check two or more uploaded papers (or use 'Select All'), and click 'Analyze Repeated Questions'. The results will appear right below on the same page, showing repetition counts, years, and any similar question variations.",
  },
  {
    exact: "Where can I view uploaded papers?",
    keywords: ["view", "uploaded papers", "manage", "delete", "download", "find paper"],
    answer:
      "Open 'Uploaded Papers' from the student dashboard sidebar. There you can search by filename, filter by subject or academic year, view or download your PDFs, inspect extracted questions, or delete papers you no longer need.",
  },
  {
    exact: "How does repeated-question detection work?",
    keywords: ["detection", "work", "algorithm", "similarity", "sentence transformer", "cosine", "exact"],
    answer:
      "First, questions are extracted from your text-based PDFs and normalized (lowercased, punctuation and extra whitespace removed). Exact matches are grouped automatically. Then a Sentence Transformers model converts questions into embeddings and compares them using cosine similarity to group semantically similar questions. Occurrences in the same paper are not counted as multiple years.",
  },
  {
    exact: "How do I create an account?",
    keywords: ["create", "account", "register", "sign up", "signup"],
    answer:
      "Click 'Sign Up' in the top navigation bar (or 'Get Started' on the Home page), fill in your full name, email, and password (plus optional college/course/semester details), and submit. Once registered, log in to access your private Student Dashboard.",
  },
  {
    keywords: ["forgot", "reset", "password", "change password"],
    answer:
      "If you forgot your password, click 'Forgot password?' on the Login page to request a reset token. If you are already logged in, you can change your password anytime from the 'Profile' page.",
  },
  {
    keywords: ["security", "private", "safe", "other student", "access"],
    answer:
      "Every uploaded paper and extracted question is strictly tied to your student account via JWT authentication. Other students cannot view, download, or delete your files.",
  },
];

const FALLBACK_RESPONSE =
  "I'm a predefined FAQ assistant for PaperAnalyzer and I don't have an exact answer for that question yet. Please try one of the suggested questions above, or reach out through the Contact Us page for more help.";

function findBotReply(input) {
  const cleaned = input.trim().toLowerCase();
  if (!cleaned) return FALLBACK_RESPONSE;

  const exactMatch = FAQ_ENTRIES.find(
    (entry) => entry.exact && entry.exact.toLowerCase() === cleaned
  );
  if (exactMatch) return exactMatch.answer;

  let bestEntry = null;
  let bestScore = 0;

  for (const entry of FAQ_ENTRIES) {
    let score = 0;
    for (const kw of entry.keywords) {
      if (cleaned.includes(kw)) {
        score += kw.split(" ").length;
      }
    }
    if (score > bestScore) {
      bestScore = score;
      bestEntry = entry;
    }
  }

  return bestScore > 0 && bestEntry ? bestEntry.answer : FALLBACK_RESPONSE;
}

function getTimeLabel() {
  return new Date().toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function FaqChatbot() {
  const nextIdRef = useRef(2);
  const [messages, setMessages] = useState(() => [
    {
      id: 1,
      sender: "bot",
      text: "Hello! I am the PaperAnalyzer FAQ Assistant. Click any suggested question below or type your own question about uploading PDFs, accounts, or repeated-question analysis.",
      time: getTimeLabel(),
    },
  ]);
  const [input, setInput] = useState("");
  const messagesContainerRef = useRef(null);

  useEffect(() => {
    if (messages.length > 1 && messagesContainerRef.current) {
      messagesContainerRef.current.scrollTop =
        messagesContainerRef.current.scrollHeight;
    }
  }, [messages]);

  const sendMessage = (textToSend) => {
    const trimmed = textToSend.trim();
    if (!trimmed) return;

    const userId = nextIdRef.current;
    const botId = nextIdRef.current + 1;
    nextIdRef.current += 2;

    const userMsg = {
      id: userId,
      sender: "user",
      text: trimmed,
      time: getTimeLabel(),
    };

    const botMsg = {
      id: botId,
      sender: "bot",
      text: findBotReply(trimmed),
      time: getTimeLabel(),
    };

    setMessages((prev) => [...prev, userMsg, botMsg]);
    setInput("");
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    sendMessage(input);
  };

  return (
    <div className="card chatbot-shell">
      <div className="chatbot-header">
        <div className="chatbot-avatar bot" aria-hidden="true">
          <Bot size={20} />
        </div>
        <div>
          <div className="chatbot-header-title">PaperAnalyzer FAQ Assistant</div>
          <div className="chatbot-header-sub">
            Instant answers using predefined project help guides
          </div>
        </div>
      </div>

      <div className="chatbot-chips-wrap">
        <div className="chatbot-chips-label">Suggested questions</div>
        <div className="chatbot-chips">
          {SUGGESTED_QUESTIONS.map((question) => (
            <button
              key={question}
              type="button"
              className="chatbot-chip"
              onClick={() => sendMessage(question)}
            >
              {question}
            </button>
          ))}
        </div>
      </div>

      <div
        className="chatbot-messages"
        role="log"
        aria-live="polite"
        ref={messagesContainerRef}
      >
        {messages.map((msg) => (
          <div key={msg.id} className={`chat-msg ${msg.sender}`}>
            <div
              className={`chatbot-avatar ${msg.sender}`}
              aria-hidden="true"
            >
              {msg.sender === "bot" ? <Bot size={18} /> : <User size={18} />}
            </div>
            <div className="chat-bubble">
              {msg.text}
              <span className="chat-time">{msg.time}</span>
            </div>
          </div>
        ))}
      </div>

      <form className="chatbot-input-bar" onSubmit={handleSubmit}>
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask a question about PaperAnalyzer..."
          aria-label="Ask a question"
        />
        <Button type="submit" disabled={!input.trim()}>
          <Send size={16} />
          Send
        </Button>
      </form>
    </div>
  );
}
