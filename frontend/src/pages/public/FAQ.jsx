import FaqChatbot from "../../components/FaqChatbot.jsx";

export default function FAQ() {
  return (
    <>
      <div className="page-header">
        <div className="container">
          <h1>How can we help you?</h1>
          <p>
            Chat with our FAQ Assistant or pick a suggested question to learn
            how PaperAnalyzer works.
          </p>
        </div>
      </div>

      <section className="section">
        <div className="container">
          <FaqChatbot />
        </div>
      </section>
    </>
  );
}
