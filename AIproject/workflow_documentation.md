# AI Workflow Builder - Complete Documentation

## Table of Contents
1. [Project Overview](#project-overview)
2. [Architecture](#architecture)
3. [Technology Stack](#technology-stack)
4. [Setup Instructions](#setup-instructions)
5. [Data Flow](#data-flow)
6. [Component Structure](#component-structure)
7. [Node Types & Configuration](#node-types--configuration)
8. [AI Model Integration](#ai-model-integration)
9. [Workflow Execution Logic](#workflow-execution-logic)
10. [API Endpoints](#api-endpoints)
11. [Prompts & AI Instructions](#prompts--ai-instructions)
12. [Database Schema](#database-schema)
13. [Deployment Guide](#deployment-guide)

---

## Project Overview

### Purpose
A visual AI workflow orchestration platform that allows users to:
- Build workflows with drag-and-drop nodes (like n8n)
- Integrate multiple AI models (OpenAI, Azure, Anthropic, Ollama, Groq)
- Monitor documents and websites for changes
- Analyze camera feeds in real-time
- View AI chain-of-thought reasoning
- Execute automated tasks locally or via cloud APIs

### Key Features
- **Multi-Model Support**: Dynamically switch between cloud and local AI models
- **Visual Builder**: Drag-and-drop canvas for workflow creation
- **Agent Orchestration**: LangGraph-style state management with conditional routing
- **Chain of Thought**: Visualize AI reasoning at each decision point
- **Real-time Monitoring**: Camera feeds, document changes, web scraping
- **Cost Optimization**: Auto-select models based on cost/speed/privacy requirements

---

## Architecture

```
┌─────────────────────────────────────────────────────────┐
│                    Frontend (React)                     │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐ │
│  │   Canvas     │  │Configuration │  │  Execution   │ │
│  │   Builder    │  │    Panel     │  │     Log      │ │
│  └──────────────┘  └──────────────┘  └──────────────┘ │
└─────────────────────┬───────────────────────────────────┘
                      │ WebSocket / REST API
┌─────────────────────┴───────────────────────────────────┐
│                 Backend (FastAPI/Python)                │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐ │
│  │   Workflow   │  │     Model    │  │    Agent     │ │
│  │    Engine    │  │    Router    │  │  Executor    │ │
│  └──────────────┘  └──────────────┘  └──────────────┘ │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐ │
│  │   Camera     │  │   Document   │  │     Task     │ │
│  │   Handler    │  │   Monitor    │  │   Scheduler  │ │
│  └──────────────┘  └──────────────┘  └──────────────┘ │
└─────────────────────┬───────────────────────────────────┘
                      │
┌─────────────────────┴───────────────────────────────────┐
│              External Services & Storage                │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐ │
│  │   OpenAI     │  │  Anthropic   │  │    Ollama    │ │
│  │     API      │  │     API      │  │   (Local)    │ │
│  └──────────────┘  └──────────────┘  └──────────────┘ │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐ │
│  │  PostgreSQL  │  │    Redis     │  │   Vector DB  │ │
│  │  (Workflows) │  │   (State)    │  │  (Embeddings)│ │
│  └──────────────┘  └──────────────┘  └──────────────┘ │
└─────────────────────────────────────────────────────────┘
```

---

## Technology Stack

### Frontend
- **React 18**: UI framework
- **Tailwind CSS**: Styling
- **Lucide React**: Icons
- **Custom Canvas**: Pure React drag-and-drop (no external flow libraries)

### Backend
- **FastAPI**: REST API and WebSocket server
- **LangChain**: AI orchestration framework
- **LangGraph**: State machine for agent workflows
- **Celery**: Background task processing
- **Redis**: State management and caching

### AI Models
- **OpenAI**: GPT-4, GPT-4 Turbo, GPT-3.5 Turbo
- **Azure OpenAI**: Enterprise cloud deployment
- **Anthropic**: Claude 3.5 Sonnet, Claude 3 Haiku
- **Ollama**: Local models (Llama 3, Mistral, LLaVA, CodeLlama)
- **Groq**: Ultra-fast inference API

### Storage
- **PostgreSQL**: Workflows, users, execution logs
- **Redis**: Real-time state, caching, queues
- **ChromaDB/Pinecone**: Vector embeddings for RAG
- **MinIO/S3**: File storage (documents, images)

### Computer Vision
- **OpenCV**: Camera capture and processing
- **YOLOv8**: Object detection
- **FFmpeg**: Video streaming

---

## Setup Instructions

### Prerequisites
```bash
# System requirements
- Node.js 18+
- Python 3.10+
- PostgreSQL 14+
- Redis 7+
- Docker & Docker Compose (optional)
```

### Frontend Setup

```bash
# 1. Clone repository
git clone https://github.com/your-repo/ai-workflow-builder.git
cd ai-workflow-builder/frontend

# 2. Install dependencies
npm install

# 3. Create .env file
cat > .env << EOF
VITE_API_URL=http://localhost:8000
VITE_WS_URL=ws://localhost:8000/ws
EOF

# 4. Start development server
npm run dev
```

### Backend Setup

```bash
# 1. Navigate to backend
cd ../backend

# 2. Create virtual environment
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate

# 3. Install dependencies
pip install -r requirements.txt

# 4. Create .env file
cat > .env << EOF
# Database
DATABASE_URL=postgresql://user:password@localhost:5432/workflow_db
REDIS_URL=redis://localhost:6379/0

# AI Model APIs
OPENAI_API_KEY=sk-...
ANTHROPIC_API_KEY=sk-ant-...
AZURE_OPENAI_KEY=...
AZURE_OPENAI_ENDPOINT=https://...
GROQ_API_KEY=gsk_...

# Ollama (Local)
OLLAMA_BASE_URL=http://localhost:11434

# Storage
S3_BUCKET=workflow-storage
S3_ACCESS_KEY=...
S3_SECRET_KEY=...

# Security
SECRET_KEY=your-secret-key-here
ALGORITHM=HS256
EOF

# 5. Run database migrations
alembic upgrade head

# 6. Start backend server
uvicorn main:app --reload --port 8000

# 7. Start Celery worker (in separate terminal)
celery -A worker worker --loglevel=info

# 8. Start Redis
redis-server
```

### Ollama Setup (Local Models)

```bash
# 1. Install Ollama
curl https://ollama.ai/install.sh | sh

# 2. Pull models
ollama pull llama3:70b
ollama pull llama3:8b
ollama pull mistral
ollama pull llava
ollama pull codellama

# 3. Verify
ollama list
```

### Docker Compose Setup (Recommended)

```bash
# 1. Create docker-compose.yml (see below)
# 2. Start all services
docker-compose up -d

# 3. Check status
docker-compose ps
```

#### docker-compose.yml
```yaml
version: '3.8'

services:
  postgres:
    image: postgres:14
    environment:
      POSTGRES_DB: workflow_db
      POSTGRES_USER: user
      POSTGRES_PASSWORD: password
    ports:
      - "5432:5432"
    volumes:
      - postgres_data:/var/lib/postgresql/data

  redis:
    image: redis:7-alpine
    ports:
      - "6379:6379"
    volumes:
      - redis_data:/data

  backend:
    build: ./backend
    ports:
      - "8000:8000"
    environment:
      - DATABASE_URL=postgresql://user:password@postgres:5432/workflow_db
      - REDIS_URL=redis://redis:6379/0
    depends_on:
      - postgres
      - redis
    volumes:
      - ./backend:/app

  celery:
    build: ./backend
    command: celery -A worker worker --loglevel=info
    environment:
      - DATABASE_URL=postgresql://user:password@postgres:5432/workflow_db
      - REDIS_URL=redis://redis:6379/0
    depends_on:
      - postgres
      - redis

  frontend:
    build: ./frontend
    ports:
      - "5173:5173"
    volumes:
      - ./frontend:/app

volumes:
  postgres_data:
  redis_data:
```

---

## Data Flow

### 1. Workflow Creation Flow

```
User Action → Canvas Update → State Management → Auto-save to Backend

1. User drags node from palette
   ↓
2. Node created with unique ID
   ↓
3. Position set on canvas
   ↓
4. Default configuration applied
   ↓
5. Node added to nodes array
   ↓
6. Canvas re-renders
   ↓
7. Auto-save triggered (debounced)
   ↓
8. POST /api/workflows/{id}/nodes
   ↓
9. Saved to PostgreSQL
```

### 2. Node Configuration Flow

```
User Input → Validation → State Update → Config Persistence

1. User selects node
   ↓
2. Configuration panel displays current settings
   ↓
3. User changes provider (e.g., "openai")
   ↓
4. Available models fetched for that provider
   ↓
5. User selects model (e.g., "gpt-4")
   ↓
6. Model metadata loaded (cost, speed, capabilities)
   ↓
7. Node state updated with new config
   ↓
8. Visual indicators updated (cost badge, local badge)
   ↓
9. Config saved to backend
```

### 3. Workflow Execution Flow

```
Execution Request → Node Sorting → Sequential/Parallel Execution → Result Aggregation

1. User clicks "Execute Workflow"
   ↓
2. Frontend validates workflow (checks connections)
   ↓
3. WebSocket connection established
   ↓
4. POST /api/workflows/{id}/execute
   ↓
5. Backend receives workflow definition
   ↓
6. Nodes sorted by dependency order
   ↓
7. For each node:
   │
   ├─ Check node type
   │  ├─ Trigger → Schedule task
   │  ├─ Input → Fetch data
   │  ├─ AI → Call model API
   │  ├─ Action → Execute action
   │  └─ Control → Evaluate condition
   │
   ├─ Execute node logic
   │  ├─ Prepare input from previous nodes
   │  ├─ Call appropriate handler
   │  ├─ Capture output
   │  └─ Log reasoning (chain of thought)
   │
   ├─ Send progress via WebSocket
   │  ├─ Node ID
   │  ├─ Status (executing/completed/failed)
   │  ├─ Output
   │  └─ Chain of thought
   │
   └─ Store result in workflow state
      ↓
8. All nodes completed
   ↓
9. Final result aggregated
   ↓
10. Execution log saved to database
    ↓
11. WebSocket sends completion message
    ↓
12. Frontend displays results
```

### 4. AI Model Router Flow

```
LLM Node Execution → Router Logic → Model Selection → API Call → Result

1. LLM node needs execution
   ↓
2. Router receives request with constraints:
   - provider: "auto" | "openai" | "anthropic" | "ollama"
   - max_cost: 0.05
   - privacy_level: "low" | "medium" | "high"
   - max_latency_ms: 5000
   ↓
3. Router applies selection logic:
   
   IF privacy_level == "high":
       → Use Ollama (local model)
   
   ELSE IF max_cost < 0.001:
       → Try Ollama first
       → Fallback to Groq (fast & cheap)
   
   ELSE IF max_latency_ms < 2000:
       → Use Groq (ultra-fast)
   
   ELSE IF capabilities include "vision":
       → Use GPT-4 Vision or Claude 3.5 Sonnet
   
   ELSE:
       → Use auto-selected best model
   ↓
4. Model selected (e.g., "gpt-4")
   ↓
5. Prepare API call:
   - Format messages
   - Add system prompt
   - Set temperature
   - Enable streaming if configured
   ↓
6. Call API with retry logic
   ↓
7. Stream response chunks (if streaming enabled)
   ↓
8. Parse response
   ↓
9. Calculate actual cost
   ↓
10. Log usage metrics
    ↓
11. Return result to workflow
```

### 5. Camera Analysis Flow

```
Camera Node → Frame Capture → Vision Analysis → Object Detection → Alert

1. Camera node activated
   ↓
2. Check camera source:
   - Webcam → Use browser MediaDevices API
   - RTSP → Connect to stream
   - HTTP → Fetch from URL
   ↓
3. Capture frame at configured FPS (e.g., 2 fps)
   ↓
4. Send frame to backend
   ↓
5. Backend processes frame:
   
   IF motion_detection enabled:
       → Compare with previous frame
       → Calculate difference
       → IF difference > threshold:
           → Motion detected
   
   ↓
6. Run object detection (YOLOv8):
   - Detect objects
   - Get bounding boxes
   - Classification labels
   ↓
7. Send to Vision AI (optional):
   - GPT-4 Vision or LLaVA
   - Prompt: "Describe what's happening in this image"
   - Get detailed analysis
   ↓
8. Store results:
   {
     "timestamp": "2025-09-29T10:30:00Z",
     "objects": ["person", "laptop", "coffee_cup"],
     "description": "Person working at desk with laptop",
     "motion_detected": false
   }
   ↓
9. IF condition met (e.g., person detected):
   → Trigger next nodes (send alert, save image)
   ↓
10. Update frontend with results
```

### 6. Document Monitoring Flow

```
Schedule Trigger → Document Fetch → Change Detection → RAG Query → Alert

1. Scheduled task triggers (e.g., every 5 minutes)
   ↓
2. Fetch document from source:
   - Local file: Read file
   - URL: Scrape webpage
   - API: Call endpoint
   ↓
3. Calculate document hash (SHA-256)
   ↓
4. Compare with previous hash:
   
   IF hash_current != hash_previous:
       → Changes detected
       
       ↓
       Extract changed sections:
       - Use diff algorithm
       - Identify new/modified paragraphs
       
       ↓
       Send to LLM for analysis:
       Prompt: "Summarize the changes in this document"
       
       ↓
       Generate summary
       
       ↓
       Send alert via configured channel:
       - Email
       - Slack
       - Push notification
   
   ELSE:
       → No changes, log and continue
   ↓
5. Update previous hash
   ↓
6. Store change history
```

---

## Component Structure

### Frontend Structure

```
frontend/
├── src/
│   ├── components/
│   │   ├── Canvas/
│   │   │   ├── Canvas.jsx                 # Main canvas container
│   │   │   ├── CanvasNode.jsx            # Individual node component
│   │   │   ├── Connection.jsx            # SVG line connections
│   │   │   └── Grid.jsx                  # Canvas grid background
│   │   │
│   │   ├── Panels/
│   │   │   ├── NodePalette.jsx           # Left sidebar with node types
│   │   │   ├── ConfigPanel.jsx           # Right sidebar configuration
│   │   │   └── ExecutionLog.jsx          # Execution status display
│   │   │
│   │   ├── Nodes/
│   │   │   ├── LLMNode.jsx               # LLM-specific node
│   │   │   ├── CameraNode.jsx            # Camera-specific node
│   │   │   ├── TriggerNode.jsx           # Trigger-specific node
│   │   │   └── BaseNode.jsx              # Base node template
│   │   │
│   │   └── Shared/
│   │       ├── ModelSelector.jsx         # AI model dropdown
│   │       ├── ChainOfThought.jsx        # Reasoning display
│   │       └── StatusIndicator.jsx       # Node status badges
│   │
│   ├── hooks/
│   │   ├── useWorkflow.js                # Workflow state management
│   │   ├── useWebSocket.js               # WebSocket connection
│   │   ├── useCanvas.js                  # Canvas drag/drop logic
│   │   └── useNodeConfig.js              # Node configuration
│   │
│   ├── services/
│   │   ├── api.js                        # REST API calls
│   │   ├── websocket.js                  # WebSocket service
│   │   └── storage.js                    # Local storage
│   │
│   ├── utils/
│   │   ├── nodeTypes.js                  # Node type definitions
│   │   ├── modelConfig.js                # AI model configurations
│   │   └── validation.js                 # Workflow validation
│   │
│   ├── App.jsx                           # Main app component
│   └── main.jsx                          # Entry point
│
├── package.json
└── vite.config.js
```

### Backend Structure

```
backend/
├── app/
│   ├── api/
│   │   ├── v1/
│   │   │   ├── endpoints/
│   │   │   │   ├── workflows.py          # Workflow CRUD
│   │   │   │   ├── nodes.py              # Node operations
│   │   │   │   ├── execution.py          # Execute workflows
│   │   │   │   ├── models.py             # AI model info
│   │   │   │   └── websocket.py          # WebSocket handler
│   │   │   └── api.py                    # API router
│   │   └── deps.py                       # Dependencies
│   │
│   ├── core/
│   │   ├── config.py                     # Configuration
│   │   ├── security.py                   # Authentication
│   │   └── logging.py                    # Logging setup
│   │
│   ├── models/
│   │   ├── workflow.py                   # Workflow SQLAlchemy model
│   │   ├── node.py                       # Node model
│   │   ├── execution.py                  # Execution log model
│   │   └── user.py                       # User model
│   │
│   ├── schemas/
│   │   ├── workflow.py                   # Pydantic schemas
│   │   ├── node.py
│   │   └── execution.py
│   │
│   ├── services/
│   │   ├── workflow_engine.py            # Main execution engine
│   │   ├── model_router.py               # AI model router
│   │   ├── node_executor.py              # Node execution logic
│   │   ├── camera_handler.py             # Camera processing
│   │   ├── document_monitor.py           # Document monitoring
│   │   └── rag_service.py                # RAG for document chat
│   │
│   ├── integrations/
│   │   ├── openai_client.py              # OpenAI integration
│   │   ├── anthropic_client.py           # Anthropic integration
│   │   ├── ollama_client.py              # Ollama integration
│   │   ├── groq_client.py                # Groq integration
│   │   └── azure_client.py               # Azure OpenAI
│   │
│   ├── tasks/
│   │   ├── celery_app.py                 # Celery configuration
│   │   ├── scheduled.py                  # Scheduled tasks
│   │   └── async_execution.py            # Async workflow execution
│   │
│   └── utils/
│       ├── langraph_utils.py             # LangGraph helpers
│       ├── prompt_templates.py           # AI prompts
│       └── validators.py                 # Input validation
│
├── alembic/                              # Database migrations
├── tests/
├── requirements.txt
└── main.py                               # FastAPI app entry
```

---

## Node Types & Configuration

### Node Type Definitions

```javascript
const nodeTypes = {
  // TRIGGER NODES
  trigger: {
    schedule: {
      type: 'schedule',
      label: 'Schedule',
      icon: Clock,
      color: 'bg-blue-500',
      config: {
        interval: '5min',  // 1min, 5min, 15min, 1hour, 1day
        timezone: 'UTC',
        enabled: true
      }
    },
    webhook: {
      type: 'webhook',
      label: 'Webhook',
      icon: Globe,
      color: 'bg-blue-500',
      config: {
        method: 'POST',
        auth: 'none',  // none, bearer, api_key
        path: '/webhook/unique-id'
      }
    },
    file_upload: {
      type: 'file_upload',
      label: 'File Upload',
      icon: FileText,
      color: 'bg-blue-500',
      config: {
        allowed_types: ['pdf', 'txt', 'docx', 'csv'],
        max_size_mb: 10
      }
    }
  },

  // INPUT NODES
  input: {
    camera: {
      type: 'camera',
      label: 'Camera Feed',
      icon: Camera,
      color: 'bg-green-500',
      config: {
        source: 'webcam',  // webcam, rtsp, url
        url: '',
        fps: 2,
        resolution: '1920x1080',
        detect_motion: false,
        motion_threshold: 0.1
      }
    },
    document: {
      type: 'document',
      label: 'Document',
      icon: FileText,
      color: 'bg-green-500',
      config: {
        source: 'upload',  // upload, url, drive
        url: '',
        chunk_size: 1000,
        overlap: 200
      }
    },
    web_scrape: {
      type: 'web_scrape',
      label: 'Web Scraper',
      icon: Globe,
      color: 'bg-green-500',
      config: {
        url: '',
        selector: '',  // CSS selector
        extract: 'text',  // text, html, links
        javascript: false
      }
    }
  },

  // AI MODEL NODES
  ai: {
    llm: {
      type: 'llm',
      label: 'LLM Call',
      icon: MessageSquare,
      color: 'bg-purple-500',
      config: {
        provider: 'auto',  // auto, openai, anthropic, azure, ollama, groq
        model: 'auto',
        temperature: 0.7,
        max_tokens: 2000,
        max_cost: 0.05,
        privacy_level: 'low',  // low, medium, high
        streaming: false,
        fallbacks: ['gpt-3.5-turbo', 'llama3:8b'],
        system_prompt: '',
        user_prompt: ''
      }
    },
    vision: {
      type: 'vision',
      label: 'Vision Analysis',
      icon: Eye,
      color: 'bg-purple-500',
      config: {
        provider: 'auto',  // auto, openai, anthropic, ollama
        model: 'gpt-4-vision',  // gpt-4-vision, claude-3.5-sonnet, llava
        detail: 'high',  // low, high
        prompt: 'Describe what you see in this image'
      }
    },
    embedding: {
      type: 'embedding',
      label: 'Embeddings',
      icon: Database,
      color: 'bg-purple-500',
      config: {
        provider: 'openai',  // openai, azure, ollama
        model: 'text-embedding-3-small',
        dimensions: 1536
      }
    }
  },

  // ACTION NODES
  action: {
    email: {
      type: 'email',
      label: 'Send Email',
      icon: Mail,
      color: 'bg-orange-500',
      config: {
        to: '',
        subject: '',
        body: '',
        use_template: false,
        template_id: null
      }
    },
    save: {
      type: 'save',
      label: 'Save Data',
      icon: Save,
      color: 'bg-orange-500',
      config: {
        destination: 'database',  // database, file, s3
        format: 'json',  // json, csv, txt
        path: ''
      }
    },
    api_call: {
      type: 'api_call',
      label: 'API Call',
      icon: Globe,
      color: 'bg-orange-500',
      config: {
        method: 'POST',
        url: '',
        headers: {},
        body: {},
        auth: 'none'
      }
    }
  },

  // CONTROL NODES
  control: {
    condition: {
      type: 'condition',
      label: 'Condition',
      icon: GitBranch,
      color: 'bg-yellow-500',
      config: {
        operator: 'equals',  // equals, contains, greater_than, less_than
        value: '',
        true_path: null,
        false_path: null
      }
    },
    agent_router: {
      type: 'agent_router',
      label: 'Agent Router',
      icon: Zap,
      color: 'bg-yellow-500',
      config: {
        prompt: 'Analyze the input and decide which path to take',
        paths: [],
        reasoning: true
      }
    },
    code: {
      type: 'code',
      label: 'Code',
      icon: Code,
      color: 'bg-yellow-500',
      config: {
        language: 'python',  // python, javascript
        code: '',
        timeout: 30
      }
    }
  }
};
```

---

## AI Model Integration

### Model Router Implementation

```python
# backend/app/services/model_router.py

from typing import Dict, Any, Optional, List
from langchain_openai import ChatOpenAI
from langchain_anthropic import ChatAnthropic
from langchain_community.llms import Ollama
from langchain_google_genai import ChatGoogleGenerativeAI

class ModelRouter:
    """
    Intelligent AI model router that selects the best model
    based on requirements and constraints.
    """
    
    def __init__(self):
        self.providers = {}
        self._initialize_providers()
        self.usage_stats = {}
    
    def _initialize_providers(self):
        """Initialize all available AI providers"""
        
        # OpenAI
        if os.getenv("OPENAI_API_KEY"):
            self.providers["openai"] = {
                "client": ChatOpenAI,
                "models": {
                    "gpt-4": {
                        "cost_per_1k_tokens": 0.03,
                        "speed_rating": 2,
                        "capabilities": ["text", "vision", "function"],
                        "context_window": 8192
                    },
                    "gpt-4-turbo": {
                        "cost_per_1k_tokens": 0.01,
                        "speed_rating": 3,
                        "capabilities": ["text", "vision", "function"],
                        "context_window": 128000
                    },
                    "gpt-3.5-turbo": {
                        "cost_per_1k_tokens": 0.001,
                        "speed_rating": 4,
                        "capabilities": ["text", "function"],
                        "context_window": 16385
                    }
                }
            }
        
        # Anthropic
        if os.getenv("ANTHROPIC_API_KEY"):
            self.providers["anthropic"] = {
                "client": ChatAnthropic,
                "models": {
                    "claude-3.5-sonnet": {
                        "cost_per_1k_tokens": 0.015,
                        "speed_rating": 3,
                        "capabilities": ["text", "vision", "function"],
                        "context_window": 200000
                    },
                    "claude-3-haiku": {
                        "cost_per_1k_tokens": 0.0008,
                        "speed_rating": 5,
                        "capabilities": ["text"],
                        "context_window": 200000
                    }
                }
            }
        
        # Azure OpenAI
        if os.getenv("AZURE_OPENAI_KEY"):
            self.providers["azure"] = {
                "client": ChatOpenAI,
                "models": {
                    "azure-gpt-4": {
                        "cost_per_1k_tokens": 0.03,
                        "speed_rating": 2,
                        "capabilities": ["text", "vision", "function"],
                        "context_window": 8192
                    }
                }
            }
        
        # Ollama (Local)
        self.providers["ollama"] = {
            "client": Ollama,
            "models": {
                "llama3:70b": {
                    "cost_per_1k_tokens": 0,
                    "speed_rating": 2,
                    "capabilities": ["text"],
                    "context_window": 8192,
                    "local": True
                },
                "llama3:8b": {
                    "cost_per_1k_tokens": 0,
                    "speed_rating": 4,
                    "capabilities": ["text"],
                    "context_window": 8192,
                    "local": True
                },
                "mistral": {
                    "cost_per_1k_tokens": 0,
                    "speed_rating": 4,
                    "capabilities": ["text"],
                    "context_window": 8192,
                    "local": True
                },
                "llava": {
                    "cost_per_1k_tokens": 0,
                    "speed_rating": 3,
                    "capabilities": ["vision"],
                    "context_window": 4096,
                    "local": True
                },
                "codellama": {
                    "cost_per_1k_tokens": 0,
                    "speed_rating": 3,
                    "capabilities": ["text", "code"],
                    "context_window": 16384,
                    "local": True
                }
            }
        }
        
        # Groq (Fast inference)
        if os.getenv("GROQ_API_KEY"):
            self.providers["groq"] = {
                "client": ChatGroq,
                "models": {
                    "mixtral-8x7b": {
                        "cost_per_1k_tokens": 0.0002,
                        "speed_rating": 5,
                        "capabilities": ["text"],
                        "context_window": 32768
                    }
                }
            }
    
    def select_model(
        self,
        provider: str = "auto",
        model: str = "auto",
        max_cost: float = 0.05,
        privacy_level: str = "low",
        capabilities: List[str] = None,
        max_latency_ms: int = 10000
    ) -> Dict[str, Any]:
        """
        Intelligently select the best model based on constraints.
        
        Args:
            provider: Specific provider or "auto"
            model: Specific model or "auto"
            max_cost: Maximum cost per call
            privacy_level: "low" (any cloud), "medium" (enterprise), "high" (local only)
            capabilities: Required capabilities (e.g., ["vision", "function"])
            max_latency_ms: Maximum acceptable latency
            
        Returns:
            Dict with selected provider, model, and client
        """
        
        # High privacy = local only
        if privacy_level == "high":
            return self._select_local_model(capabilities)
        
        # If specific provider/model requested
        if provider != "auto" and model != "auto":
            return self._get_specific_model(provider, model)
        
        # Auto-select based on constraints
        candidates = []
        
        for provider_name, provider_info in self.providers.items():
            for model_name, model_info in provider_info["models"].items():
                
                # Check cost constraint
                if model_info["cost_per_1k_tokens"] * 2 > max_cost:  # Assume avg 2k tokens
                    continue
                
                # Check capabilities
                if capabilities:
                    if not all(cap in model_info["capabilities"] for cap in capabilities):
                        continue
                
                # Check privacy level
                if privacy_level == "medium" and provider_name not in ["azure", "ollama"]:
                    continue
                
                # Calculate score
                score = self._calculate_model_score(
                    model_info,
                    max_cost,
                    max_latency_ms
                )
                
                candidates.append({
                    "provider": provider_name,
                    "model": model_name,
                    "score": score,
                    "info": model_info
                })
        
        # Sort by score and select best
        candidates.sort(key=lambda x: x["score"], reverse=True)
        
        if not candidates:
            raise ValueError("No suitable model found for given constraints")
        
        best = candidates[0]
        
        return {
            "provider": best["provider"],
            "model": best["model"],
            "client": self.providers[best["provider"]]["client"],
            "info": best["info"]
        }
    
    def _calculate_model_score(
        self,
        model_info: Dict,
        max_cost: float,
        max_latency_ms: int
    ) -> float:
        """Calculate score for model selection"""
        
        # Factors: cost efficiency, speed, quality
        cost_score = (max_cost - model_info["cost_per_1k_tokens"]) / max_cost
        speed_score = model_info["speed_rating"] / 5.0
        
        # Local models get bonus for privacy
        local_bonus = 0.2 if model_info.get("local", False) else 0
        
        return (cost_score * 0.3) + (speed_score * 0.5) + (0.2 + local_bonus)
    
    def _select_local_model(self, capabilities: List[str] = None) -> Dict:
        """Select best local Ollama model"""
        
        if "ollama" not in self.providers:
            raise ValueError("Ollama not available for local execution")
        
        for model_name, model_info in self.providers["ollama"]["models"].items():
            if capabilities:
                if all(cap in model_info["capabilities"] for cap in capabilities):
                    return {
                        "provider": "ollama",
                        "model": model_name,
                        "client": self.providers["ollama"]["client"],
                        "info": model_info
                    }
        
        # Default to llama3:8b
        return {
            "provider": "ollama",
            "model": "llama3:8b",
            "client": self.providers["ollama"]["client"],
            "info": self.providers["ollama"]["models"]["llama3:8b"]
        }
    
    def call_model(
        self,
        messages: List[Dict],
        provider: str = "auto",
        model: str = "auto",
        **kwargs
    ) -> Dict[str, Any]:
        """
        Call selected model with automatic fallback.
        """
        
        # Select model
        selected = self.select_model(
            provider=provider,
            model=model,
            max_cost=kwargs.get("max_cost", 0.05),
            privacy_level=kwargs.get("privacy_level", "low"),
            capabilities=kwargs.get("capabilities"),
            max_latency_ms=kwargs.get("max_latency_ms", 10000)
        )
        
        # Initialize client
        if selected["provider"] == "ollama":
            llm = selected["client"](
                model=selected["model"],
                base_url=os.getenv("OLLAMA_BASE_URL", "http://localhost:11434")
            )
        else:
            llm = selected["client"](
                model=selected["model"],
                temperature=kwargs.get("temperature", 0.7),
                max_tokens=kwargs.get("max_tokens", 2000)
            )
        
        # Call with retry
        try:
            response = llm.invoke(messages)
            
            # Track usage
            self._track_usage(selected["provider"], selected["model"], response)
            
            return {
                "response": response.content,
                "provider": selected["provider"],
                "model": selected["model"],
                "cost": self._calculate_cost(selected["info"], response),
                "tokens": getattr(response, "usage", {})
            }
            
        except Exception as e:
            # Try fallback
            if "fallbacks" in kwargs and kwargs["fallbacks"]:
                fallback_model = kwargs["fallbacks"][0]
                return self.call_model(
                    messages,
                    model=fallback_model,
                    **kwargs
                )
            raise e
    
    def _track_usage(self, provider: str, model: str, response):
        """Track model usage statistics"""
        key = f"{provider}:{model}"
        if key not in self.usage_stats:
            self.usage_stats[key] = {
                "calls": 0,
                "total_tokens": 0,
                "total_cost": 0,
                "errors": 0
            }
        
        self.usage_stats[key]["calls"] += 1
        if hasattr(response, "usage"):
            self.usage_stats[key]["total_tokens"] += response.usage.get("total_tokens", 0)
    
    def _calculate_cost(self, model_info: Dict, response) -> float:
        """Calculate actual cost of API call"""
        if model_info.get("local", False):
            return 0.0
        
        if hasattr(response, "usage"):
            tokens = response.usage.get("total_tokens", 0)
            return (tokens / 1000) * model_info["cost_per_1k_tokens"]
        
        return 0.0

# Usage example
router = ModelRouter()

# Auto-select best model
result = router.call_model(
    messages=[{"role": "user", "content": "Summarize this document"}],
    provider="auto",
    max_cost=0.01,
    privacy_level="low"
)

# Force local model
result = router.call_model(
    messages=[{"role": "user", "content": "Analyze sensitive data"}],
    privacy_level="high"
)

# Specific model with fallback
result = router.call_model(
    messages=[{"role": "user", "content": "Write code"}],
    provider="openai",
    model="gpt-4",
    fallbacks=["gpt-3.5-turbo", "llama3:8b"]
)
```

---

## Workflow Execution Logic

### Workflow Engine Implementation

```python
# backend/app/services/workflow_engine.py

from typing import Dict, List, Any
from langgraph.graph import StateGraph, END
from app.services.model_router import ModelRouter
from app.services.node_executor import NodeExecutor

class WorkflowEngine:
    """
    Main workflow execution engine using LangGraph state machine.
    """
    
    def __init__(self):
        self.model_router = ModelRouter()
        self.node_executor = NodeExecutor(self.model_router)
        self.graph = None
        self.state = {}
    
    async def execute_workflow(
        self,
        workflow: Dict,
        websocket = None
    ) -> Dict[str, Any]:
        """
        Execute a complete workflow.
        
        Args:
            workflow: Workflow definition with nodes and connections
            websocket: Optional WebSocket for real-time updates
            
        Returns:
            Execution results and logs
        """
        
        # Initialize state
        self.state = {
            "workflow_id": workflow["id"],
            "nodes": {},
            "outputs": {},
            "chain_of_thought": [],
            "errors": []
        }
        
        # Build execution graph
        self._build_graph(workflow)
        
        # Execute nodes in order
        execution_order = self._get_execution_order(workflow)
        
        for node_id in execution_order:
            node = workflow["nodes"][node_id]
            
            # Send progress update
            if websocket:
                await websocket.send_json({
                    "type": "node_executing",
                    "node_id": node_id,
                    "label": node["label"]
                })
            
            try:
                # Execute node
                result = await self.node_executor.execute(
                    node,
                    self.state
                )
                
                # Update state
                self.state["outputs"][node_id] = result["output"]
                if result.get("chain_of_thought"):
                    self.state["chain_of_thought"].extend(result["chain_of_thought"])
                
                # Send result update
                if websocket:
                    await websocket.send_json({
                        "type": "node_completed",
                        "node_id": node_id,
                        "result": result
                    })
                
            except Exception as e:
                self.state["errors"].append({
                    "node_id": node_id,
                    "error": str(e)
                })
                
                if websocket:
                    await websocket.send_json({
                        "type": "node_failed",
                        "node_id": node_id,
                        "error": str(e)
                    })
                
                # Stop execution on error (unless configured to continue)
                if not workflow.get("continue_on_error", False):
                    break
        
        # Final result
        return {
            "status": "completed" if not self.state["errors"] else "failed",
            "outputs": self.state["outputs"],
            "chain_of_thought": self.state["chain_of_thought"],
            "errors": self.state["errors"]
        }
    
    def _build_graph(self, workflow: Dict):
        """Build LangGraph state machine from workflow"""
        
        graph = StateGraph(dict)
        
        # Add nodes
        for node_id, node in workflow["nodes"].items():
            graph.add_node(node_id, self._create_node_function(node))
        
        # Add edges (connections)
        for connection in workflow.get("connections", []):
            graph.add_edge(connection["from"], connection["to"])
        
        # Set entry point (first trigger node)
        trigger_nodes = [
            n for n in workflow["nodes"].values()
            if n["type"] in ["schedule", "webhook", "file_upload"]
        ]
        if trigger_nodes:
            graph.set_entry_point(trigger_nodes[0]["id"])
        
        # Set end point
        graph.add_edge(workflow["nodes"][-1]["id"], END)
        
        self.graph = graph.compile()
    
    def _create_node_function(self, node: Dict):
        """Create executable function for node"""
        
        async def node_function(state: Dict) -> Dict:
            result = await self.node_executor.execute(node, state)
            state["outputs"][node["id"]] = result["output"]
            return state
        
        return node_function
    
    def _get_execution_order(self, workflow: Dict) -> List[str]:
        """
        Determine execution order using topological sort.
        
        Returns list of node IDs in execution order.
        """
        
        # Build dependency graph
        dependencies = {}
        for node_id in workflow["nodes"].keys():
            dependencies[node_id] = []
        
        for connection in workflow.get("connections", []):
            dependencies[connection["to"]].append(connection["from"])
        
        # Topological sort (Kahn's algorithm)
        in_degree = {node_id: len(deps) for node_id, deps in dependencies.items()}
        queue = [node_id for node_id, degree in in_degree.items() if degree == 0]
        result = []
        
        while queue:
            node_id = queue.pop(0)
            result.append(node_id)
            
            # Find nodes that depend on this one
            for connection in workflow.get("connections", []):
                if connection["from"] == node_id:
                    dependent = connection["to"]
                    in_degree[dependent] -= 1
                    if in_degree[dependent] == 0:
                        queue.append(dependent)
        
        # Check for cycles
        if len(result) != len(workflow["nodes"]):
            raise ValueError("Workflow contains cycles")
        
        return result
```

### Node Executor Implementation

```python
# backend/app/services/node_executor.py

from typing import Dict, Any
import asyncio
from app.services.camera_handler import CameraHandler
from app.services.document_monitor import DocumentMonitor

class NodeExecutor:
    """
    Executes individual workflow nodes based on their type.
    """
    
    def __init__(self, model_router):
        self.model_router = model_router
        self.camera_handler = CameraHandler()
        self.document_monitor = DocumentMonitor()
    
    async def execute(self, node: Dict, state: Dict) -> Dict[str, Any]:
        """
        Execute a single node and return results.
        
        Args:
            node: Node configuration
            state: Current workflow state
            
        Returns:
            Dict with output, chain_of_thought, and metadata
        """
        
        node_type = node["type"]
        
        # Route to appropriate handler
        if node_type == "llm":
            return await self._execute_llm(node, state)
        elif node_type == "vision":
            return await self._execute_vision(node, state)
        elif node_type == "camera":
            return await self._execute_camera(node, state)
        elif node_type == "document":
            return await self._execute_document(node, state)
        elif node_type == "web_scrape":
            return await self._execute_web_scrape(node, state)
        elif node_type == "email":
            return await self._execute_email(node, state)
        elif node_type == "agent_router":
            return await self._execute_agent_router(node, state)
        elif node_type == "condition":
            return await self._execute_condition(node, state)
        elif node_type == "code":
            return await self._execute_code(node, state)
        else:
            raise ValueError(f"Unknown node type: {node_type}")
    
    async def _execute_llm(self, node: Dict, state: Dict) -> Dict:
        """Execute LLM node"""
        
        # Get input from previous nodes
        input_text = self._get_node_input(node, state)
        
        # Prepare messages
        messages = []
        if node.get("system_prompt"):
            messages.append({
                "role": "system",
                "content": node["system_prompt"]
            })
        
        user_prompt = node.get("user_prompt", "") + "\n\n" + input_text
        messages.append({
            "role": "user",
            "content": user_prompt
        })
        
        # Chain of thought tracking
        chain_of_thought = [
            f"Preparing LLM call with provider: {node.get('provider', 'auto')}",
            f"Model: {node.get('model', 'auto-select')}",
            f"Input length: {len(input_text)} characters"
        ]
        
        # Call model via router
        result = self.model_router.call_model(
            messages=messages,
            provider=node.get("provider", "auto"),
            model=node.get("model", "auto"),
            temperature=node.get("temperature", 0.7),
            max_cost=node.get("max_cost", 0.05),
            privacy_level=node.get("privacy_level", "low"),
            fallbacks=node.get("fallbacks", [])
        )
        
        chain_of_thought.extend([
            f"Selected model: {result['provider']}:{result['model']}",
            f"Response generated: {len(result['response'])} characters",
            f"Cost: ${result['cost']:.4f}"
        ])
        
        return {
            "output": result["response"],
            "chain_of_thought": chain_of_thought,
            "metadata": {
                "provider": result["provider"],
                "model": result["model"],
                "cost": result["cost"],
                "tokens": result["tokens"]
            }
        }
    
    async def _execute_vision(self, node: Dict, state: Dict) -> Dict:
        """Execute vision analysis node"""
        
        # Get image from previous node (camera or upload)
        image_data = self._get_node_input(node, state, input_type="image")
        
        chain_of_thought = [
            "Preparing vision analysis",
            f"Image size: {len(image_data)} bytes"
        ]
        
        # Select vision model
        result = self.model_router.call_model(
            messages=[{
                "role": "user",
                "content": [
                    {"type": "text", "text": node.get("prompt", "Describe this image")},
                    {"type": "image_url", "image_url": {"url": f"data:image/jpeg;base64,{image_data}"}}
                ]
            }],
            provider=node.get("provider", "auto"),
            model=node.get("model", "gpt-4-vision"),
            capabilities=["vision"]
        )
        
        chain_of_thought.append(f"Analysis complete using {result['model']}")
        
        return {
            "output": result["response"],
            "chain_of_thought": chain_of_thought,
            "metadata": {"cost": result["cost"]}
        }
    
    async def _execute_camera(self, node: Dict, state: Dict) -> Dict:
        """Execute camera capture node"""
        
        chain_of_thought = [
            f"Capturing from: {node.get('source', 'webcam')}",
            f"FPS: {node.get('fps', 2)}"
        ]
        
        # Capture frame
        frame = await self.camera_handler.capture_frame(
            source=node.get("source", "webcam"),
            url=node.get("url"),
            resolution=node.get("resolution", "1920x1080")
        )
        
        # Optional: Motion detection
        if node.get("detect_motion", False):
            motion_detected = await self.camera_handler.detect_motion(
                frame,
                threshold=node.get("motion_threshold", 0.1)
            )
            chain_of_thought.append(f"Motion detected: {motion_detected}")
        
        chain_of_thought.append("Frame captured successfully")
        
        return {
            "output": frame,
            "chain_of_thought": chain_of_thought,
            "metadata": {
                "width": frame.shape[1],
                "height": frame.shape[0]
            }
        }
    
    async def _execute_agent_router(self, node: Dict, state: Dict) -> Dict:
        """Execute agent router (AI decides next path)"""
        
        # Get current state summary
        state_summary = self._summarize_state(state)
        
        # Prepare decision prompt
        prompt = f"""
        Current workflow state:
        {state_summary}
        
        Decision task: {node.get('prompt', 'Decide the next action')}
        
        Available paths:
        {', '.join(node.get('paths', []))}
        
        Analyze the situation and decide which path to take.
        Explain your reasoning step by step.
        End with: DECISION: [path_name]
        """
        
        chain_of_thought = ["Agent analyzing current state..."]
        
        # Call LLM for decision
        result = self.model_router.call_model(
            messages=[{"role": "user", "content": prompt}],
            provider="auto",
            temperature=0.3  # Lower temperature for more deterministic decisions
        )
        
        # Parse decision
        response = result["response"]
        decision_line = [line for line in response.split("\n") if "DECISION:" in line]
        decision = decision_line[0].split("DECISION:")[1].strip() if decision_line else node.get('paths', [])[0]
        
        # Extract reasoning
        reasoning_lines = response.split("DECISION:")[0].strip().split("\n")
        chain_of_thought.extend(reasoning_lines)
        chain_of_thought.append(f"Decision: {decision}")
        
        return {
            "output": decision,
            "chain_of_thought": chain_of_thought,
            "metadata": {
                "decision": decision,
                "reasoning": response
            }
        }
    
    def _get_node_input(self, node: Dict, state: Dict, input_type: str = "text") -> Any:
        """Get input for current node from previous nodes"""
        
        # Find connected input nodes
        inputs = []
        for connection in state.get("connections", []):
            if connection["to"] == node["id"]:
                from_node_output = state["outputs"].get(connection["from"])
                if from_node_output:
                    inputs.append(from_node_output)
        
        # Combine inputs
        if input_type == "text":
            return "\n\n".join(str(inp) for inp in inputs)
        else:
            return inputs[0] if inputs else None
    
    def _summarize_state(self, state: Dict) -> str:
        """Create summary of current workflow state"""
        summary_parts = []
        for node_id, output in state["outputs"].items():
            summary_parts.append(f"- {node_id}: {str(output)[:100]}...")
        return "\n".join(summary_parts)
```

---

## Prompts & AI Instructions

### System Prompts for Different Tasks

```python
# backend/app/utils/prompt_templates.py

PROMPT_TEMPLATES = {
    
    # Document Summarization
    "document_summary": """
You are an expert document analyzer. Your task is to summarize the following document concisely.

Focus on:
- Main topics and key points
- Important conclusions or findings
- Any action items or recommendations

Document:
{document_text}

Provide a clear, structured summary in 2-3 paragraphs.
""",
    
    # Change Detection Analysis
    "change_analysis": """
You are monitoring a document for changes. Compare the old and new versions and provide a detailed analysis.

Old Version:
{old_content}

New Version:
{new_content}

Analyze:
1. What changed? (additions, deletions, modifications)
2. Significance of changes (critical, important, minor)
3. Potential impact or implications
4. Recommended actions

Provide a structured analysis.
""",
    
    # Vision Analysis
    "vision_analysis": """
Analyze this image in detail. Describe:
- What objects/people are present
- What activity or scene is depicted
- Any notable details or anomalies
- Context and setting

Be specific and detailed in your description.
""",
    
    # Camera Security Monitoring
    "security_monitoring": """
You are a security monitoring AI. Analyze this camera frame for:

1. People detected (count, positions, activities)
2. Vehicles or objects of interest
3. Any suspicious or unusual activity
4. Safety concerns or violations

Current context: {context}

Provide assessment:
- ALERT LEVEL: (NONE/LOW/MEDIUM/HIGH/CRITICAL)
- FINDINGS: Detailed observations
- RECOMMENDATION: Suggested action
""",
    
    # Agent Decision Making
    "agent_decision": """
You are an intelligent workflow agent. Based on the current state, decide the best course of action.

Current State:
{state_summary}

Available Actions:
{available_actions}

Decision Criteria:
{criteria}

Think through this step-by-step:
1. Assess the current situation
2. Evaluate each available action
3. Consider potential outcomes
4. Make your decision

Format your response:
REASONING: [Your step-by-step thinking]
DECISION: [Chosen action]
CONFIDENCE: [0-100%]
""",
    
    # Email Composition
    "compose_email": """
Compose a professional email based on the following information:

Recipient: {recipient}
Context: {context}
Key Points: {key_points}

The email should be:
- Professional and clear
- Concise but informative
- Action-oriented if needed
- Appropriately formal/informal based on context

Generate:
Subject: [subject line]
Body: [email content]
""",
    
    # Code Generation
    "code_generation": """
Generate Python code to accomplish the following task:

Task: {task_description}
Input: {input_description}
Expected Output: {output_description}

Requirements:
- Clean, readable code with comments
- Error handling
- Type hints where appropriate
- Follow Python best practices

Generate the complete code.
""",
    
    # Data Extraction
    "data_extraction": """
Extract structured data from the following text:

Text:
{text}

Extract:
{fields_to_extract}

Return data in JSON format with the specified fields.
Ensure accuracy and completeness.
""",
    
    # Workflow Optimization Suggestions
    "workflow_optimization": """
Analyze this workflow and suggest optimizations:

Workflow:
{workflow_definition}

Current Performance:
- Average execution time: {avg_time}
- Cost per run: ${cost}
- Success rate: {success_rate}%

Provide suggestions for:
1. Reducing execution time
2. Lowering costs
3. Improving reliability
4. Better model selection

Be specific and actionable.
"""
}

# Prompt builder helper
def build_prompt(template_name: str, **kwargs) -> str:
    """Build a prompt from template with provided variables"""
    template = PROMPT_TEMPLATES.get(template_name)
    if not template:
        raise ValueError(f"Template '{template_name}' not found")
    return template.format(**kwargs)

# Example usage:
# prompt = build_prompt(
#     "document_summary",
#     document_text="Lorem ipsum..."
# )
```

### Chain of Thought Prompting

```python
# Chain of thought prompting for complex reasoning

COT_SYSTEM_PROMPT = """
You are an AI assistant that thinks step-by-step before answering.

For each question:
1. Break down the problem
2. Consider relevant information
3. Reason through each step
4. Arrive at a conclusion

Always show your thinking process before the final answer.
"""

def create_cot_prompt(query: str, context: str = "") -> List[Dict]:
    """Create chain-of-thought prompt"""
    return [
        {"role": "system", "content": COT_SYSTEM_PROMPT},
        {"role": "user", "content": f"""
Context: {context}

Question: {query}

Think through this step-by-step:
1. First, let me understand what's being asked...
2. The relevant information is...
3. Considering this, I can reason that...
4. Therefore, the answer is...

Provide your reasoning and final answer.
"""}
    ]
```

---

## Database Schema

### PostgreSQL Schema

```sql
-- Users table
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email VARCHAR(255) UNIQUE NOT NULL,
    hashed_password VARCHAR(255) NOT NULL,
    full_name VARCHAR(255),
    is_active BOOLEAN DEFAULT TRUE,
    is_superuser BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- Workflows table
CREATE TABLE workflows (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    definition JSONB NOT NULL,  -- Full workflow JSON
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- Nodes table (for easy querying)
CREATE TABLE nodes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    workflow_id UUID REFERENCES workflows(id) ON DELETE CASCADE,
    node_id VARCHAR(255) NOT NULL,  -- ID within workflow
    type VARCHAR(50) NOT NULL,
    config JSONB NOT NULL,
    position JSONB NOT NULL,  -- {x, y}
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW(),
    