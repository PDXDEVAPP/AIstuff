import React, { useState, useRef, useEffect } from 'react';
import { Play, Pause, Settings, Zap, DollarSign, Lock, Eye, Camera, FileText, Mail, Globe, Clock, Database, Code, MessageSquare, GitBranch, Save, Plus, Trash2, X, Download, Upload, CheckCircle, AlertCircle } from 'lucide-react';

// AI Model configurations
const aiModels = {
  openai: {
    name: 'OpenAI',
    models: [
      { id: 'gpt-4', name: 'GPT-4', cost: 0.03, speed: 2, capabilities: ['text', 'vision', 'function'] },
      { id: 'gpt-4-turbo', name: 'GPT-4 Turbo', cost: 0.01, speed: 3, capabilities: ['text', 'vision', 'function'] },
      { id: 'gpt-3.5-turbo', name: 'GPT-3.5 Turbo', cost: 0.001, speed: 4, capabilities: ['text', 'function'] },
    ]
  },
  anthropic: {
    name: 'Anthropic',
    models: [
      { id: 'claude-3.5-sonnet', name: 'Claude 3.5 Sonnet', cost: 0.015, speed: 3, capabilities: ['text', 'vision', 'function'] },
      { id: 'claude-3-haiku', name: 'Claude 3 Haiku', cost: 0.0008, speed: 5, capabilities: ['text'] },
    ]
  },
  ollama: {
    name: 'Ollama (Local)',
    models: [
      { id: 'llama3:70b', name: 'Llama 3 70B', cost: 0, speed: 2, capabilities: ['text'], local: true },
      { id: 'llama3:8b', name: 'Llama 3 8B', cost: 0, speed: 4, capabilities: ['text'], local: true },
      { id: 'mistral', name: 'Mistral 7B', cost: 0, speed: 4, capabilities: ['text'], local: true },
      { id: 'llava', name: 'LLaVA', cost: 0, speed: 3, capabilities: ['vision'], local: true },
      { id: 'codellama', name: 'CodeLlama', cost: 0, speed: 3, capabilities: ['text', 'code'], local: true },
    ]
  },
  groq: {
    name: 'Groq',
    models: [
      { id: 'mixtral-8x7b', name: 'Mixtral 8x7B', cost: 0.0002, speed: 5, capabilities: ['text'] },
      { id: 'llama3-70b', name: 'Llama 3 70B', cost: 0.0005, speed: 5, capabilities: ['text'] },
    ]
  }
};

// Node type definitions
const nodeTypes = {
  trigger: {
    label: 'Triggers',
    icon: Clock,
    color: 'bg-blue-500',
    nodes: [
      { type: 'schedule', label: 'Schedule', icon: Clock, description: 'Run on schedule' },
      { type: 'webhook', label: 'Webhook', icon: Globe, description: 'HTTP trigger' },
      { type: 'file_upload', label: 'File Upload', icon: FileText, description: 'Upload files' },
    ]
  },
  input: {
    label: 'Inputs',
    icon: FileText,
    color: 'bg-green-500',
    nodes: [
      { type: 'camera', label: 'Camera Feed', icon: Camera, description: 'Capture video' },
      { type: 'document', label: 'Document', icon: FileText, description: 'Load documents' },
      { type: 'web_scrape', label: 'Web Scraper', icon: Globe, description: 'Scrape websites' },
    ]
  },
  ai: {
    label: 'AI Models',
    icon: Zap,
    color: 'bg-purple-500',
    nodes: [
      { type: 'llm', label: 'LLM Call', icon: MessageSquare, description: 'AI text generation' },
      { type: 'vision', label: 'Vision Analysis', icon: Eye, description: 'Image analysis' },
      { type: 'embedding', label: 'Embeddings', icon: Database, description: 'Vector embeddings' },
    ]
  },
  action: {
    label: 'Actions',
    icon: Mail,
    color: 'bg-orange-500',
    nodes: [
      { type: 'email', label: 'Send Email', icon: Mail, description: 'Send emails' },
      { type: 'save', label: 'Save Data', icon: Save, description: 'Save to database' },
      { type: 'api_call', label: 'API Call', icon: Globe, description: 'HTTP request' },
    ]
  },
  control: {
    label: 'Control',
    icon: GitBranch,
    color: 'bg-yellow-500',
    nodes: [
      { type: 'condition', label: 'Condition', icon: GitBranch, description: 'If/else logic' },
      { type: 'agent_router', label: 'Agent Router', icon: Zap, description: 'AI routing' },
      { type: 'code', label: 'Code', icon: Code, description: 'Run code' },
    ]
  }
};

// Canvas Node Component
const CanvasNode = ({ node, onSelect, onDelete, isSelected, onConnect, isExecuting }) => {
  const Icon = node.icon;
  const [isDragging, setIsDragging] = useState(false);
  const [position, setPosition] = useState(node.position);
  const dragStart = useRef({ x: 0, y: 0 });

  const handleMouseDown = (e) => {
    if (e.target.closest('.node-content')) {
      setIsDragging(true);
      dragStart.current = {
        x: e.clientX - position.x,
        y: e.clientY - position.y
      };
      onSelect(node.id);
      e.stopPropagation();
    }
  };

  const handleMouseMove = (e) => {
    if (isDragging) {
      const newPos = {
        x: e.clientX - dragStart.current.x,
        y: e.clientY - dragStart.current.y
      };
      setPosition(newPos);
      node.position = newPos;
    }
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  useEffect(() => {
    if (isDragging) {
      window.addEventListener('mousemove', handleMouseMove);
      window.addEventListener('mouseup', handleMouseUp);
      return () => {
        window.removeEventListener('mousemove', handleMouseMove);
        window.removeEventListener('mouseup', handleMouseUp);
      };
    }
  }, [isDragging]);

  return (
    <div
      className={`absolute node-content cursor-move select-none ${isSelected ? 'ring-2 ring-blue-500 ring-offset-2' : ''}`}
      style={{
        left: `${position.x}px`,
        top: `${position.y}px`,
        minWidth: '220px',
        zIndex: isSelected ? 10 : 1
      }}
      onMouseDown={handleMouseDown}
    >
      <div className={`bg-white border-2 rounded-lg shadow-lg ${isExecuting ? 'border-blue-500 shadow-blue-300 animate-pulse' : 'border-gray-300'}`}>
        <div className={`${node.color || 'bg-gray-500'} text-white px-3 py-2 rounded-t-lg flex items-center justify-between`}>
          <div className="flex items-center gap-2">
            {Icon && <Icon size={16} />}
            <span className="font-semibold text-sm">{node.label}</span>
          </div>
          <button
            onClick={(e) => {
              e.stopPropagation();
              onDelete(node.id);
            }}
            className="text-white hover:bg-white/20 rounded p-1 transition-colors"
          >
            <X size={14} />
          </button>
        </div>

        <div className="p-3 space-y-2">
          {node.type === 'llm' && (
            <div className="space-y-1">
              <div className="text-xs">
                <span className="font-semibold text-gray-700">Provider:</span> 
                <span className="ml-1 text-gray-600">{node.provider || 'Auto'}</span>
              </div>
              <div className="text-xs">
                <span className="font-semibold text-gray-700">Model:</span> 
                <span className="ml-1 text-gray-600">{node.model || 'Auto-select'}</span>
              </div>
              {node.modelInfo && (
                <div className="flex gap-2 text-xs mt-2">
                  <span className="flex items-center gap-1 text-green-600 bg-green-50 px-2 py-1 rounded">
                    <DollarSign size={12} /> ${node.modelInfo.cost}
                  </span>
                  <span className="flex items-center gap-1 text-blue-600 bg-blue-50 px-2 py-1 rounded">
                    <Zap size={12} /> {node.modelInfo.speed}/5
                  </span>
                  {node.modelInfo.local && (
                    <span className="flex items-center gap-1 text-purple-600 bg-purple-50 px-2 py-1 rounded">
                      <Lock size={12} /> Local
                    </span>
                  )}
                </div>
              )}
            </div>
          )}

          {node.type === 'camera' && (
            <div className="text-xs space-y-1">
              <div><span className="font-semibold">Source:</span> {node.source || 'Webcam'}</div>
              <div><span className="font-semibold">FPS:</span> {node.fps || 2}</div>
            </div>
          )}

          {node.type === 'schedule' && (
            <div className="text-xs">
              <span className="font-semibold">Interval:</span> {node.interval || '5min'}
            </div>
          )}

          {node.type === 'agent_router' && (
            <div className="text-xs">
              <div className="font-semibold text-purple-700">🤖 AI Decision Point</div>
              <div className="text-gray-600 mt-1">Routes based on analysis</div>
            </div>
          )}

          {node.output && (
            <div className="mt-2 p-2 bg-gray-50 rounded text-xs border border-gray-200">
              <div className="font-semibold text-gray-700 flex items-center gap-1">
                <CheckCircle size={12} className="text-green-600" />
                Output:
              </div>
              <div className="text-gray-600 mt-1 line-clamp-3">{node.output}</div>
            </div>
          )}

          {node.chainOfThought && node.chainOfThought.length > 0 && (
            <div className="mt-2 p-2 bg-blue-50 rounded text-xs max-h-32 overflow-y-auto border border-blue-200">
              <div className="font-semibold text-blue-700 mb-1">💭 Reasoning:</div>
              {node.chainOfThought.map((thought, idx) => (
                <div key={idx} className="text-blue-600 mt-1 flex items-start gap-1">
                  <span className="text-blue-400 mt-0.5">•</span>
                  <span>{thought}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Connection points */}
        <div className="absolute -left-2 top-1/2 -translate-y-1/2 w-4 h-4 bg-blue-500 rounded-full border-2 border-white cursor-pointer hover:scale-125 transition-transform shadow" />
        <div 
          className="absolute -right-2 top-1/2 -translate-y-1/2 w-4 h-4 bg-green-500 rounded-full border-2 border-white cursor-pointer hover:scale-125 transition-transform shadow"
          onClick={(e) => {
            e.stopPropagation();
            onConnect(node.id);
          }}
        />
      </div>
    </div>
  );
};

// Configuration Panel
const ConfigPanel = ({ selectedNode, updateNode, aiModels }) => {
  if (!selectedNode) {
    return (
      <div className="p-6 text-center">
        <div className="text-gray-400 mb-2">
          <Settings size={48} className="mx-auto opacity-30" />
        </div>
        <p className="text-gray-500 text-sm">Select a node to configure its settings</p>
      </div>
    );
  }

  const updateField = (field, value) => {
    updateNode(selectedNode.id, field, value);
  };

  return (
    <div className="p-4 space-y-4 overflow-y-auto h-full">
      <div className="border-b pb-3">
        <h3 className="font-semibold text-lg flex items-center gap-2">
          {selectedNode.icon && <selectedNode.icon size={20} />}
          {selectedNode.label}
        </h3>
        <p className="text-xs text-gray-500 mt-1">Node ID: {selectedNode.id}</p>
      </div>

      {selectedNode.type === 'llm' && (
        <div className="space-y-3">
          <div>
            <label className="block text-sm font-medium mb-1.5 text-gray-700">AI Provider</label>
            <select
              className="w-full border border-gray-300 rounded-lg p-2 text-sm focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              value={selectedNode.provider || 'auto'}
              onChange={(e) => {
                updateField('provider', e.target.value);
                updateField('model', null);
                updateField('modelInfo', null);
              }}
            >
              <option value="auto">🤖 Auto-select (Smart)</option>
              {Object.entries(aiModels).map(([key, provider]) => (
                <option key={key} value={key}>{provider.name}</option>
              ))}
            </select>
          </div>

          {selectedNode.provider && selectedNode.provider !== 'auto' && (
            <div>
              <label className="block text-sm font-medium mb-1.5 text-gray-700">Model</label>
              <select
                className="w-full border border-gray-300 rounded-lg p-2 text-sm focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                value={selectedNode.model || ''}
                onChange={(e) => {
                  const model = aiModels[selectedNode.provider].models.find(m => m.id === e.target.value);
                  updateField('model', e.target.value);
                  updateField('modelInfo', model);
                }}
              >
                <option value="">Select model...</option>
                {aiModels[selectedNode.provider].models.map(model => (
                  <option key={model.id} value={model.id}>
                    {model.name} - ${model.cost}/call {model.local ? '(Local)' : ''}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div>
            <label className="block text-sm font-medium mb-1.5 text-gray-700">
              Temperature: {selectedNode.temperature || 0.7}
            </label>
            <input
              type="range"
              min="0"
              max="1"
              step="0.1"
              value={selectedNode.temperature || 0.7}
              onChange={(e) => updateField('temperature', parseFloat(e.target.value))}
              className="w-full accent-purple-500"
            />
            <div className="flex justify-between text-xs text-gray-500 mt-1">
              <span>Precise</span>
              <span>Creative</span>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium mb-1.5 text-gray-700">Max Cost per Call ($)</label>
            <input
              type="number"
              step="0.001"
              value={selectedNode.maxCost || 0.05}
              onChange={(e) => updateField('maxCost', parseFloat(e.target.value))}
              className="w-full border border-gray-300 rounded-lg p-2 text-sm focus:ring-2 focus:ring-purple-500 focus:border-transparent"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1.5 text-gray-700">Privacy Level</label>
            <select
              className="w-full border border-gray-300 rounded-lg p-2 text-sm focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              value={selectedNode.privacyLevel || 'low'}
              onChange={(e) => updateField('privacyLevel', e.target.value)}
            >
              <option value="low">☁️ Low (Any cloud)</option>
              <option value="medium">🏢 Medium (Enterprise cloud)</option>
              <option value="high">🔒 High (Local only)</option>
            </select>
          </div>

          <div className="flex items-center gap-2 p-3 bg-gray-50 rounded-lg">
            <input
              type="checkbox"
              checked={selectedNode.streaming || false}
              onChange={(e) => updateField('streaming', e.target.checked)}
              className="rounded accent-purple-500"
              id="streaming"
            />
            <label htmlFor="streaming" className="text-sm text-gray-700 cursor-pointer">Enable Streaming</label>
          </div>

          <div>
            <label className="block text-sm font-medium mb-1.5 text-gray-700">User Prompt</label>
            <textarea
              value={selectedNode.userPrompt || ''}
              onChange={(e) => updateField('userPrompt', e.target.value)}
              placeholder="Enter your prompt here..."
              className="w-full border border-gray-300 rounded-lg p-2 text-sm focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              rows="4"
            />
          </div>
        </div>
      )}

      {selectedNode.type === 'camera' && (
        <div className="space-y-3">
          <div>
            <label className="block text-sm font-medium mb-1.5 text-gray-700">Camera Source</label>
            <select
              className="w-full border border-gray-300 rounded-lg p-2 text-sm focus:ring-2 focus:ring-green-500 focus:border-transparent"
              value={selectedNode.source || 'webcam'}
              onChange={(e) => updateField('source', e.target.value)}
            >
              <option value="webcam">📹 Webcam</option>
              <option value="rtsp">📡 RTSP Stream</option>
              <option value="url">🌐 HTTP URL</option>
            </select>
          </div>

          {(selectedNode.source === 'rtsp' || selectedNode.source === 'url') && (
            <div>
              <label className="block text-sm font-medium mb-1.5 text-gray-700">Stream URL</label>
              <input
                type="text"
                value={selectedNode.streamUrl || ''}
                onChange={(e) => updateField('streamUrl', e.target.value)}
                placeholder="rtsp://... or http://..."
                className="w-full border border-gray-300 rounded-lg p-2 text-sm focus:ring-2 focus:ring-green-500 focus:border-transparent"
              />
            </div>
          )}

          <div>
            <label className="block text-sm font-medium mb-1.5 text-gray-700">Capture FPS</label>
            <input
              type="number"
              min="1"
              max="30"
              value={selectedNode.fps || 2}
              onChange={(e) => updateField('fps', parseInt(e.target.value))}
              className="w-full border border-gray-300 rounded-lg p-2 text-sm focus:ring-2 focus:ring-green-500 focus:border-transparent"
            />
          </div>

          <div className="flex items-center gap-2 p-3 bg-gray-50 rounded-lg">
            <input
              type="checkbox"
              checked={selectedNode.detectMotion || false}
              onChange={(e) => updateField('detectMotion', e.target.checked)}
              className="rounded accent-green-500"
              id="motion"
            />
            <label htmlFor="motion" className="text-sm text-gray-700 cursor-pointer">Motion Detection</label>
          </div>
        </div>
      )}

      {selectedNode.type === 'schedule' && (
        <div className="space-y-3">
          <div>
            <label className="block text-sm font-medium mb-1.5 text-gray-700">Run Interval</label>
            <select
              className="w-full border border-gray-300 rounded-lg p-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              value={selectedNode.interval || '5min'}
              onChange={(e) => updateField('interval', e.target.value)}
            >
              <option value="1min">Every 1 minute</option>
              <option value="5min">Every 5 minutes</option>
              <option value="15min">Every 15 minutes</option>
              <option value="1hour">Every hour</option>
              <option value="1day">Daily</option>
            </select>
          </div>
        </div>
      )}

      {selectedNode.type === 'email' && (
        <div className="space-y-3">
          <div>
            <label className="block text-sm font-medium mb-1.5 text-gray-700">To Email</label>
            <input
              type="email"
              value={selectedNode.to || ''}
              onChange={(e) => updateField('to', e.target.value)}
              placeholder="recipient@example.com"
              className="w-full border border-gray-300 rounded-lg p-2 text-sm focus:ring-2 focus:ring-orange-500 focus:border-transparent"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1.5 text-gray-700">Subject</label>
            <input
              type="text"
              value={selectedNode.subject || ''}
              onChange={(e) => updateField('subject', e.target.value)}
              placeholder="Email subject"
              className="w-full border border-gray-300 rounded-lg p-2 text-sm focus:ring-2 focus:ring-orange-500 focus:border-transparent"
            />
          </div>
        </div>
      )}

      {selectedNode.type === 'document' && (
        <div className="space-y-3">
          <div>
            <label className="block text-sm font-medium mb-1.5 text-gray-700">Document Source</label>
            <select
              className="w-full border border-gray-300 rounded-lg p-2 text-sm focus:ring-2 focus:ring-green-500 focus:border-transparent"
              value={selectedNode.docSource || 'upload'}
              onChange={(e) => updateField('docSource', e.target.value)}
            >
              <option value="upload">📄 Upload File</option>
              <option value="url">🔗 From URL</option>
            </select>
          </div>
          {selectedNode.docSource === 'url' && (
            <div>
              <label className="block text-sm font-medium mb-1.5 text-gray-700">Document URL</label>
              <input
                type="url"
                value={selectedNode.docUrl || ''}
                onChange={(e) => updateField('docUrl', e.target.value)}
                placeholder="https://example.com/document.pdf"
                className="w-full border border-gray-300 rounded-lg p-2 text-sm focus:ring-2 focus:ring-green-500 focus:border-transparent"
              />
            </div>
          )}
        </div>
      )}
    </div>
  );
};

// Main App
const AIWorkflowBuilder = () => {
  const [nodes, setNodes] = useState([]);
  const [selectedNodeId, setSelectedNodeId] = useState(null);
  const [isExecuting, setIsExecuting] = useState(false);
  const [executionLog, setExecutionLog] = useState([]);
  const [executingNodeId, setExecutingNodeId] = useState(null);
  const [connectingFrom, setConnectingFrom] = useState(null);
  const [connections, setConnections] = useState([]);
  const [workflowName, setWorkflowName] = useState('Untitled Workflow');
  const [showSaveDialog, setShowSaveDialog] = useState(false);

  const selectedNode = nodes.find(n => n.id === selectedNodeId);

  const addNode = (type, category) => {
    const nodeConfig = nodeTypes[category].nodes.find(n => n.type === type);
    const newNode = {
      id: `${type}_${Date.now()}`,
      type: type,
      label: nodeConfig.label,
      icon: nodeConfig.icon,
      color: nodeTypes[category].color,
      position: { x: 150 + Math.random() * 200, y: 150 + Math.random() * 200 },
      provider: 'auto',
      model: 'auto',
      temperature: 0.7,
      maxCost: 0.05,
      privacyLevel: 'low',
      userPrompt: '',
    };
    setNodes([...nodes, newNode]);
    setSelectedNodeId(newNode.id);
  };

  const deleteNode = (id) => {
    setNodes(nodes.filter(n => n.id !== id));
    setConnections(connections.filter(c => c.from !== id && c.to !== id));
    if (selectedNodeId === id) setSelectedNodeId(null);
  };

  const updateNode = (id, field, value) => {
    setNodes(nodes.map(n => n.id === id ? { ...n, [field]: value } : n));
  };

  const handleConnect = (nodeId) => {
    if (connectingFrom === null) {
      setConnectingFrom(nodeId);
    } else if (connectingFrom !== nodeId) {
      setConnections([...connections, { from: connectingFrom, to: nodeId }]);
      setConnectingFrom(null);
    }
  };

  const executeWorkflow = async () => {
    if (nodes.length === 0) {
      alert('Add some nodes first!');
      return;
    }

    setIsExecuting(true);
    setExecutionLog(['🚀 Starting workflow execution...']);

    const sortedNodes = [...nodes].sort((a, b) => a.position.x - b.position.x);

    for (const node of sortedNodes) {
      setExecutingNodeId(node.id);
      setExecutionLog(log => [...log, `⚡ Executing: ${node.label}`]);

      await new Promise(resolve => setTimeout(resolve, 1500));

      if (node.type === 'llm') {
        const thoughts = [
          'Analyzing input data...',
          `Using ${node.model || 'auto-selected'} model`,
          `Provider: ${node.provider || 'auto'}`,
          'Generating response...',
        ];
        updateNode(node.id, 'chainOfThought', thoughts);
        updateNode(node.id, 'output', 'Analysis complete. Response generated successfully.');
        setExecutionLog(log => [...log, `✅ ${node.label}: Response generated`]);
      }

      if (node.type === 'camera') {
        updateNode(node.id, 'output', `Frame captured from ${node.source || 'webcam'} at ${node.fps || 2} FPS`);
        setExecutionLog(log => [...log, `✅ ${node.label}: Frame captured`]);
      }

      if (node.type === 'agent_router') {
        const decision = Math.random() > 0.5 ? 'Route A: High Priority' : 'Route B: Normal Processing';
        updateNode(node.id, 'chainOfThought', [
          'Analyzing current workflow state...',
          'Evaluating conditions and priorities...',
          'Considering available routes...',
          `Decision: ${decision}`,
        ]);
        updateNode(node.id, 'output', decision);
        setExecutionLog(log => [...log, `✅ ${node.label}: ${decision}`]);
      }

      if (node.type === 'email') {
        setExecutionLog(log => [...log, `✅ ${node.label}: Email sent to ${node.to || 'recipient'}`]);
        updateNode(node.id, 'output', `Email sent successfully to ${node.to || 'recipient'}`);
      }

      if (node.type === 'document') {
        setExecutionLog(log => [...log, `✅ ${node.label}: Document loaded`]);
        updateNode(node.id, 'output', 'Document processed and ready for analysis');
      }

      if (node.type === 'schedule') {
        setExecutionLog(log => [...log, `✅ ${node.label}: Scheduled for ${node.interval}`]);
        updateNode(node.id, 'output', `Task scheduled: ${node.interval}`);
      }

      await new Promise(resolve => setTimeout(resolve, 500));
    }

    setExecutingNodeId(null);
    setExecutionLog(log => [...log, '🎉 Workflow completed successfully!']);
    setIsExecuting(false);
  };

  const saveWorkflow = () => {
    const workflow = {
      name: workflowName,
      nodes: nodes,
      connections: connections,
      createdAt: new Date().toISOString()
    };
    const json = JSON.stringify(workflow, null, 2);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${workflowName.replace(/\s+/g, '_')}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setShowSaveDialog(false);
    setExecutionLog(log => [...log, `💾 Workflow saved: ${workflowName}`]);
  };

  const loadWorkflow = (event) => {
    const file = event.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const workflow = JSON.parse(e.target.result);
        setWorkflowName(workflow.name || 'Loaded Workflow');
        setNodes(workflow.nodes || []);
        setConnections(workflow.connections || []);
        setExecutionLog(['📂 Workflow loaded successfully']);
      } catch (error) {
        alert('Failed to load workflow: Invalid file format');
      }
    };
    reader.readAsText(file);
  };

  const clearCanvas = () => {
    if (nodes.length > 0 && !confirm('Clear all nodes? This cannot be undone.')) return;
    setNodes([]);
    setConnections([]);
    setSelectedNodeId(null);
    setExecutionLog(['🗑️ Canvas cleared']);
  };

  return (
    <div className="h-screen flex flex-col bg-gradient-to-br from-gray-50 to-gray-100">
      {/* Header */}
      <div className="bg-white border-b shadow-sm">
        <div className="px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-gradient-to-r from-purple-600 to-blue-600 p-2 rounded-lg">
              <Zap className="text-white" size={24} />
            </div>
            <div>
              <h1 className="text-xl font-bold text-gray-800">AI Workflow Builder</h1>
              <p className="text-xs text-gray-500">Multi-Model Orchestration Platform</p>
            </div>
          </div>
          
          <div className="flex items-center gap-2">
            <input
              type="text"
              value={workflowName}
              onChange={(e) => setWorkflowName(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-lg text-sm font-medium focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              placeholder="Workflow name"
            />
            
            <button
              onClick={saveWorkflow}
              className="flex items-center gap-2 px-4 py-2 bg-gray-100 hover:bg-gray-200 rounded-lg text-sm font-medium transition-colors"
              title="Save Workflow"
            >
              <Download size={16} />
              Save
            </button>

            <label className="flex items-center gap-2 px-4 py-2 bg-gray-100 hover:bg-gray-200 rounded-lg text-sm font-medium cursor-pointer transition-colors">
              <Upload size={16} />
              Load
              <input
                type="file"
                accept=".json"
                onChange={loadWorkflow}
                className="hidden"
              />
            </label>

            <button
              onClick={clearCanvas}
              className="flex items-center gap-2 px-4 py-2 bg-gray-100 hover:bg-gray-200 rounded-lg text-sm font-medium transition-colors"
              title="Clear Canvas"
            >
              <Trash2 size={16} />
            </button>

            <div className="w-px h-8 bg-gray-300"></div>

            <button
              onClick={executeWorkflow}
              disabled={isExecuting || nodes.length === 0}
              className={`flex items-center gap-2 px-6 py-2 rounded-lg font-medium shadow-sm transition-all ${
                isExecuting || nodes.length === 0
                  ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                  : 'bg-gradient-to-r from-green-500 to-green-600 text-white hover:from-green-600 hover:to-green-700 shadow-green-200'
              }`}
            >
              {isExecuting ? (
                <>
                  <Pause size={18} className="animate-pulse" />
                  Running...
                </>
              ) : (
                <>
                  <Play size={18} />
                  Execute Workflow
                </>
              )}
            </button>
          </div>
        </div>

        {/* Stats Bar */}
        <div className="px-4 py-2 bg-gray-50 border-t border-gray-200 flex items-center gap-6 text-xs">
          <div className="flex items-center gap-1.5">
            <div className="w-2 h-2 rounded-full bg-purple-500"></div>
            <span className="text-gray-600">Nodes: <span className="font-semibold text-gray-800">{nodes.length}</span></span>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="w-2 h-2 rounded-full bg-blue-500"></div>
            <span className="text-gray-600">Connections: <span className="font-semibold text-gray-800">{connections.length}</span></span>
          </div>
          {selectedNode && (
            <div className="flex items-center gap-1.5">
              <div className="w-2 h-2 rounded-full bg-green-500"></div>
              <span className="text-gray-600">Selected: <span className="font-semibold text-gray-800">{selectedNode.label}</span></span>
            </div>
          )}
        </div>
      </div>

      <div className="flex flex-1 overflow-hidden">
        {/* Left Sidebar - Node Palette */}
        <div className="w-64 bg-white border-r shadow-sm overflow-y-auto">
          <div className="p-4">
            <div className="mb-4">
              <h2 className="font-semibold text-gray-700 mb-1">Node Palette</h2>
              <p className="text-xs text-gray-500">Drag nodes to canvas</p>
            </div>

            {Object.entries(nodeTypes).map(([category, config]) => (
              <div key={category} className="mb-4">
                <div className="flex items-center gap-2 mb-2 px-2">
                  <config.icon size={16} className="text-gray-600" />
                  <h3 className="font-medium text-sm text-gray-700">{config.label}</h3>
                </div>
                
                <div className="space-y-1">
                  {config.nodes.map((node) => (
                    <button
                      key={node.type}
                      onClick={() => addNode(node.type, category)}
                      className="w-full flex items-center gap-2 px-3 py-2.5 text-sm rounded-lg hover:bg-gray-50 transition-colors text-left group border border-transparent hover:border-gray-200"
                    >
                      <div className={`p-1.5 rounded ${config.color} bg-opacity-10 group-hover:bg-opacity-20 transition-colors`}>
                        <node.icon size={16} className={`${config.color.replace('bg-', 'text-')}`} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="font-medium text-gray-700 truncate">{node.label}</div>
                        <div className="text-xs text-gray-500 truncate">{node.description}</div>
                      </div>
                      <Plus size={14} className="text-gray-400 group-hover:text-gray-600" />
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Canvas */}
        <div className="flex-1 relative overflow-hidden">
          <svg className="absolute inset-0 w-full h-full pointer-events-none" style={{ zIndex: 0 }}>
            <defs>
              <pattern id="grid" width="30" height="30" patternUnits="userSpaceOnUse">
                <circle cx="1" cy="1" r="1" fill="#e5e7eb" />
              </pattern>
              <marker id="arrowhead" markerWidth="10" markerHeight="10" refX="9" refY="3" orient="auto">
                <polygon points="0 0, 10 3, 0 6" fill="#3b82f6" />
              </marker>
            </defs>
            <rect width="100%" height="100%" fill="url(#grid)" />

            {connections.map((conn, idx) => {
              const fromNode = nodes.find(n => n.id === conn.from);
              const toNode = nodes.find(n => n.id === conn.to);
              if (!fromNode || !toNode) return null;

              const isActive = executingNodeId === conn.from || executingNodeId === conn.to;

              return (
                <g key={idx}>
                  <line
                    x1={fromNode.position.x + 220}
                    y1={fromNode.position.y + 40}
                    x2={toNode.position.x}
                    y2={toNode.position.y + 40}
                    stroke={isActive ? "#10b981" : "#3b82f6"}
                    strokeWidth={isActive ? "3" : "2"}
                    markerEnd="url(#arrowhead)"
                    className={isActive ? "animate-pulse" : ""}
                  />
                </g>
              );
            })}
          </svg>

          <div 
            className="absolute inset-0"
            onClick={() => setSelectedNodeId(null)}
            style={{ zIndex: 1 }}
          >
            {nodes.map(node => (
              <CanvasNode
                key={node.id}
                node={node}
                onSelect={setSelectedNodeId}
                onDelete={deleteNode}
                isSelected={selectedNodeId === node.id}
                onConnect={handleConnect}
                isExecuting={executingNodeId === node.id}
              />
            ))}
          </div>

          {connectingFrom && (
            <div className="absolute top-4 left-1/2 -translate-x-1/2 z-50 bg-blue-500 text-white px-4 py-2 rounded-lg shadow-lg text-sm font-medium animate-bounce">
              Click another node to connect →
            </div>
          )}

          {nodes.length === 0 && (
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
              <div className="text-center">
                <div className="mb-4 opacity-20">
                  <Zap size={64} className="mx-auto text-gray-400" />
                </div>
                <h3 className="text-xl font-semibold text-gray-400 mb-2">Canvas is Empty</h3>
                <p className="text-sm text-gray-400">Click on nodes in the left panel to start building</p>
              </div>
            </div>
          )}

          {/* Execution Log */}
          {executionLog.length > 0 && (
            <div className="absolute bottom-4 left-4 bg-white rounded-xl shadow-2xl p-4 max-w-md max-h-72 overflow-y-auto border border-gray-200 z-40">
              <div className="flex items-center justify-between mb-3 pb-2 border-b">
                <h3 className="font-semibold text-gray-800 flex items-center gap-2">
                  <Zap size={16} className="text-purple-500" />
                  Execution Log
                </h3>
                <button
                  onClick={() => setExecutionLog([])}
                  className="text-gray-400 hover:text-gray-600 transition-colors"
                >
                  <X size={16} />
                </button>
              </div>
              <div className="space-y-1.5">
                {executionLog.map((log, idx) => (
                  <div key={idx} className="text-sm text-gray-700 font-mono flex items-start gap-2 p-2 rounded bg-gray-50 hover:bg-gray-100 transition-colors">
                    <span className="text-gray-400 text-xs mt-0.5">{idx + 1}</span>
                    <span className="flex-1">{log}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right Sidebar - Configuration */}
        <div className="w-80 bg-white border-l shadow-sm flex flex-col">
          <div className="p-4 border-b bg-gray-50">
            <h2 className="font-semibold text-gray-700 flex items-center gap-2">
              <Settings size={18} />
              Configuration
            </h2>
          </div>
          
          <div className="flex-1 overflow-y-auto">
            <ConfigPanel 
              selectedNode={selectedNode}
              updateNode={updateNode}
              aiModels={aiModels}
            />
          </div>

          {/* Model Info Panel */}
          <div className="p-4 border-t bg-gradient-to-br from-purple-50 to-blue-50">
            <h3 className="font-semibold mb-3 text-sm text-gray-700 flex items-center gap-2">
              <Database size={16} />
              Available AI Models
            </h3>
            <div className="space-y-2">
              {Object.entries(aiModels).map(([provider, config]) => (
                <div key={provider} className="text-xs p-2 bg-white rounded-lg border border-gray-200 hover:border-purple-300 transition-colors">
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-medium text-gray-700">{config.name}</span>
                    <span className="text-gray-500">{config.models.length} models</span>
                  </div>
                  <div className="flex flex-wrap gap-1">
                    {config.models.slice(0, 2).map(model => (
                      <span key={model.id} className="px-2 py-0.5 bg-purple-100 text-purple-700 rounded text-xs">
                        {model.name}
                      </span>
                    ))}
                    {config.models.length > 2 && (
                      <span className="px-2 py-0.5 bg-gray-100 text-gray-600 rounded text-xs">
                        +{config.models.length - 2} more
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-3 p-3 bg-white rounded-lg border border-purple-200">
              <div className="flex items-start gap-2 text-xs text-gray-600">
                <AlertCircle size={14} className="text-purple-500 mt-0.5 flex-shrink-0" />
                <p>
                  <span className="font-semibold text-purple-700">Auto-select</span> intelligently chooses the best model based on cost, speed, and privacy requirements.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AIWorkflowBuilder;