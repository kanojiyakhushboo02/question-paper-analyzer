import { Link } from "react-router-dom";
import { FileSearch, Mail, MapPin } from "lucide-react";

export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="footer">
      <div className="container footer-grid">
        <div>
          <div className="footer-brand">
            <FileSearch size={22} />
            PaperAnalyzer
          </div>
          <p>
            Question Paper Pattern Analyzer helps students find repeated
            questions in previous-year university question papers.
          </p>
        </div>

        <div>
          <h3>Quick Links</h3>
          <ul className="footer-links">
            <li><Link to="/">Home</Link></li>
            <li><Link to="/about">About Us</Link></li>
            <li><Link to="/contact">Contact Us</Link></li>
            <li><Link to="/faq">FAQ Assistant</Link></li>
            <li><Link to="/login">Login</Link></li>
            <li><Link to="/signup">Sign Up</Link></li>
          </ul>
        </div>

        <div>
          <h3>Contact</h3>
          <ul className="footer-contact">
            <li>
              <Mail size={16} />
              <span>support@paperanalyzer.example</span>
            </li>
            <li>
              <MapPin size={16} />
              <span>MCA Department, Your College Name</span>
            </li>
          </ul>
        </div>
      </div>

      <div className="footer-bottom">
        <div className="container">
          &copy; {year} PaperAnalyzer. MCA Mini Project. All rights reserved.
        </div>
      </div>
    </footer>
  );
}