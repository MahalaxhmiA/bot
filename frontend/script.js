// Configuration
const API_URL = 'http://localhost:5000/api/chat';
let conversationId = 'default';
let currentSettings = {
    model: 'llama3',
    systemPrompt: 'You are LearnSphere AI, a helpful educational assistant focused on teaching and learning.',
    soundEffects: false,
    markdownRendering: true
};

// DOM Elements
const chatBox = document.getElementById('chat-box');
const userInput = document.getElementById('user-input');
const sendBtn = document.getElementById('send-btn');
const clearBtn = document.getElementById('clear-btn');
const exportBtn = document.getElementById('export-btn');
const themeToggle = document.getElementById('theme-toggle');
const settingsBtn = document.getElementById('settings-btn');
const settingsModal = document.getElementById('settings-modal');
const voiceBtn = document.getElementById('voice-btn');
const suggestions = document.getElementById('suggestions');

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    loadChatHistory();
    loadSettings();
    loadAvailableModels();
    setupEventListeners();
});

// Event Listeners
function setupEventListeners() {
    userInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            sendMessage();
        }
    });

    // Suggestion chips
    document.querySelectorAll('.suggestion-chip').forEach(chip => {
        chip.addEventListener('click', () => {
            userInput.value = chip.textContent;
            sendMessage();
        });
    });

    clearBtn.addEventListener('click', clearChat);
    exportBtn.addEventListener('click', exportChat);
    themeToggle.addEventListener('click', toggleTheme);
    settingsBtn.addEventListener('click', openSettings);
    voiceBtn.addEventListener('click', startVoiceInput);
}

// Message Functions
function appendMessage(sender, text, timestamp = new Date()) {
    const msgDiv = document.createElement('div');
    msgDiv.classList.add('message', sender);

    const avatar = document.createElement('div');
    avatar.classList.add('message-avatar');
    avatar.innerHTML = sender === 'user' ? '<i class="fas fa-user"></i>' : '<i class="fas fa-robot"></i>';

    const content = document.createElement('div');
    content.classList.add('message-content');

    const textDiv = document.createElement('div');
    textDiv.classList.add('message-text');

    // Render markdown if enabled
    if (currentSettings.markdownRendering && sender === 'bot') {
        textDiv.innerHTML = marked.parse(text);
    } else {
        textDiv.textContent = text;
    }

    const timeDiv = document.createElement('div');
    timeDiv.classList.add('message-time');
    timeDiv.textContent = formatTime(timestamp);

    content.appendChild(textDiv);
    content.appendChild(timeDiv);
    msgDiv.appendChild(avatar);
    msgDiv.appendChild(content);

    chatBox.appendChild(msgDiv);
    chatBox.scrollTop = chatBox.scrollHeight;

    // Hide suggestions after first message
    if (chatBox.children.length > 1) {
        suggestions.style.display = 'none';
    }

    // Save to localStorage
    saveChatHistory();

    // Play sound effect
    if (currentSettings.soundEffects && sender === 'bot') {
        playSound('message');
    }
}

async function sendMessage() {
    const message = userInput.value.trim();
    if (!message) return;

    appendMessage('user', message);
    userInput.value = '';

    // Show loading indicator
    const loadingDiv = document.createElement('div');
    loadingDiv.classList.add('message', 'bot', 'loading');
    loadingDiv.id = 'loading-indicator';

    const avatar = document.createElement('div');
    avatar.classList.add('message-avatar');
    avatar.innerHTML = '<i class="fas fa-robot"></i>';

    const content = document.createElement('div');
    content.classList.add('message-content');

    const textDiv = document.createElement('div');
    textDiv.classList.add('message-text');
    textDiv.textContent = '...';

    content.appendChild(textDiv);
    loadingDiv.appendChild(avatar);
    loadingDiv.appendChild(content);
    chatBox.appendChild(loadingDiv);
    chatBox.scrollTop = chatBox.scrollHeight;

    try {
        const response = await fetch(API_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                message,
                conversationId,
                systemPrompt: currentSettings.systemPrompt
            })
        });

        const currentLoadingDiv = document.getElementById('loading-indicator');
        if (currentLoadingDiv) {
            chatBox.removeChild(currentLoadingDiv);
        }

        const data = await response.json();

        if (data.success) {
            appendMessage('bot', data.reply);
        } else {
            appendMessage('bot', 'Error: ' + (data.reply || data.message));
        }
    } catch (error) {
        const currentLoadingDiv = document.getElementById('loading-indicator');
        if (currentLoadingDiv) {
            chatBox.removeChild(currentLoadingDiv);
        }
        console.error('Error:', error);
        appendMessage('bot', 'Error connecting to server. Is the backend running?');
    }
}

// Chat Management
async function clearChat() {
    if (!confirm('Are you sure you want to clear the chat history?')) return;

    try {
        await fetch('http://localhost:5000/api/chat/clear', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ conversationId })
        });

        chatBox.innerHTML = '';
        appendMessage('bot', 'Chat cleared! How can I help you today?');
        suggestions.style.display = 'flex';
        localStorage.removeItem('chatHistory');
    } catch (error) {
        console.error('Error clearing chat:', error);
    }
}

function exportChat() {
    const messages = Array.from(chatBox.querySelectorAll('.message')).map(msg => {
        const sender = msg.classList.contains('user') ? 'You' : 'LearnSphere AI';
        const text = msg.querySelector('.message-text').textContent;
        const time = msg.querySelector('.message-time').textContent;
        return `[${time}] ${sender}: ${text}`;
    }).join('\n\n');

    const blob = new Blob([messages], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `learnsphere-chat-${Date.now()}.txt`;
    a.click();
    URL.revokeObjectURL(url);

    if (currentSettings.soundEffects) {
        playSound('export');
    }
}

// Theme Management
function toggleTheme() {
    document.body.classList.toggle('light-theme');
    const isLight = document.body.classList.contains('light-theme');
    themeToggle.querySelector('i').className = isLight ? 'fas fa-sun' : 'fas fa-moon';
    localStorage.setItem('theme', isLight ? 'light' : 'dark');
}

// Settings Management
function openSettings() {
    settingsModal.classList.add('active');
    document.getElementById('model-select').value = currentSettings.model;
    document.getElementById('system-prompt').value = currentSettings.systemPrompt;
    document.getElementById('sound-effects').checked = currentSettings.soundEffects;
    document.getElementById('markdown-rendering').checked = currentSettings.markdownRendering;
}

function closeSettings() {
    settingsModal.classList.remove('active');
}

function saveSettings() {
    currentSettings.model = document.getElementById('model-select').value;
    currentSettings.systemPrompt = document.getElementById('system-prompt').value;
    currentSettings.soundEffects = document.getElementById('sound-effects').checked;
    currentSettings.markdownRendering = document.getElementById('markdown-rendering').checked;

    localStorage.setItem('settings', JSON.stringify(currentSettings));
    closeSettings();
}

function loadSettings() {
    const saved = localStorage.getItem('settings');
    if (saved) {
        currentSettings = JSON.parse(saved);
    }

    const theme = localStorage.getItem('theme');
    if (theme === 'light') {
        document.body.classList.add('light-theme');
        themeToggle.querySelector('i').className = 'fas fa-sun';
    }
}

async function loadAvailableModels() {
    try {
        const response = await fetch('http://localhost:5000/api/chat/models');
        const data = await response.json();

        if (data.success && data.models.length > 0) {
            const select = document.getElementById('model-select');
            select.innerHTML = '';
            data.models.forEach(model => {
                const option = document.createElement('option');
                option.value = model.name;
                option.textContent = model.name;
                select.appendChild(option);
            });
        }
    } catch (error) {
        console.error('Error loading models:', error);
    }
}

// Voice Input
function startVoiceInput() {
    if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
        alert('Voice input is not supported in your browser.');
        return;
    }

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    const recognition = new SpeechRecognition();

    recognition.lang = 'en-US';
    recognition.continuous = false;
    recognition.interimResults = false;

    recognition.onstart = () => {
        voiceBtn.querySelector('i').className = 'fas fa-microphone-slash';
        voiceBtn.style.color = '#ff4444';
    };

    recognition.onresult = (event) => {
        const transcript = event.results[0][0].transcript;
        userInput.value = transcript;
        sendMessage();
    };

    recognition.onend = () => {
        voiceBtn.querySelector('i').className = 'fas fa-microphone';
        voiceBtn.style.color = '';
    };

    recognition.onerror = (event) => {
        console.error('Speech recognition error:', event.error);
        voiceBtn.querySelector('i').className = 'fas fa-microphone';
        voiceBtn.style.color = '';
    };

    recognition.start();
}

// Utility Functions
function formatTime(date) {
    const now = new Date();
    const diff = now - date;

    if (diff < 60000) return 'Just now';
    if (diff < 3600000) return `${Math.floor(diff / 60000)}m ago`;
    if (diff < 86400000) return `${Math.floor(diff / 3600000)}h ago`;

    return date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
}

function saveChatHistory() {
    const messages = Array.from(chatBox.querySelectorAll('.message:not(.loading)')).map(msg => ({
        sender: msg.classList.contains('user') ? 'user' : 'bot',
        text: msg.querySelector('.message-text').textContent,
        timestamp: new Date().toISOString()
    }));
    localStorage.setItem('chatHistory', JSON.stringify(messages));
}

function loadChatHistory() {
    const saved = localStorage.getItem('chatHistory');
    if (saved) {
        const messages = JSON.parse(saved);
        chatBox.innerHTML = '';
        messages.forEach(msg => {
            appendMessage(msg.sender, msg.text, new Date(msg.timestamp));
        });
    }
}

function playSound(type) {
    // Simple beep sound using Web Audio API
    const audioContext = new (window.AudioContext || window.webkitAudioContext)();
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();

    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);

    oscillator.frequency.value = type === 'message' ? 800 : 600;
    oscillator.type = 'sine';

    gainNode.gain.setValueAtTime(0.1, audioContext.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.1);

    oscillator.start(audioContext.currentTime);
    oscillator.stop(audioContext.currentTime + 0.1);
}

// Close modal when clicking outside
window.onclick = (event) => {
    if (event.target === settingsModal) {
        closeSettings();
    }
};
