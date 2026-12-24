import FaqChatbot from "../../components/FaqChatbot.jsx";

export default function FaqAssistant() {
  return (
    <>
      <div className="page-head">
        <h1>How can we help you?</h1>
        <p>
          Use the FAQ Assistant below for quick guidance on uploading PDFs,
          managing papers, and running repeated-question analysis.
        </p>
      </div>

      <FaqChatbot />
    </>
  );
}
