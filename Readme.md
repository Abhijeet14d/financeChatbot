# Finance AI Advisor - Professional Chatbot with RAG & Memory

A sophisticated conversational AI system designed specifically for financial advisory services. Features multi-session memory management, RAG (Retrieval-Augmented Generation) capabilities, and a professional dark theme interface suitable for financial consultations.

## Key Features

### Advanced AI Capabilities
- **Multi-session Conversation Memory**: Maintains context across different chat sessions
- **RAG Implementation**: Retrieves relevant information from comprehensive finance knowledge base
- **Vector Similarity Search**: MongoDB-based efficient similarity matching for conversation recall
- **Context-aware Responses**: Leverages conversation history and domain knowledge
- **Intelligent Memory Recall**: Finds similar past conversations to provide consistent advice

### Finance-Focused Design
- **Professional Dark Theme**: Clean, sophisticated interface appropriate for financial services
- **Finance Domain Expertise**: Specialized in investing, budgeting, credit, retirement planning
- **Conversation Persistence**: All financial discussions saved and accessible across sessions
- **Performance Metrics**: Built-in evaluation system for response quality and relevance

### Security & Authentication
- **JWT-based Authentication**: Secure user sessions and data protection
- **Privacy-first Design**: User conversations are encrypted and securely stored
- **Session Management**: Secure login/logout with persistent authentication

## System Architecture

```
Frontend (React + Tailwind)
         ↓
Backend API (Node.js + Express)
         ↓
AI Service (Gemini 2.0 Flash) + MongoDB (Data + Vectors)
         ↓
RAG Pipeline: Query → Embedding → Similarity Search → Context Retrieval → Response
```

### Memory & RAG Flow
```
User Message → Generate Embedding → Search Similar Conversations → 
Retrieve Relevant Knowledge → Generate Contextual Response → Store for Future Recall
```

## Quick Start Guide

### Prerequisites
- Node.js (v18 or higher)
- MongoDB (local or cloud instance)
- Google Gemini API key

### Backend Setup
```bash
# Navigate to backend directory
cd backend

# Install dependencies
npm install

# Create environment file
cp .env.example .env
# Edit .env with your MongoDB URI and Gemini API key

# Start the server
npm start
# Server runs on http://localhost:5000
```

### **Frontend Setup**
```bash
# Navigate to frontend directory
cd frontend

# Install dependencies
npm install

# Start development server
npm run dev
# Frontend runs on http://localhost:5173
```

### Environment Configuration
Create `.env` file in backend directory:
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/chatbot
JWT_SECRET=your_jwt_secret_key
GEMINI_API_KEY=your_gemini_api_key
```

## Finance Knowledge Base

### Pre-loaded Financial Topics
- **Investment Strategies**: Stocks, bonds, ETFs, mutual funds, diversification
- **Personal Finance**: Budgeting, emergency funds, debt management
- **Credit Management**: Credit scores, credit cards, loan optimization
- **Retirement Planning**: 401(k), IRA, pension planning, withdrawal strategies
- **Insurance**: Life, health, disability, property insurance
- **Tax Planning**: Tax-advantaged accounts, deductions, strategies
- **Real Estate**: Home buying, investment properties, REITs
- **Alternative Investments**: Cryptocurrency, commodities, precious metals

### Conversation Categories
- Financial goal setting and planning
- Investment portfolio analysis
- Risk assessment and management
- Tax optimization strategies
- Retirement readiness evaluation
- Debt consolidation advice

## API Documentation

### Authentication Endpoints
- `POST /api/auth/register` - Create new user account
- `POST /api/auth/login` - User authentication
- `GET /api/auth/profile` - Get current user profile
- `GET /api/auth/test-gemini` - Test AI service connection

### Chat Management
- `POST /api/chat/start` - Initialize new conversation session
- `POST /api/chat/message` - Send message and receive AI response
- `GET /api/chat/conversations` - List all user conversations
- `GET /api/chat/history/:sessionId` - Retrieve specific conversation
- `DELETE /api/chat/conversations/:sessionId` - Delete conversation
- `GET /api/chat/evaluate` - Run system evaluation metrics

### Knowledge Management
- `POST /api/knowledge/add` - Add new financial knowledge
- `GET /api/knowledge/all` - Retrieve all knowledge entries
- `POST /api/knowledge/search` - Search knowledge base

## Frontend Features

### Professional Interface
- **Dark Theme**: Professional color scheme with finance-appropriate styling
- **Responsive Design**: Works seamlessly on desktop and mobile devices
- **Clean Typography**: Uses Inter font family for professional appearance
- **Intuitive Navigation**: Easy-to-use sidebar and navigation components

### User Experience
- **Conversation Sidebar**: Easy access to all past financial discussions
- **Memory Indicators**: Visual cues showing when AI recalls past conversations
- **Professional Branding**: Finance AI Advisor branding throughout
- **Performance Metrics**: User dashboard with conversation statistics

## Evaluation & Metrics

### Built-in Evaluation System
Access comprehensive evaluation at: `GET /api/chat/evaluate`

Metrics Include:
- Response relevance scoring
- Memory recall accuracy
- Knowledge base utilization
- Response time performance
- Conversation quality assessment

### Performance Monitoring
- Vector similarity search efficiency
- Memory retrieval accuracy
- AI response generation time
- User engagement analytics

## Technology Stack

### Backend Technologies
- **Runtime**: Node.js with Express.js framework
- **Database**: MongoDB with Mongoose ODM
- **AI Integration**: Google Gemini 2.0 Flash API
- **Vector Storage**: MongoDB with custom similarity search
- **Authentication**: JWT tokens with bcrypt password hashing

### Frontend Technologies
- **Framework**: React.js with functional components
- **Styling**: Tailwind CSS with custom finance theme
- **Routing**: React Router for navigation
- **State Management**: React Context API
- **HTTP Client**: Axios for API communication

### Development Tools
- **Build Tool**: Vite for fast development and building
- **Code Quality**: ESLint for code linting
- **Package Management**: npm for dependency management

## System Status

Production Ready Features:
- Multi-session conversation memory
- RAG with finance knowledge base  
- Professional dark theme interface
- Secure user authentication
- MongoDB-based vector similarity
- Comprehensive evaluation metrics
- Cross-session memory recall

Performance Optimized:
- Efficient vector similarity search
- Optimized conversation loading
- Fast AI response generation
- Responsive user interface

Security Implemented:
- JWT-based authentication
- Encrypted password storage
- Secure API endpoints
- Privacy-first data handling

---

**Built for professional financial advisory services with enterprise-grade security and performance.**