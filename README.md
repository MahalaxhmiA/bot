# LearnSphere AI Chatbot - Premium Edition

A fully-featured, modern AI chatbot with a beautiful glassmorphism UI and comprehensive functionality.

## ✨ Features

### 🎨 UI/UX
- **Glassmorphism Design** - Modern, premium aesthetic with blur effects
- **Dark/Light Theme Toggle** - Switch between themes seamlessly
- **Responsive Layout** - Works on desktop and mobile
- **Smooth Animations** - Fade-in effects and micro-interactions
- **Message Avatars** - Visual distinction between user and bot
- **Timestamps** - Track when messages were sent
- **Suggestion Chips** - Quick-start prompts for users

### 🤖 AI Features
- **Conversation Memory** - Context-aware responses across messages
- **Custom System Prompts** - Define bot personality and behavior
- **Multiple Model Support** - Switch between different Ollama models
- **Markdown Rendering** - Rich text formatting in responses
- **Code Syntax Highlighting** - Beautiful code blocks

### 🛠️ Functionality
- **Chat History Persistence** - Saves conversations in localStorage
- **Export Chat** - Download conversations as text files
- **Clear Chat** - Reset conversation with confirmation
- **Voice Input** - Speak your messages (browser support required)
- **Sound Effects** - Optional audio feedback
- **Settings Panel** - Customize all preferences

## 🚀 How to Run

### Prerequisites
- Node.js installed
- Ollama installed and running (`ollama serve`)
- At least one Ollama model pulled (e.g., `ollama pull llama3`)

### Backend Setup
1. Open a terminal in the `backend` folder
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the development server:
   ```bash
   npm run dev
   ```
   The server will run on `http://localhost:5000`

### Frontend Setup
1. Simply open `frontend/index.html` in your web browser
2. Or use a local server like Live Server in VS Code

## ⚙️ Configuration

Edit `backend/.env` to customize:
```env
OLLAMA_URL=http://localhost:11434/api/chat
OLLAMA_MODEL=llama3
PORT=5000
```

## 📦 Project Structure

```
LearnSphere_Chatbot/
├── backend/
│   ├── src/
│   │   ├── controllers/
│   │   │   └── chatController.js    # AI logic & conversation management
│   │   ├── routes/
│   │   │   └── chatRoutes.js        # API endpoints
│   │   └── server.js                # Express server setup
│   ├── .env                         # Environment variables
│   └── package.json                 # Dependencies
│
└── frontend/
    ├── index.html                   # Main HTML structure
    ├── style.css                    # Glassmorphism styling
    └── script.js                    # All frontend logic
```

## 🎯 Usage Tips

1. **Voice Input**: Click the microphone icon to speak your message
2. **Export Chat**: Download your conversation history anytime
3. **Theme Toggle**: Switch between dark and light modes
4. **Settings**: Customize AI model, system prompt, and preferences
5. **Suggestions**: Click quick-start chips to begin conversations

## 🔧 Troubleshooting

**Bot not responding?**
- Ensure Ollama is running: `ollama serve`
- Check if the model is installed: `ollama list`
- Verify backend is running on port 5000

**Voice input not working?**
- Use Chrome, Edge, or Safari (Firefox has limited support)
- Grant microphone permissions when prompted

## 📝 License

Free to use and modify for personal and educational purposes.

---

Built with ❤️ using Express, Ollama, and modern web technologies.
