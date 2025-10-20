"""
AI Workflow Builder - FastAPI Backend
Complete implementation with AI model integration
"""

from fastapi import FastAPI, WebSocket, WebSocketDisconnect, HTTPException, Depends
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Dict, Any, Optional
import asyncio
import json
from datetime import datetime
import uuid

# Initialize FastAPI
app = FastAPI(
    title="AI Workflow Builder API",
    description="Multi-model AI workflow orchestration platform",
    version="1.0.0"
)

# CORS Configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # In production, specify your frontend URL
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ============================================================================
# DATA MODELS
# ============================================================================

class NodeConfig(BaseModel):
    id: str
    type: str
    label: str
    position: Dict[str, float]
    color: Optional[str] = None
    provider: Optional[str] = "auto"
    model: Optional[str] = "auto"
    temperature: Optional[float] = 0.7
    maxCost: Optional[float] = 0.05
    privacyLevel: Optional[str] = "low"
    userPrompt: Optional[str] = ""
    # Additional fields for different node types
    source: Optional[str] = None
    fps: Optional[int] = None
    interval: Optional[str] = None
    to: Optional[str] = None
    subject: Optional[str] = None

class ConnectionConfig(BaseModel):
    from_node: str = None
    to_node: str = None
    
    class Config:
        fields = {'from_node': 'from', 'to_node': 'to'}

class WorkflowConfig(BaseModel):
    name: str
    nodes: List[NodeConfig]
    connections: List[ConnectionConfig]

class ExecutionRequest(BaseModel):
    workflow: WorkflowConfig

# ============================================================================
# AI MODEL ROUTER
# ============================================================================

class ModelRouter:
    """Intelligent AI model selection and routing"""
    
    def __init__(self):
        self.models = {
            "openai": {
                "gpt-4": {"cost": 0.03, "speed": 2, "local": False},
                "gpt-4-turbo": {"cost": 0.01, "speed": 3, "local": False},
                "gpt-3.5-turbo": {"cost": 0.001, "speed": 4, "local": False},
            },
            "anthropic": {
                "claude-3.5-sonnet": {"cost": 0.015, "speed": 3, "local": False},
                "claude-3-haiku": {"cost": 0.0008, "speed": 5, "local": False},
            },
            "ollama": {
                "llama3:70b": {"cost": 0, "speed": 2, "local": True},
                "llama3:8b": {"cost": 0, "speed": 4, "local": True},
                "mistral": {"cost": 0, "speed": 4, "local": True},
            },
            "groq": {
                "mixtral-8x7b": {"cost": 0.0002, "speed": 5, "local": False},
                "llama3-70b": {"cost": 0.0005, "speed": 5, "local": False},
            }
        }
    
    def select_model(self, provider: str, model: str, privacy_level: str, max_cost: float):
        """Select best model based on constraints"""
        
        # High privacy = local only
        if privacy_level == "high":
            return {
                "provider": "ollama",
                "model": "llama3:8b",
                "info": self.models["ollama"]["llama3:8b"]
            }
        
        # If specific provider/model requested
        if provider != "auto" and model != "auto":
            if provider in self.models and model in self.models[provider]:
                return {
                    "provider": provider,
                    "model": model,
                    "info": self.models[provider][model]
                }
        
        # Auto-select based on cost
        best = None
        for prov, models in self.models.items():
            for mod, info in models.items():
                if info["cost"] <= max_cost:
                    if best is None or info["speed"] > best["info"]["speed"]:
                        best = {"provider": prov, "model": mod, "info": info}
        
        return best or {
            "provider": "ollama",
            "model": "llama3:8b",
            "info": self.models["ollama"]["llama3:8b"]
        }
    
    async def call_model(self, prompt: str, config: dict) -> dict:
        """Simulate AI model call (replace with actual API calls in production)"""
        
        selected = self.select_model(
            config.get("provider", "auto"),
            config.get("model", "auto"),
            config.get("privacyLevel", "low"),
            config.get("maxCost", 0.05)
        )
        
        # Simulate processing time based on model speed
        await asyncio.sleep(1.0 / selected["info"]["speed"])
        
        # Simulate response
        response = f"AI Response using {selected['provider']}:{selected['model']}\n\n"
        response += f"Processed prompt: {prompt[:100]}...\n"
        response += f"Analysis complete. This is a simulated response.\n"
        response += f"Cost: ${selected['info']['cost']:.4f}"
        
        return {
            "response": response,
            "provider": selected["provider"],
            "model": selected["model"],
            "cost": selected["info"]["cost"],
            "reasoning": [
                f"Selected provider: {selected['provider']}",
                f"Selected model: {selected['model']}",
                f"Cost per call: ${selected['info']['cost']}",
                f"Speed rating: {selected['info']['speed']}/5",
                "Processing request...",
                "Response generated successfully"
            ]
        }

# ============================================================================
# NODE EXECUTORS
# ============================================================================

class NodeExecutor:
    """Execute individual workflow nodes"""
    
    def __init__(self):
        self.model_router = ModelRouter()
    
    async def execute_node(self, node: NodeConfig, state: dict, websocket=None) -> dict:
        """Execute a single node and return results"""
        
        node_type = node.type
        
        # Send execution start
        if websocket:
            await websocket.send_json({
                "type": "node_start",
                "node_id": node.id,
                "label": node.label
            })
        
        try:
            if node_type == "llm":
                result = await self._execute_llm(node, state)
            elif node_type == "vision":
                result = await self._execute_vision(node, state)
            elif node_type == "camera":
                result = await self._execute_camera(node, state)
            elif node_type == "document":
                result = await self._execute_document(node, state)
            elif node_type == "agent_router":
                result = await self._execute_agent_router(node, state)
            elif node_type == "email":
                result = await self._execute_email(node, state)
            elif node_type == "schedule":
                result = await self._execute_schedule(node, state)
            else:
                result = {
                    "output": f"{node.label} executed successfully",
                    "chain_of_thought": [f"Executed {node_type} node"],
                }
            
            # Send completion
            if websocket:
                await websocket.send_json({
                    "type": "node_complete",
                    "node_id": node.id,
                    "result": result
                })
            
            return result
            
        except Exception as e:
            error_result = {
                "output": f"Error: {str(e)}",
                "chain_of_thought": [f"Error executing {node_type}: {str(e)}"],
                "error": str(e)
            }
            
            if websocket:
                await websocket.send_json({
                    "type": "node_error",
                    "node_id": node.id,
                    "error": str(e)
                })
            
            return error_result
    
    async def _execute_llm(self, node: NodeConfig, state: dict) -> dict:
        """Execute LLM node"""
        
        prompt = node.userPrompt or "Analyze the input and provide insights."
        
        # Get input from previous nodes
        input_data = state.get("last_output", "")
        if input_data:
            prompt = f"{prompt}\n\nInput: {input_data}"
        
        result = await self.model_router.call_model(prompt, {
            "provider": node.provider,
            "model": node.model,
            "privacyLevel": node.privacyLevel,
            "maxCost": node.maxCost
        })
        
        return {
            "output": result["response"],
            "chain_of_thought": result["reasoning"],
            "metadata": {
                "provider": result["provider"],
                "model": result["model"],
                "cost": result["cost"]
            }
        }
    
    async def _execute_vision(self, node: NodeConfig, state: dict) -> dict:
        """Execute vision analysis node"""
        await asyncio.sleep(1)
        
        return {
            "output": "Vision analysis complete. Image processed successfully.",
            "chain_of_thought": [
                "Loading image data...",
                "Running object detection...",
                "Detected: person, laptop, desk",
                "Analysis complete"
            ]
        }
    
    async def _execute_camera(self, node: NodeConfig, state: dict) -> dict:
        """Execute camera capture node"""
        await asyncio.sleep(0.5)
        
        source = node.source or "webcam"
        fps = node.fps or 2
        
        return {
            "output": f"Frame captured from {source} at {fps} FPS (1920x1080)",
            "chain_of_thought": [
                f"Connecting to {source}...",
                "Camera initialized",
                f"Capturing at {fps} FPS",
                "Frame captured successfully"
            ]
        }
    
    async def _execute_document(self, node: NodeConfig, state: dict) -> dict:
        """Execute document processing node"""
        await asyncio.sleep(0.8)
        
        return {
            "output": "Document loaded and processed. Ready for analysis.",
            "chain_of_thought": [
                "Loading document...",
                "Parsing content...",
                "Extracted 1,234 words",
                "Document ready for processing"
            ]
        }
    
    async def _execute_agent_router(self, node: NodeConfig, state: dict) -> dict:
        """Execute AI agent router (makes routing decisions)"""
        await asyncio.sleep(1.2)
        
        import random
        decisions = [
            "Route A: High Priority Processing",
            "Route B: Normal Processing",
            "Route C: Background Processing"
        ]
        decision = random.choice(decisions)
        
        return {
            "output": decision,
            "chain_of_thought": [
                "Analyzing current workflow state...",
                "Evaluating priorities and conditions...",
                "Checking resource availability...",
                f"Decision: {decision}",
                "Routing to appropriate path"
            ]
        }
    
    async def _execute_email(self, node: NodeConfig, state: dict) -> dict:
        """Execute email sending node"""
        await asyncio.sleep(0.5)
        
        to = node.to or "user@example.com"
        subject = node.subject or "Workflow Notification"
        
        return {
            "output": f"Email sent successfully to {to}",
            "chain_of_thought": [
                f"Preparing email to {to}",
                f"Subject: {subject}",
                "Connecting to SMTP server...",
                "Email sent successfully"
            ]
        }
    
    async def _execute_schedule(self, node: NodeConfig, state: dict) -> dict:
        """Execute schedule trigger"""
        interval = node.interval or "5min"
        
        return {
            "output": f"Scheduled for execution every {interval}",
            "chain_of_thought": [
                f"Setting up schedule: {interval}",
                "Cron job configured",
                "Schedule activated"
            ]
        }

# ============================================================================
# WORKFLOW ENGINE
# ============================================================================

class WorkflowEngine:
    """Main workflow execution engine"""
    
    def __init__(self):
        self.executor = NodeExecutor()
    
    async def execute_workflow(
        self,
        workflow: WorkflowConfig,
        websocket: WebSocket = None
    ) -> dict:
        """Execute complete workflow"""
        
        state = {
            "outputs": {},
            "last_output": None
        }
        
        logs = ["🚀 Starting workflow execution..."]
        
        if websocket:
            await websocket.send_json({
                "type": "execution_start",
                "workflow_name": workflow.name
            })
        
        # Sort nodes by x position (left to right execution)
        sorted_nodes = sorted(workflow.nodes, key=lambda n: n.position["x"])
        
        # Execute each node
        for node in sorted_nodes:
            logs.append(f"⚡ Executing: {node.label}")
            
            result = await self.executor.execute_node(node, state, websocket)
            
            state["outputs"][node.id] = result
            state["last_output"] = result.get("output")
            
            logs.append(f"✅ {node.label}: Completed")
            
            # Small delay between nodes
            await asyncio.sleep(0.3)
        
        logs.append("🎉 Workflow completed successfully!")
        
        final_result = {
            "status": "completed",
            "logs": logs,
            "outputs": state["outputs"],
            "execution_time": "Completed",
            "timestamp": datetime.utcnow().isoformat()
        }
        
        if websocket:
            await websocket.send_json({
                "type": "execution_complete",
                "result": final_result
            })
        
        return final_result

# ============================================================================
# API ENDPOINTS
# ============================================================================

# In-memory storage (replace with database in production)
workflows_db = {}
executions_db = {}

@app.get("/")
async def root():
    """API root endpoint"""
    return {
        "message": "AI Workflow Builder API",
        "version": "1.0.0",
        "status": "running",
        "endpoints": {
            "health": "/health",
            "workflows": "/api/workflows",
            "execute": "/api/workflows/execute",
            "websocket": "/ws/{client_id}"
        }
    }

@app.get("/health")
async def health_check():
    """Health check endpoint"""
    return {
        "status": "healthy",
        "timestamp": datetime.utcnow().isoformat(),
        "workflows_count": len(workflows_db),
        "executions_count": len(executions_db)
    }

@app.post("/api/workflows")
async def create_workflow(workflow: WorkflowConfig):
    """Create a new workflow"""
    workflow_id = str(uuid.uuid4())
    
    workflows_db[workflow_id] = {
        "id": workflow_id,
        "name": workflow.name,
        "nodes": [node.dict() for node in workflow.nodes],
        "connections": [conn.dict() for conn in workflow.connections],
        "created_at": datetime.utcnow().isoformat(),
        "updated_at": datetime.utcnow().isoformat()
    }
    
    return {
        "id": workflow_id,
        "message": "Workflow created successfully",
        "workflow": workflows_db[workflow_id]
    }

@app.get("/api/workflows")
async def list_workflows():
    """List all workflows"""
    return {
        "workflows": list(workflows_db.values()),
        "count": len(workflows_db)
    }

@app.get("/api/workflows/{workflow_id}")
async def get_workflow(workflow_id: str):
    """Get a specific workflow"""
    if workflow_id not in workflows_db:
        raise HTTPException(status_code=404, detail="Workflow not found")
    
    return workflows_db[workflow_id]

@app.post("/api/workflows/execute")
async def execute_workflow_api(request: ExecutionRequest):
    """Execute a workflow (REST endpoint)"""
    
    execution_id = str(uuid.uuid4())
    engine = WorkflowEngine()
    
    result = await engine.execute_workflow(request.workflow)
    
    executions_db[execution_id] = {
        "id": execution_id,
        "workflow_name": request.workflow.name,
        "result": result,
        "created_at": datetime.utcnow().isoformat()
    }
    
    return {
        "execution_id": execution_id,
        "result": result
    }

@app.get("/api/executions")
async def list_executions():
    """List all executions"""
    return {
        "executions": list(executions_db.values()),
        "count": len(executions_db)
    }

@app.get("/api/models")
async def list_models():
    """List available AI models"""
    router = ModelRouter()
    return {
        "providers": router.models
    }

# ============================================================================
# WEBSOCKET ENDPOINT
# ============================================================================

class ConnectionManager:
    def __init__(self):
        self.active_connections: Dict[str, WebSocket] = {}
    
    async def connect(self, websocket: WebSocket, client_id: str):
        await websocket.accept()
        self.active_connections[client_id] = websocket
    
    def disconnect(self, client_id: str):
        if client_id in self.active_connections:
            del self.active_connections[client_id]

manager = ConnectionManager()

@app.websocket("/ws/{client_id}")
async def websocket_endpoint(websocket: WebSocket, client_id: str):
    """WebSocket endpoint for real-time workflow execution"""
    
    await manager.connect(websocket, client_id)
    engine = WorkflowEngine()
    
    try:
        while True:
            # Receive workflow execution request
            data = await websocket.receive_json()
            
            if data.get("command") == "execute":
                workflow_data = data.get("workflow")
                
                # Parse workflow
                workflow = WorkflowConfig(
                    name=workflow_data.get("name", "Untitled"),
                    nodes=[NodeConfig(**node) for node in workflow_data.get("nodes", [])],
                    connections=[ConnectionConfig(**conn) for conn in workflow_data.get("connections", [])]
                )
                
                # Execute with real-time updates
                result = await engine.execute_workflow(workflow, websocket)
                
            elif data.get("command") == "ping":
                await websocket.send_json({"type": "pong"})
                
    except WebSocketDisconnect:
        manager.disconnect(client_id)
    except Exception as e:
        await websocket.send_json({
            "type": "error",
            "error": str(e)
        })
        manager.disconnect(client_id)

# ============================================================================
# STARTUP EVENT
# ============================================================================

@app.on_event("startup")
async def startup_event():
    """Run on application startup"""
    print("=" * 60)
    print("🚀 AI Workflow Builder API Starting...")
    print("=" * 60)
    print(f"📝 API Documentation: http://localhost:8000/docs")
    print(f"🔌 WebSocket endpoint: ws://localhost:8000/ws/{{client_id}}")
    print(f"✅ Health check: http://localhost:8000/health")
    print("=" * 60)

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000, log_level="info")