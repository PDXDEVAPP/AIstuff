# AI Workflow Builder - Environment Variables
# Copy this file to .env and fill in your values

# ============================================================================
# DATABASE
# ============================================================================
DATABASE_URL=postgresql://workflow:workflow123@localhost:5432/workflow_db
REDIS_URL=redis://localhost:6379/0

# ============================================================================
# AI MODEL API KEYS
# ============================================================================

# OpenAI
OPENAI_API_KEY=sk-proj-your-key-here
OPENAI_ORG_ID=org-your-org-id-here

# Anthropic Claude
ANTHROPIC_API_KEY=sk-ant-your-key-here

# Azure OpenAI (Optional)
AZURE_OPENAI_KEY=your-azure-key-here
AZURE_OPENAI_ENDPOINT=https://your-resource.openai.azure.com/
AZURE_OPENAI_API_VERSION=2023-12-01-preview

# Groq (Optional - for fast inference)
GROQ_API_KEY=gsk_your-key-here

# Google (Optional)
GOOGLE_API_KEY=your-google-key-here

# ============================================================================
# OLLAMA (Local Models)
# ============================================================================
OLLAMA_BASE_URL=http://localhost:11434

# ============================================================================
# SECURITY
# ============================================================================
SECRET_KEY=your-secret-key-min-32-characters-long
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=30

# ============================================================================
# STORAGE
# ============================================================================
# AWS S3 (Optional)
AWS_ACCESS_KEY_ID=your-access-key
AWS_SECRET_ACCESS_KEY=your-secret-key
S3_BUCKET=workflow-storage
S3_REGION=us-east-1

# ============================================================================
# MONITORING
# ============================================================================
# Sentry (Optional)
SENTRY_DSN=https://your-sentry-dsn-here

# Log Level
LOG_LEVEL=INFO

# ============================================================================
# APPLICATION
# ============================================================================
ENVIRONMENT=development
APP_NAME=AI Workflow Builder
CORS_ORIGINS=http://localhost:5173,http://localhost:3000

# ============================================================================
# FEATURES
# ============================================================================
ENABLE_CAMERA=true
ENABLE_DOCUMENT_MONITOR=true
MAX_WORKFLOW_NODES=50
MAX_EXECUTION_TIME_SECONDS=300