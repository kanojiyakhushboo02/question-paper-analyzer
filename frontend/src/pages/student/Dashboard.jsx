import { useEffect, useState } from "react";
import { FileText, HelpCircle, Repeat, Upload, Files, Sparkles } from "lucide-react";
import { useAuth } from "../../context/AuthContext.jsx";
import { getDashboardStats } from "../../services/paperService.js";
import StatCard from "../../components/StatCard.jsx";
import PaperCard from "../../components/PaperCard.jsx";
import Button from "../../components/Button.jsx";
import LoadingSpinner from "../../components/LoadingSpinner.jsx";
import Alert from "../../components/Alert.jsx";

export default function Dashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    totalPapers: 0,
    totalQuestions: 0,
    repeatedQuestionsCount: 0,
  });
  const [recentPapers, setRecentPapers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    getDashboardStats()
      .then((data) => {
        if (!active) return;
        setStats(data.stats);
        setRecentPapers(data.recentPapers || []);
      })
      .catch((err) => {
        if (!active) return;
        setError(err.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return <LoadingSpinner message="Loading your dashboard..." />;
  }

  return (
    <>
      <div className="page-head">
        <h1>Welcome back, Student!</h1>
        <p>
          Signed in as <strong>{user?.name}</strong>
          {user?.course ? ` (${user.course}` : ""}
          {user?.course && user?.semester ? `, Semester ${user.semester})` : user?.course ? ")" : ""}
        </p>
      </div>

      {error && <Alert type="error">{error}</Alert>}

      <div className="stats-grid">
        <StatCard
          icon={FileText}
          label="Total Uploaded Papers"
          value={stats.totalPapers}
        />
        <StatCard
          icon={HelpCircle}
          label="Total Questions"
          value={stats.totalQuestions}
        />
        <StatCard
          icon={Repeat}
          label="Repeated Questions Found"
          value={stats.repeatedQuestionsCount}
        />
      </div>

      <div className="quick-actions">
        <Button to="/upload">
          <Upload size={17} />
          Upload New Paper
        </Button>
        <Button to="/papers" variant="secondary">
          <Files size={17} />
          View Uploaded Papers
        </Button>
        <Button to="/analyze" variant="secondary">
          <Sparkles size={17} />
          Analyze Questions
        </Button>
      </div>

      <div className="card">
        <div className="section-card-header">
          <h2>Recently Uploaded Papers</h2>
          {recentPapers.length > 0 && (
            <Button to="/papers" variant="ghost" size="sm">
              View All
            </Button>
          )}
        </div>

        {recentPapers.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">
              <Upload size={24} />
            </div>
            <h3>No question papers uploaded yet</h3>
            <p>
              Upload your previous-year PDF question papers to extract questions
              and discover repeated patterns.
            </p>
            <Button to="/upload">Upload Your First Paper</Button>
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
            {recentPapers.map((paper) => (
              <PaperCard key={paper.id} paper={paper} compact />
            ))}
          </div>
        )}
      </div>
    </>
  );
}
