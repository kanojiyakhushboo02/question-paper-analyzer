# Question Paper Pattern Analyzer (PaperAnalyzer)

An MCA mini-project built with React, Node.js, Express, MongoDB, and a Python NLP microservice. Students can register, log in, upload previous-year PDF question papers, manage their papers, and analyze exact as well as semantically similar repeated questions across multiple years.

## Features

- **Public Website**: Home page, About page, Contact Us form (stored in MongoDB), and a chatbot-style **FAQ Assistant** with suggested question chips and predefined answers.
- **Student Authentication**: Registration, Login, Forgot Password request flow, bcrypt password hashing, JWT authentication, and protected dashboard routes.
- **PDF Upload & Question Extraction**: Drag-and-drop PDF upload with file type/size validation, private per-student file storage, PyMuPDF text extraction, modular question segmentation (`1.`, `1)`, `Q1.`, `Question 1.`, `a)`), and explicit rejection of scanned image-only PDFs (no OCR).
- **Manage Uploaded Papers**: Search by filename/subject, filter by subject and year, view/download PDFs securely, inspect extracted questions, and safely delete papers.
- **Repeated Question Analysis**: Select multiple papers, normalize text, detect exact matches and semantically similar questions using Sentence Transformers (`all-MiniLM-L6-v2`) and cosine similarity, count distinct paper appearances and years, and review source variations.
- **Student Profile**: View and update profile information, change password, and log out.

## Technology Stack

- **Frontend**: React 19, Vite, React Router DOM, Axios, Lucide React, CSS3
- **Backend**: Node.js, Express.js, Mongoose, JWT (`jsonwebtoken`), `bcryptjs`, Multer, Helmet
- **Database**: MongoDB
- **PDF & NLP Service**: Python, FastAPI, PyMuPDF (`fitz`), Sentence Transformers, scikit-learn

## Folder Structure

```text
question-paper-analyzer/
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── layouts/
│   │   ├── pages/
│   │   │   ├── public/
│   │   │   ├── auth/
│   │   │   └── student/
│   │   ├── services/
│   │   ├── styles/
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   ├── .env.example
│   └── package.json
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── services/
│   ├── uploads/
│   ├── app.js
│   ├── server.js
│   ├── .env.example
│   └── package.json
├── python-service/
│   ├── extractor.py
│   ├── analyzer.py
│   ├── app.py
│   ├── requirements.txt
│   └── .env.example
├── sample-papers/
├── .gitignore
└── README.md
```

## Prerequisites

- **Node.js** (v18+ recommended)
- **Python** (3.10+ recommended)
- **MongoDB** (local `mongod` or MongoDB Atlas connection URI)

## Installation & Setup

### 1. Environment Variables

Create `.env` files from the provided examples:

**`backend/.env`**:
```env
PORT=5000
NODE_ENV=development
MONGO_URI=mongodb://127.0.0.1:27017/question_paper_analyzer
JWT_SECRET=replace_with_a_strong_random_secret_at_least_32_chars
FRONTEND_ORIGIN=http://localhost:5173
PYTHON_SERVICE_URL=http://127.0.0.1:8000
MAX_FILE_SIZE_MB=10
```

**`python-service/.env`** (optional):
```env
PORT=8000
EMBEDDING_MODEL=all-MiniLM-L6-v2
DEFAULT_SIMILARITY_THRESHOLD=0.74
```

**`frontend/.env`** (optional — leave unset in Vite dev to use the `/api` proxy):
```env
VITE_API_URL=http://localhost:5000
```

### 2. Install Dependencies

**Frontend:**
```bash
cd frontend
npm install
```

**Backend:**
```bash
cd backend
npm install
```

**Python NLP Service:**
```bash
cd python-service
python -m venv .venv
# Windows PowerShell:
.venv\Scripts\Activate.ps1
# macOS/Linux:
# source .venv/bin/activate
pip install -r requirements.txt
```

## Running the Application

Start MongoDB first (if running locally):
```bash
mongod --dbpath ./backend/data/db
```

1. **Start Python Service** (`http://127.0.0.1:8000`):
```bash
cd python-service
.venv\Scripts\python.exe app.py
```

2. **Start Node.js Backend** (`http://localhost:5000`):
```bash
cd backend
npm run dev
```

3. **Start React Frontend** (`http://localhost:5173`):
```bash
cd frontend
npm run dev
```

## Sample Data

Sample text-based PDF question papers are included in `sample-papers/` (`DBMS_2022.pdf`, `DBMS_2023.pdf`, `DBMS_2025.pdf`, plus `scanned_sample.pdf` to test scanned-PDF rejection). Upload them through the **Upload Papers** page and run **Analyze Repeated Questions** to see repeated exact and semantically similar questions.

## API Overview

- `GET /api/health` — Backend, MongoDB, and Python service status
- `POST /api/auth/register` — Register a student account
- `POST /api/auth/login` — Authenticate and receive a JWT
- `GET /api/auth/me` — Get currently authenticated student
- `POST /api/auth/forgot-password` — Request a password reset token
- `POST /api/auth/reset-password` — Reset password using token
- `POST /api/papers/upload` — Upload PDF, extract text and questions
- `GET /api/papers` — List logged-in student's papers (with `search`, `subject`, `year`)
- `GET /api/papers/stats` — Dashboard summary statistics
- `GET /api/papers/:id` — Get paper metadata and extracted questions
- `GET /api/papers/:id/file` — Authenticated PDF stream/download
- `DELETE /api/papers/:id` — Delete paper, questions, and stored PDF
- `POST /api/analysis/repeated-questions` — Analyze selected paper IDs for repeated questions
- `GET /api/profile` & `PUT /api/profile` — View/update profile or change password
- `POST /api/contact` — Submit contact form message to MongoDB

## Known Limitations

- **No OCR support**: Only text-based PDFs with selectable text are supported; scanned image-only PDFs are rejected with an explanatory message.
- **Email delivery**: `POST /api/auth/forgot-password` generates and stores a hashed reset token in MongoDB, but no external SMTP email provider is configured by default.
- **No future prediction**: The analyzer identifies repeated patterns across your uploaded papers only; it does not predict future exam questions.
- **First-run model download**: The Sentence Transformers model (`all-MiniLM-L6-v2`) downloads from Hugging Face on first run and is cached locally afterward.
