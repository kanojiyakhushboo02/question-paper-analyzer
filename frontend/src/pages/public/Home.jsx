import { Upload, Repeat, TrendingUp } from "lucide-react";
import Button from "../../components/Button.jsx";

const features = [
  {
    icon: Upload,
    title: "Upload Question Papers",
    text: "Upload your previous-year question papers as PDF files and keep them organised by subject and year.",
  },
  {
    icon: Repeat,
    title: "Identify Repeated Questions",
    text: "Select papers of the same subject and let the system find the questions that appear again.",
  },
  {
    icon: TrendingUp,
    title: "Analyze Question Frequency",
    text: "See how many times each question appeared and in which years, so you can plan your preparation.",
  },
];

const steps = [
  {
    title: "Upload",
    text: "Upload your question papers.",
  },
  {
    title: "Analyze",
    text: "Analyze the selected papers.",
  },
  {
    title: "Discover",
    text: "Discover repeated questions.",
  },
];

export default function Home() {
  return (
    <>
      {/* Hero */}
      <section className="hero">
        <div className="container hero-grid">
          <div>
            <h1>Prepare Smarter with Previous-Year Question Paper Analysis.</h1>
            <p className="hero-text">
              Upload your previous-year question papers and easily discover
              repeated questions with our intelligent analysis system.
            </p>
            <div className="hero-actions">
              <Button to="/signup" size="lg">
                Get Started
              </Button>
              <Button to="/about" variant="secondary" size="lg">
                Learn More
              </Button>
            </div>
          </div>

          <div className="card">
            <div className="preview-label">Example result (illustration)</div>

            <div className="preview-item">
              <span className="badge badge-exact">Exact match</span>
              <p className="preview-question">
                Explain ACID properties in DBMS.
              </p>
              <div className="preview-meta">
                <span>Repeated 3 times</span>
                <span className="year-chip">2023</span>
                <span className="year-chip">2024</span>
                <span className="year-chip">2025</span>
              </div>
            </div>

            <div className="preview-item">
              <span className="badge badge-similar">Similar question</span>
              <p className="preview-question">What is database indexing?</p>
              <div className="preview-meta">
                <span>Repeated 2 times</span>
                <span className="year-chip">2024</span>
                <span className="year-chip">2025</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="section">
        <div className="container">
          <h2 className="section-title">Everything You Need</h2>
          <p className="section-subtitle">
            Stop comparing question papers by hand. Let the analyzer do the
            comparison for you.
          </p>
          <div className="grid-3">
            {features.map(({ icon: Icon, title, text }) => (
              <div key={title} className="card card-hover feature-card">
                <div className="icon-box">
                  <Icon size={24} />
                </div>
                <h3>{title}</h3>
                <p>{text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="section section-alt">
        <div className="container">
          <h2 className="section-title">How It Works</h2>
          <p className="section-subtitle">Three simple steps.</p>
          <div className="grid-3">
            {steps.map((step, index) => (
              <div key={step.title} className="step">
                <div className="step-number">{index + 1}</div>
                <h3>{step.title}</h3>
                <p>{step.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* About project preview */}
      <section className="section">
        <div className="container">
          <div className="card about-preview">
            <div>
              <h2>About the Project</h2>
              <p>
                Question Paper Pattern Analyzer is an MCA mini project built to
                save students from manually comparing many question papers. It
                finds repeated questions from papers you upload and shows how
                often, and in which years, each one appeared.
              </p>
            </div>
            <Button to="/about" variant="secondary">
              Read More
            </Button>
          </div>
        </div>
      </section>
    </>
  );
}