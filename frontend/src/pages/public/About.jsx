const objectives = [
  "Let students upload previous-year question papers in PDF format.",
  "Keep every student's papers organised and private to their own account.",
  "Identify questions that are repeated across multiple papers of a subject.",
  "Show how many times each question appeared and in which years.",
  "Reduce the time students spend comparing papers manually.",
];

const workflow = [
  "Create an account and log in.",
  "Upload question papers with the subject, year and semester.",
  "Choose a subject and select two or more of its papers.",
  "The system reads the PDFs and separates them into individual questions.",
  "Questions are compared, first by exact match and then by similar meaning.",
  "Repeated questions are shown with their frequency and years.",
];

const techStack = [
  {
    title: "Frontend",
    items: ["React.js with Vite", "React Router DOM", "Axios", "Lucide React icons"],
  },
  {
    title: "Backend",
    items: ["Node.js", "Express.js", "REST API", "JWT authentication"],
  },
  {
    title: "Database",
    items: ["MongoDB", "Mongoose"],
  },
  {
    title: "PDF and AI processing",
    items: ["Python", "PyMuPDF", "Sentence Transformers", "Cosine similarity"],
  },
];

export default function About() {
  return (
    <>
      <div className="page-header">
        <div className="container">
          <h1>About Us</h1>
          <p>
            Learn what Question Paper Pattern Analyzer is, why we built it and
            how it works.
          </p>
        </div>
      </div>

      <section className="section">
        <div className="container content-narrow">
          <div className="about-block">
            <h2>Project Introduction</h2>
            <p>
              Question Paper Pattern Analyzer (PaperAnalyzer) is a web
              application that helps students study previous-year university
              question papers. Students upload their papers, and the system
              finds the questions that appear more than once.
            </p>
          </div>

          <div className="about-block">
            <h2>Problem Statement</h2>
            <p>
              Before exams, students collect question papers from several years
              and compare them by hand to find the questions that keep
              appearing. This is slow, tiring and easy to get wrong,
              especially when there are many papers for a subject. This project
              automates that comparison.
            </p>
          </div>

          <div className="about-block">
            <h2>Project Objectives</h2>
            <ul className="bullet-list">
              {objectives.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>

          <div className="about-block">
            <h2>How the Application Works</h2>
            <ol className="numbered-list">
              {workflow.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ol>
          </div>

          <div className="about-block">
            <h2>Technology Stack</h2>
            <div className="tech-grid">
              {techStack.map((group) => (
                <div key={group.title} className="card tech-card">
                  <h3>{group.title}</h3>
                  <ul>
                    {group.items.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>

          <div className="note-box">
            PaperAnalyzer only finds repeated questions in papers you upload. It
            does not predict which questions will come in future exams.
          </div>
        </div>
      </section>
    </>
  );
}