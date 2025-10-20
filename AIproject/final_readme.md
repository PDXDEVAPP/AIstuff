# 🚀 AI Workflow Builder

**A complete visual workflow orchestration platform with multi-model AI integration**

Build, execute, and monitor AI-powered workflows with drag-and-drop simplicity. Supports OpenAI, Anthropic, Azure, Ollama (local), and Groq models.

![License](https://img.shields.io/badge/license-MIT-blue.svg)
![Python](https://img.shields.io/badge/python-3.10+-blue.svg)
![FastAPI](https://img.shields.io/badge/FastAPI-0.104+-green.svg)
![React](https://img.shields.io/badge/React-18+-blue.svg)

---

## ✨ Features

### 🎨 Visual Workflow Builder
- **Drag-and-drop canvas** - Build workflows visually
- **Real-time execution** - Watch your workflow run live
- **Chain of thought** - See AI reasoning at each step
- **Save/Load workflows** - Export and import as JSON

### 🤖 Multi-Model AI Support
- **OpenAI** - GPT-4, GPT-4 Turbo, GPT-3.5
- **Anthropic** - Claude 3.5 Sonnet, Claude 3 Haiku
- **Ollama** - Llama 3, Mistral, LLaVA (FREE local models)
- **Groq** - Ultra-fast inference
- **Auto-select** - Intelligent model routing based on cost/speed/privacy

### 📦 Node Types
- **Triggers** - Schedule, Webhook, File Upload
- **Inputs** - Camera, Documents, Web Scraping
- **AI Models** - LLM, Vision Analysis, Embeddings
- **Actions** - Email, Save Data, API Calls
- **Control** - Conditions, Agent Router, Code Execution

### 🔒 Privacy Levels
- **Low** - Any cloud provider (fastest/cheapest)
- **Medium** - Enterprise cloud only
- **High** - Local models only (Ollama)

---

## 🚀 Quick Start (2 Minutes)

### Option 1: Automatic Setup (Easiest)

**Mac/Linux:**
```bash
# Download and run
curl -O https://raw.githubusercontent.com/your-repo/start.sh
chmod +x start.sh
./start.sh
```

**Windows:**
```bash
# Download start.bat and double-click it
# Or run in Command Prompt:
start.bat
```

### Option 2: Manual Setup

```bash
# 1. Create project directory
mkdir ai-workflow-builder
cd ai-workflow-builder

# 2. Create backend directory
mkdir backend
cd backend

# 3. Save backend code as main.py
# (Copy from backend_main artifact above)

# 4. Install dependencies
pip install fastapi uvicorn websockets pydantic python-dotenv

# 5. Create .env file (optional)
echo "OPENAI_API_KEY=your-key-here" > .env

# 6. Start the server
python -m uvicorn main:app --reload --port 8000
```

**That's it!** 🎉

- Backend API: http://localhost:8000
- API Docs: http://localhost:8000/docs
- Frontend: Open the React artifact in your browser

---

## 📚 Complete File Structure

```
ai-workflow-builder/
├── README.md                   # This file
├── SETUP_GUIDE.md             # Detailed setup instructions
├── start.sh                   # Quick start script (Mac/Linux)
├── start.bat                  # Quick start script (Windows)
├── docker-compose.yml         # Docker setup
├── .env.example               # Environment variables template
│
├── backend/
│   ├── main.py               # ⭐ Main FastAPI application
│   ├── requirements.txt      # Python dependencies
│   ├── .env                  # Your API keys (create this)
│   └── Dockerfile           # Docker configuration
│
├── frontend/
│   └── (React app is in the artifact above)
│
└── docs/
    └── AI_WORKFLOW_BUILDER_DOCS.md  # Complete documentation
```

---

## 🎯 Usage Examples

### Example 1: Simple AI Chat

```bash
curl -X POST http://localhost:8000/api/workflows/execute \
  -H "Content-Type: application/json" \
  -d '{
    "workflow": {
      "name": "AI Chat",
      "nodes": [{
        "id": "llm_1",
        "type": "llm",
        "label": "Chat",
        "position": {"x": 100, "y": 100},
        "provider": "auto",
        "userPrompt": "Explain quantum computing"
      }],
      "connections": []
    }
  }'
```

### Example 2: Document Analysis

1. Open frontend at http://localhost:5173
2. Add **Document** node
3. Add **LLM Call** node
4. Add **Email** node
5. Connect them: Document → LLM → Email
6. Configure LLM prompt: "Summarize this document"
7. Click **Execute Workflow**
8. Watch real-time execution with chain of thought!

### Example 3: Camera Monitoring

```javascript
// Create workflow via API
const workflow = {
  name: "Security Monitor",
  nodes: [
    {
      id: "camera_1",
      type: "camera",
      label: "Webcam",
      position: { x: 100, y: 100 },
      source: "webcam",
      fps: 2
    },
    {
      id: "vision_1",
      type: "vision",
      label: "Analyze Frame",
      position: { x: 300, y: 100 }
    },
    {
      id: "router_1",
      type: "agent_router",
      label: "Threat Detection",
      position: { x: 500, y: 100 }
    },
    {
      id: "email_1",
      type: "email",
      label: "Alert",
      position: { x: 700, y: 100 },
      to: "security@company.com"
    }
  ],
  connections: [
    { from: "camera_1", to: "vision_1" },
    { from: "vision_1", to: "router_1" },
    { from: "router_1", to: "email_1" }
  ]
};
```

---

## 🔧 Configuration

### AI Provider Setup

#### OpenAI (Cloud)
1. Get API key: https://platform.openai.com/api-keys
2. Add to `.env`: `OPENAI_API_KEY=sk-proj-...`
3. Models available: GPT-4, GPT-4 Turbo, GPT-3.5

#### Anthropic (Cloud)
1. Get API key: https://console.anthropic.com/
2. Add to `.env`: `ANTHROPIC_API_KEY=sk-ant-...`
3. Models available: Claude 3.5 Sonnet, Claude 3 Haiku

#### Ollama (Local - FREE!)
1. Install: `curl https://ollama.ai/install.sh | sh`
2. Pull models: `ollama pull llama3:8b`
3. No API key needed!
4. Models available: Llama 3, Mistral, LLaVA, CodeLlama

#### Groq (Fast Cloud)
1. Get API key: https://console.groq.com/
2. Add to `.env`: `GROQ_API_KEY=gsk_...`
3. Models available: Mixtral, Llama 3 (ultra-fast)

---

## 📡 API Reference

### Core Endpoints

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/health` | GET | Health check |
| `/api/models` | GET | List available AI models |
| `/api/workflows` | POST | Create workflow |
| `/api/workflows` | GET | List all workflows |
| `/api/workflows/{id}` | GET | Get specific workflow |
| `/api/workflows/execute` | POST | Execute workflow (REST) |
| `/api/executions` | GET | List execution history |
| `/ws/{client_id}` | WS | Real-time execution (WebSocket) |

### Interactive Documentation

FastAPI provides automatic interactive API documentation:
- **Swagger UI**: http://localhost:8000/docs
- **ReDoc**: http://localhost:8000/redoc

---

## 🎨 Frontend Features

The React frontend (included in artifact above) provides:

- ✅ **Visual Canvas** - Drag nodes, create connections
- ✅ **Configuration Panel** - Customize each node
- ✅ **Real-time Execution** - Watch workflows run live
- ✅ **Chain of Thought** - See AI reasoning
- ✅ **Execution Logs** - Detailed execution history
- ✅ **Save/Load** - Export/import workflows as JSON
- ✅ **Model Selection** - Choose AI providers and models
- ✅ **Cost Tracking** - See estimated costs
- ✅ **Privacy Levels** - Control data privacy

### Using the Frontend

1. **Open the React artifact** in the chat above
2. The app runs entirely in your browser
3. It will connect to the backend at http://localhost:8000
4. Start building workflows visually!

---

## 🐳 Docker Setup

### Quick Start with Docker

```bash
# 1. Create docker-compose.yml
# (Copy from docker_compose artifact above)

# 2. Create .env file
echo "OPENAI_API_KEY=your-key" > .env

# 3. Start everything
docker-compose up -d

# 4. Check status
docker-compose ps

# 5. View logs
docker-compose logs -f

# Services running:
# - Backend: http://localhost:8000
# - PostgreSQL: localhost:5432
# - Redis: localhost:6379
# - Ollama: http://localhost:11434
```

### Stop Services

```bash
docker-compose down
```

---

## 🧪 Testing

### Test Backend Health

```bash
curl http://localhost:8000/health
```

Expected response:
```json
{
  "status": "healthy",
  "timestamp": "2025-10-19T...",
  "workflows_count": 0,
  "executions_count": 0
}
```

### Test AI Model Call

```bash
curl -X POST http://localhost:8000/api/workflows/execute \
  -H "Content-Type: application/json" \
  -d '{
    "workflow": {
      "name": "Test",
      "nodes": [{
        "id": "test_1",
        "type": "llm",
        "label": "Test LLM",
        "position": {"x": 100, "y": 100},
        "provider": "ollama",
        "model": "llama3:8b",
        "userPrompt": "Say hello"
      }],
      "connections": []
    }
  }'
```

### Test WebSocket

```javascript
// In browser console or Node.js
const ws = new WebSocket('ws://localhost:8000/ws/test-123');

ws.onopen = () => {
  console.log('Connected!');
  
  ws.send(JSON.stringify({
    command: 'execute',
    workflow: {
      name: 'WebSocket Test',
      nodes: [{
        id: 'llm_1',
        type: 'llm',
        label: 'Test',
        position: { x: 100, y: 100 },
        provider: 'ollama',
        userPrompt: 'Test message'
      }],
      connections: []
    }
  }));
};

ws.onmessage = (event) => {
  console.log('Received:', JSON.parse(event.data));
};
```

---

## 🔍 Troubleshooting

### Common Issues

#### "Connection refused" error
```bash
# Check if backend is running
curl http://localhost:8000/health

# Check the port
netstat -an | grep 8000

# Restart backend
python -m uvicorn main:app --reload --port 8000
```

#### "Model not found" error
```bash
# Pull Ollama models
ollama pull llama3:8b
ollama pull mistral

# List available models
ollama list
```

#### High API costs
```python
# Use local models (FREE)
"provider": "ollama"
"model": "llama3:8b"

# Or set strict limits
"maxCost": 0.001
"privacyLevel": "high"  # Forces local models
```

#### WebSocket connection fails
```bash
# Check CORS settings in main.py
# Ensure frontend origin is allowed

# Test WebSocket connectivity
wscat -c ws://localhost:8000/ws/test
```

---

## 📊 Performance Tips

### 1. Use Local Models for Development
```python
# FREE and fast for testing
{
  "provider": "ollama",
  "model": "llama3:8b"
}
```

### 2. Enable Caching
```python
# Cache repeated identical prompts
# Results are cached automatically in production
```

### 3. Optimize Workflow Design
- Keep workflows simple (< 10 nodes)
- Use parallel execution where possible
- Set appropriate cost limits
- Use faster models for simple tasks

### 4. Monitor Costs
```bash
# Check execution history
curl http://localhost:8000/api/executions

# Track costs in logs
docker-compose logs backend | grep "cost"
```

---

## 🚀 Production Deployment

### Deploy to Cloud

#### Heroku
```bash
# Create Procfile
echo "web: uvicorn main:app --host 0.0.0.0 --port \$PORT" > Procfile

# Deploy
heroku create your-app-name
git push heroku main
heroku config:set OPENAI_API_KEY=your-key
```

#### AWS (EC2)
```bash
# Install Docker
sudo yum install docker
sudo service docker start

# Run with Docker Compose
docker-compose -f docker-compose.prod.yml up -d
```

#### DigitalOcean App Platform
```bash
# Connect GitHub repository
# Add environment variables in dashboard
# Auto-deploys on push
```

### Environment Variables for Production

```bash
ENVIRONMENT=production
DATABASE_URL=postgresql://...
REDIS_URL=redis://...
SECRET_KEY=very-secure-random-string
CORS_ORIGINS=https://yourdomain.com
SENTRY_DSN=https://...
```

---

## 🔒 Security

### Best Practices

1. **Never commit API keys**
   ```bash
   echo ".env" >> .gitignore
   ```

2. **Use environment variables**
   ```bash
   export OPENAI_API_KEY=$(cat /path/to/secret)
   ```

3. **Enable authentication** (in production)
   ```python
   from fastapi.security import HTTPBearer
   security = HTTPBearer()
   ```

4. **Rate limiting**
   ```python
   @limiter.limit("10/minute")
   async def execute_workflow():
       pass
   ```

5. **Input validation**
   - All inputs validated with Pydantic
   - SQL injection protection built-in
   - XSS protection in frontend

---

## 📈 Roadmap

### v1.0 (Current) ✅
- Visual workflow builder
- Multi-model AI support
- Real-time execution
- WebSocket updates
- Chain of thought visualization

### v1.1 (Planned)
- [ ] User authentication
- [ ] Workflow templates
- [ ] Workflow marketplace
- [ ] Team collaboration
- [ ] Advanced analytics

### v1.2 (Future)
- [ ] Mobile app
- [ ] Voice control
- [ ] Custom node types
- [ ] Workflow versioning
- [ ] A/B testing

---

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

### Development Setup

```bash
# Clone repository
git clone https://github.com/yourusername/ai-workflow-builder.git
cd ai-workflow-builder

# Install dependencies
pip install -r requirements.txt

# Run tests
pytest

# Start development server
uvicorn main:app --reload
```

---

## 📄 License

MIT License - see LICENSE file for details

---

## 🙏 Acknowledgments

- **FastAPI** - Modern Python web framework
- **React** - Frontend framework
- **LangChain** - AI orchestration
- **Ollama** - Local AI models
- **OpenAI, Anthropic, Groq** - Cloud AI providers

---

## 📞 Support

- **Documentation**: See SETUP_GUIDE.md
- **API Docs**: http://localhost:8000/docs
- **Issues**: GitHub Issues
- **Discord**: Join our community

---

## 🌟 Star History

If you find this project useful, please consider giving it a star! ⭐

---

## 📸 Screenshots

### Visual Workflow Builder
![Workflow Builder](screenshots/builder.png)

### Real-time Execution
![Execution](screenshots/execution.png)

### Chain of Thought
![Chain of Thought](screenshots/chain-of-thought.png)

---

## 🎓 Tutorials

### Tutorial 1: Your First Workflow
1. Start the backend: `./start.sh`
2. Open frontend artifact in browser
3. Add "LLM Call" node
4. Configure with your prompt
5. Click "Execute"
6. Watch it run!

### Tutorial 2: Document Analysis Pipeline
1. Add "Document" node
2. Add "LLM Call" node (prompt: "Summarize")
3. Add "Email" node
4. Connect them: Doc → LLM → Email
5. Execute and get results!

### Tutorial 3: Using Local Models (Free!)
1. Install Ollama: `curl https://ollama.ai/install.sh | sh`
2. Pull model: `ollama pull llama3:8b`
3. In workflow, set provider to "ollama"
4. No API costs!

---

## 💡 Tips & Tricks

### Save Money
- Use Ollama for development (FREE)
- Set `maxCost` limits on nodes
- Use GPT-3.5 instead of GPT-4 when possible
- Cache frequently used prompts

### Improve Performance
- Use `privacyLevel: "high"` for local processing
- Keep workflows under 10 nodes
- Use faster models (Groq, GPT-3.5)
- Enable parallel execution

### Debug Issues
- Check logs: `docker-compose logs -f`
- Test API: http://localhost:8000/docs
- Verify models: `ollama list`
- Check health: `curl localhost:8000/health`

---

## 🎯 Use Cases

- **Document Processing** - Analyze, summarize, extract
- **Content Generation** - Blog posts, emails, reports
- **Data Analysis** - Process and visualize data
- **Automation** - Schedule tasks, monitor systems
- **Research** - Gather and synthesize information
- **Customer Service** - Chatbots, support automation
- **Security** - Monitor cameras, detect threats
- **Development** - Code generation, testing

---

## 🏆 Why AI Workflow Builder?

✅ **Open Source** - Free and customizable
✅ **Privacy-First** - Use local models (Ollama)
✅ **Multi-Model** - Support for all major AI providers
✅ **Visual** - No code required
✅ **Real-time** - Watch workflows execute live
✅ **Extensible** - Easy to add custom nodes
✅ **Production-Ready** - Built with FastAPI
✅ **Well-Documented** - Comprehensive guides

---

## 🚀 Get Started Now!

```bash
# Quick start (2 minutes)
curl -O https://raw.githubusercontent.com/your-repo/start.sh
chmod +x start.sh
./start.sh
```

Or follow the [Complete Setup Guide](SETUP_GUIDE.md)

**Happy Building! 🎉**

---

Made with ❤️ by the AI Workflow Builder Team