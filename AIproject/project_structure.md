# 📁 AI Workflow Builder - Complete Project Structure

## Quick Reference

```
ai-workflow-builder/
├── 📄 README.md                          ← Start here!
├── 📄 SETUP_GUIDE.md                     ← Detailed setup instructions
├── 📄 PROJECT_STRUCTURE.md               ← This file
├── 📄 .env.example                       ← Environment template
├── 📄 docker-compose.yml                 ← Docker setup
├── 🔧 start.sh                           ← Mac/Linux quick start
├── 🔧 start.bat                          ← Windows quick start
│
├── 📂 backend/                           ← Python FastAPI backend
│   ├── 📄 main.py                        ⭐ Main application (REQUIRED)
│   ├── 📄 requirements.txt               ← Python dependencies
│   ├── 📄 .env                           ← Your API keys (create this!)
│   ├── 📄 Dockerfile                     ← Docker configuration
│   │
│   ├── 📂 app/                           ← Application modules
│   │   ├── 📂 api/                       ← API endpoints
│   │   │   ├── __init__.py
│   │   │   └── v1/
│   │   │       ├── endpoints/
│   │   │       │   ├── workflows.py      ← Workflow CRUD
│   │   │       │   ├── executions.py    ← Execution endpoints
│   │   │       │   └── websocket.py     ← WebSocket handler
│   │   │       └── api.py
│   │   │
│   │   ├── 📂 services/                  ← Business logic
│   │   │   ├── workflow_engine.py       ← Workflow execution
│   │   │   ├── model_router.py          ← AI model selection
│   │   │   ├── node_executor.py         ← Node execution
│   │   │   ├── camera_handler.py        ← Camera processing
│   │   │   └── document_monitor.py      ← Document monitoring
│   │   │
│   │   ├── 📂 models/                    ← Database models
│   │   │   ├── workflow.py
│   │   │   ├── execution.py
│   │   │   └── user.py
│   │   │
│   │   ├── 📂 schemas/                   ← Pydantic schemas
│   │   │   ├── workflow.py
│   │   │   └── execution.py
│   │   │
│   │   ├── 📂 core/                      ← Core configuration
│   │   │   ├── config.py
│   │   │   ├── security.py
│   │   │   └── logging.py
│   │   │
│   │   └── 📂 utils/                     ← Utilities
│   │       ├── prompt_templates.py
│   │       └── validators.py
│   │
│   └── 📂 tests/                         ← Test suite
│       ├── test_workflows.py
│       ├── test_execution.py
│       └── test_model_router.py
│
├── 📂 frontend/                          ← React frontend
│   ├── 📄 package.json                   ← Node dependencies
│   ├── 📄 vite.config.js                 ← Vite configuration
│   ├── 📄 index.html                     ← HTML entry
│   │
│   └── 📂 src/                           ← Source code
│       ├── 📄 App.jsx                    ⭐ Main component (in artifact)
│       ├── 📄 main.jsx                   ← Entry point
│       │
│       ├── 📂 components/                ← React components
│       │   ├── Canvas.jsx                ← Workflow canvas
│       │   ├── CanvasNode.jsx           ← Individual nodes
│       │   ├── ConfigPanel.jsx          ← Configuration panel
│       │   └── ExecutionLog.jsx         ← Execution display
│       │
│       ├── 📂 hooks/                     ← Custom React hooks
│       │   ├── useWorkflow.js           ← Workflow state
│       │   ├── useWebSocket.js          ← WebSocket connection
│       │   └── useNodeConfig.js         ← Node configuration
│       │
│       ├── 📂 services/                  ← API services
│       │   ├── api.js                   ← REST API client
│       │   └── websocket.js             ← WebSocket client
│       │
│       └── 📂 utils/                     ← Utilities
│           ├── nodeTypes.js             ← Node definitions
│           └── modelConfig.js           ← Model configurations
│
├── 📂 docs/                              ← Documentation
│   ├── 📄 AI_WORKFLOW_BUILDER_DOCS.md   ⭐ Complete technical docs
│   ├── 📄 API_REFERENCE.md              ← API documentation
│   ├── 📄 DEPLOYMENT.md                 ← Deployment guide
│   └── 📂 screenshots/                  ← Images
│
├── 📂 scripts/                           ← Utility scripts
│   ├── setup.sh                         ← Setup script
│   ├── deploy.sh                        ← Deployment script
│   └── backup.sh                        ← Backup script
│
└── 📂 config/                            ← Configuration files
    ├── nginx.conf                       ← Nginx configuration
    ├── supervisord.conf                 ← Process management
    └── logging.yaml                     ← Logging configuration
```

---

## 🎯 What You Need to Get Started

### Minimum Required Files (Core Functionality)

```
ai-workflow-builder/
├── backend/
│   ├── main.py              ⭐ REQUIRED - The complete backend
│   ├── requirements.txt     ⭐ REQUIRED - Python dependencies
│   └── .env                 ⭐ REQUIRED - Your API keys
└── frontend/
    └── (React artifact)     ⭐ REQUIRED - The complete frontend
```

**That's it!** Just these 3 files give you the complete working application.

---

## 📋 File Descriptions

### Root Level Files

#### `README.md` ⭐
**Purpose**: Main project documentation
**Contents**:
- Quick start guide
- Feature overview
- Installation instructions
- Usage examples
- API reference

#### `SETUP_GUIDE.md` ⭐
**Purpose**: Detailed setup instructions
**Contents**:
- Step-by-step setup for all platforms
- Docker setup
- Manual setup
- Troubleshooting
- Configuration guide

#### `PROJECT_STRUCTURE.md`
**Purpose**: This file - project organization reference

#### `.env.example`
**Purpose**: Template for environment variables
**Usage**: Copy to `.env` and fill in your values
```bash
cp .env.example backend/.env
# Edit backend/.env with your API keys
```

#### `docker-compose.yml`
**Purpose**: Docker orchestration configuration
**Services**:
- Backend (FastAPI)
- PostgreSQL database
- Redis cache
- Ollama (local AI)
- Frontend (optional)

#### `start.sh` / `start.bat`
**Purpose**: Quick start scripts
**What it does**:
1. Checks dependencies
2. Creates virtual environment
3. Installs packages
4. Creates .env template
5. Starts the server

---

### Backend Files

#### `backend/main.py` ⭐ **MOST IMPORTANT**
**Purpose**: Complete FastAPI application
**Size**: ~800 lines
**Contains**:
- FastAPI app setup
- All API endpoints
- WebSocket handler
- Model router (AI selection logic)
- Node executors (LLM, camera, document, etc.)
- Workflow engine
- CORS configuration

**How to get it**: Copy from the `backend_main` artifact above

#### `backend/requirements.txt` ⭐
**Purpose**: Python dependencies
**Contents**:
```
fastapi==0.104.1
uvicorn[standard]==0.24.0
websockets==12.0
pydantic==2.5.0
python-dotenv==1.0.0
# ... and more
```

#### `backend/.env` ⭐
**Purpose**: Your configuration and API keys
**Example**:
```bash
OPENAI_API_KEY=sk-proj-your-key-here
ANTHROPIC_API_KEY=sk-ant-your-key-here
OLLAMA_BASE_URL=http://localhost:11434
SECRET_KEY=your-secret-key
```

**⚠️ IMPORTANT**: Never commit this file to Git!

#### `backend/Dockerfile`
**Purpose**: Docker container configuration
**Usage**: `docker build -t workflow-backend .`

---

### Frontend Files

#### `frontend/src/App.jsx` ⭐
**Purpose**: Complete React application
**Size**: ~500 lines
**Contains**:
- Visual workflow canvas
- Drag-and-drop functionality
- Node components
- Configuration panel
- Execution log
- WebSocket integration

**How to get it**: Copy from the `ai_workflow_builder` artifact above

#### `frontend/package.json`
**Purpose**: Node.js dependencies
**Contents**:
```json
{
  "dependencies": {
    "react": "^18.2.0",
    "lucide-react": "^0.263.1"
  }
}
```

---

## 🚀 Setup Process

### Step 1: Create Project Structure

```bash
# Create main directory
mkdir ai-workflow-builder
cd ai-workflow-builder

# Create backend directory
mkdir backend

# Create docs directory (optional)
mkdir docs
```

### Step 2: Add Required Files

```bash
# Save backend code
cd backend
# Copy main.py content from artifact
# Copy requirements.txt content from artifact

# Create .env file
touch .env
# Add your API keys
```

### Step 3: Install and Run

```bash
# Option A: Use quick start script
./start.sh  # Mac/Linux
start.bat   # Windows

# Option B: Manual
cd backend
python -m venv venv
source venv/bin/activate  # or venv\Scripts\activate on Windows
pip install -r requirements.txt
uvicorn main:app --reload
```

### Step 4: Access Application

- Backend API: http://localhost:8000
- API Docs: http://localhost:8000/docs
- Frontend: Open artifact in browser

---

## 📦 Optional Files & Directories

### For Production

```
├── config/
│   ├── nginx.conf           ← Web server config
│   └── supervisord.conf     ← Process management
│
├── scripts/
│   ├── deploy.sh            ← Deployment automation
│   ├── backup.sh            ← Database backups
│   └── migrate.sh           ← Database migrations
│
└── tests/
    ├── test_*.py            ← Unit tests
    └── integration/         ← Integration tests
```

### For Development

```
├── .github/
│   └── workflows/
│       └── ci.yml           ← GitHub Actions CI/CD
│
├── .gitignore              ← Git ignore file
├── LICENSE                 ← License file
└── CONTRIBUTING.md         ← Contribution guidelines
```

---

## 🎯 Development Workflow

### 1. Initial Setup
```bash
# Clone or create project
mkdir ai-workflow-builder
cd ai-workflow-builder

# Add required files
# - backend/main.py (from artifact)
# - backend/requirements.txt (from artifact)
# - backend/.env (create manually)
```

### 2. Backend Development
```bash
cd backend
source venv/bin/activate
uvicorn main:app --reload

# Edit main.py
# Changes auto-reload
```

### 3. Frontend Development
```bash
# Open frontend artifact in browser
# Or integrate into React project:
# - Save as src/App.jsx
# - npm install
# - npm run dev
```

### 4. Testing
```bash
# Test backend
curl http://localhost:8000/health

# Test workflow execution
curl -X POST http://localhost:8000/api/workflows/execute \
  -H "Content-Type: application/json" \
  -d @test_workflow.json
```

---

## 🐳 Docker Structure

```
ai-workflow-builder/
├── docker-compose.yml       ← Orchestrates all services
├── backend/
│   └── Dockerfile          ← Backend container
└── frontend/
    └── Dockerfile          ← Frontend container (optional)
```

### Docker Services

1. **backend** - FastAPI application (port 8000)
2. **postgres** - Database (port 5432)
3. **redis** - Cache (port 6379)
4. **ollama** - Local AI models (port 11434)
5. **frontend** - React app (port 5173) - optional

---

## 📊 Data Flow

```
User (Browser)
    ↓
Frontend (React)
    ↓ HTTP/WebSocket
Backend (FastAPI)
    ↓
Workflow Engine
    ↓
├── Model Router → AI Providers (OpenAI, Claude, Ollama, Groq)
├── Node Executor → Camera/Document/Actions
└── Database → PostgreSQL/Redis
```

---

## 🔧 Configuration Files

### `.env` (Backend)
```bash
# Required for cloud AI
OPENAI_API_KEY=sk-...
ANTHROPIC_API_KEY=sk-ant-...

# Required for local AI
OLLAMA_BASE_URL=http://localhost:11434

# Optional
DATABASE_URL=postgresql://...
REDIS_URL=redis://...
SECRET_KEY=your-secret-key
```

### `docker-compose.yml`
Defines all services and their relationships

### `nginx.conf` (Production)
Web server configuration for production deployment

---

## 📖 Documentation Files

### `AI_WORKFLOW_BUILDER_DOCS.md` ⭐
**60+ pages** of complete technical documentation including:
- Architecture details
- Implementation guides
- Database schemas
- API endpoints
- Deployment instructions
- Troubleshooting

### `SETUP_GUIDE.md`
Step-by-step setup for all scenarios

### `README.md`
Overview and quick start

---

## ✅ Getting Started Checklist

- [ ] Create project directory
- [ ] Add `backend/main.py` (from artifact)
- [ ] Add `backend/requirements.txt` (from artifact)
- [ ] Create `backend/.env` with API keys
- [ ] Run `./start.sh` or install manually
- [ ] Verify backend: http://localhost:8000/health
- [ ] Open frontend artifact in browser
- [ ] Create your first workflow!

---

## 🎉 You're Ready!

With just the 3 core files (main.py, requirements.txt, .env), you have a fully functional AI workflow builder!

All other files are optional enhancements for production deployment, testing, or development convenience.

**Start building workflows now! 🚀**