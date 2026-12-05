import { useState } from "react";
import { ChevronDown } from "lucide-react";

const faqs = [
  {
    question: "What is Question Paper Pattern Analyzer?",
    answer:
      "It is a web application that helps students analyze previous-year university question papers. You upload papers as PDFs, select the papers of one subject, and the system shows which questions were repeated, how many times, and in which years.",
  },
  {
    question: "How can I upload question papers?",
    answer:
      "After logging in, open Upload Papers from the sidebar. Enter the subject name, choose the examination year and semester, select your PDF file and click Upload.",
  },
  {
    question: "Which file format is supported?",
    answer:
      "Only PDF files are supported, and they must contain selectable text. Scanned PDFs that are only images are not supported yet. Files must also be within the maximum size limit shown on the upload page.",
  },
  {
    question: "How does repeated question detection work?",
    answer:
      "The system reads the text of each selected paper, splits it into individual questions and compares them. First it finds exact or near-exact matches after cleaning the text. Then it uses AI to find questions that are worded differently but have a similar meaning. These similar questions are labelled separately so you can tell them apart. The system does not predict future exam questions.",
  },
  {
    question: "Can I upload multiple question papers?",
    answer:
      "Yes. You can upload as many papers as you like. To analyze a subject, select two or more of its papers and compare them together.",
  },
  {
    question: "Can I see the years in which a question appeared?",
    answer:
      "Yes. Every repeated question is shown with the number of times it appeared and the years of the papers it was found in.",
  },
  {
    question: "Are my uploaded papers stored securely?",
    answer:
      "Your papers are linked to your account, and only you can view or delete them. Passwords are stored in hashed form, never as plain text, and you must be logged in to access your papers. This is a college project, so please avoid uploading confidential documents.",
  },
];

export default function FAQ() {
  const [openIndex, setOpenIndex] = useState(null);

  const toggle = (index) => {
    // Clicking the open question closes it, clicking another opens that one
    setOpenIndex(openIndex === index ? null : index);
  };

  return (
    <>
      <div className="page-header">
        <div className="container">
          <h1>Frequently Asked Questions</h1>
          <p>Quick answers to common questions about PaperAnalyzer.</p>
        </div>
      </div>

      <section className="section">
        <div className="container faq-list">
          {faqs.map((item, index) => {
            const isOpen = openIndex === index;
            return (
              <div key={item.question} className={isOpen ? "faq-item open" : "faq-item"}>
                <button
                  className="faq-question"
                  onClick={() => toggle(index)}
                  aria-expanded={isOpen}
                >
                  <span>{item.question}</span>
                  <ChevronDown size={20} className="faq-chevron" />
                </button>
                {isOpen && <p className="faq-answer">{item.answer}</p>}
              </div>
            );
          })}
        </div>
      </section>
    </>
  );
}