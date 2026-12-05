
# VITAL VISION
### AI-Powered Medical Imaging Analysis Platform

VITAL VISION is an AI-assisted medical imaging research platform designed to support the analysis and interpretation of medical images using modern AI technology.

The platform integrates a React-based frontend, FastAPI backend, and Google MedGemma 1.5 4B model hosted through Modal to generate structured medical imaging insights.

> **Important:** VITAL VISION is an educational and research prototype. It is not a substitute for professional medical advice, diagnosis, or treatment. All AI-generated findings must be reviewed by qualified healthcare professionals.

---

## Overview

VITAL VISION aims to make AI-assisted medical image analysis more accessible through an intuitive interface and an integrated inference pipeline.

### Key Features

- **AI-Powered Image Analysis:** Uses Google MedGemma 1.5 4B for medical image interpretation.
- **Multiple Image Formats:** Supports PNG, JPG, DICOM, and NIfTI uploads.
- **Medical Imaging Reports:** Generates AI-assisted technical and simplified reports.
- **Patient Context:** Allows additional patient information to guide analysis.
- **Modality-Aware Analysis:** Supports imaging-specific analysis workflows.
- **Image Comparison:** Provides a workflow for comparing current and previous medical images.
- **MRI Walkthrough:** Includes a guided MRI demonstration workflow.
- **Interactive Dashboard:** Provides an interface for uploading images and viewing analysis results.
- **Backend Health Monitoring:** Displays backend and inference service status.

---

## Technology Stack

| Component | Technology |
|---|---|
| Frontend | React.js |
| Build Tool | Vite |
| Styling | CSS |
| Backend | Python, FastAPI |
| AI Model | Google MedGemma 1.5 4B |
| AI Deployment | Modal |
| API Communication | Axios |
| Medical Imaging | DICOM and NIfTI support |

---

## Project Architecture

```text
VITAL-VISION/
│
├── backend/
│   ├── main.py
│   ├── routers/
│   ├── services/
│   ├── uploads/
│   └── requirements.txt
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── utils/
│   │   └── App.jsx
│   ├── index.html
│   └── package.json
│
├── modal/
│   └── AI inference deployment files
│
├── datasets/
├── samples/
├── scripts/
├── docs/
├── .env.example
├── .gitignore
└── README.md
```

---

## Getting Started

### 1. Clone the Repository

```bash
git clone https://github.com/Monisha-2205/VITAL-VISION.git
cd VITAL-VISION
```

### 2. Backend Setup

Open a terminal:

```bash
cd backend
```

Create a virtual environment:

```bash
python -m venv .venv
```

Activate it on Windows:

```powershell
.venv\Scripts\Activate.ps1
```

Install dependencies:

```bash
pip install -r requirements.txt
```

Configure the required environment variables using the project's `.env.example` file.

Start the backend:

```bash
uvicorn main:app --reload
```

Backend address:

```text
http://127.0.0.1:8000
```

Health check:

```text
http://127.0.0.1:8000/api/health
```

### 3. Frontend Setup

Open another terminal:

```bash
cd frontend
```

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

Frontend address:

```text
http://localhost:5173
```

---

## AI Inference Architecture

VITAL VISION uses Google MedGemma 1.5 4B as its medical imaging AI model.

The inference architecture consists of:

1. User uploads a medical image through the frontend.
2. The frontend communicates with the FastAPI backend.
3. The backend processes the image and relevant patient context.
4. The inference request is sent to the configured Modal-hosted AI service.
5. The model generates an AI-assisted analysis.
6. The backend returns the result to the frontend.
7. The dashboard displays the generated report.

**Note:** AI inference requires the appropriate Modal deployment and configuration. Local frontend and backend execution alone does not guarantee that the remote model service is available.

---

## API Documentation

When the backend is running, FastAPI provides interactive API documentation at:

```text
http://127.0.0.1:8000/docs
```

The backend health endpoint can be checked at:

```text
http://127.0.0.1:8000/api/health
```

---

## Responsible AI and Medical Disclaimer

VITAL VISION is developed for educational, research, and experimental purposes.

- AI-generated results may contain errors.
- Results should not be treated as confirmed medical diagnoses.
- Medical decisions must be made by qualified healthcare professionals.
- Patient information and medical images should be handled securely.
- The platform must not be represented as clinically validated without appropriate independent evaluation.

---

## Future Development

Planned areas of improvement include:

- Enhanced medical image preprocessing.
- Improved DICOM and 3D NIfTI visualization.
- More reliable structured AI-generated reports.
- Model-grounded explainability and visualization.
- Improved longitudinal image comparison.
- Exportable medical imaging reports.
- Stronger privacy and security controls.
- Reproducible model evaluation and validation.

---

## Project Status

**VITAL VISION — Active Development**

This project is continuously evolving, with a focus on improving reliability, usability, explainability, and responsible AI-assisted medical imaging workflows.

---

## Contributors

Developed as an academic AI and medical imaging research project.

**Project:** VITAL VISION  
**AI Model:** Google MedGemma 1.5 4B  
**Backend:** FastAPI  
**Frontend:** React + Vite  
**Inference Infrastructure:** Modal

---

### License

Add an appropriate license before distributing or reusing this project. Until then, no open-source reuse permissions are implied.
