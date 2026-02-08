const axios = require('axios');
require('dotenv').config();

// In-memory conversation storage (in production, use Redis or database)
const conversations = new Map();

exports.handleChat = async (req, res) => {
    try {
        const { message, conversationId, systemPrompt } = req.body;

        const ollamaUrl = process.env.OLLAMA_URL || 'http://localhost:11434/api/chat';
        const ollamaModel = process.env.OLLAMA_MODEL || 'llama3';

        // Get or create conversation history
        const convId = conversationId || 'default';
        if (!conversations.has(convId)) {
            conversations.set(convId, []);
        }
        const history = conversations.get(convId);

        // Build messages array with context
        const messages = [];

        // Add system prompt if provided
        if (systemPrompt) {
            messages.push({ role: 'system', content: systemPrompt });
        }

        // Add conversation history (keep last 10 messages for context)
        const recentHistory = history.slice(-10);
        messages.push(...recentHistory);

        // Add current user message
        messages.push({ role: 'user', content: message });

        console.log(`Sending message to Ollama (${ollamaModel}) with ${messages.length} context messages...`);

        try {
            const response = await axios.post(ollamaUrl, {
                model: ollamaModel,
                messages: messages,
                stream: false
            });

            let reply;
            if (response.data.message && response.data.message.content) {
                reply = response.data.message.content;
            } else if (response.data.response) {
                reply = response.data.response;
            } else {
                console.warn('Unexpected Ollama response format:', response.data);
                reply = "I received an empty response.";
            }

            // Store in conversation history
            history.push({ role: 'user', content: message });
            history.push({ role: 'assistant', content: reply });

            res.json({
                success: true,
                reply: reply,
                conversationId: convId
            });

        } catch (ollamaError) {
            console.error('Ollama Connection Error:', ollamaError.message);
            if (ollamaError.code === 'ECONNREFUSED') {
                return res.json({
                    success: false,
                    reply: `Error: Could not connect to Ollama at ${ollamaUrl}. Is it running? (Make sure to run 'ollama serve' or the Ollama app)`
                });
            }
            return res.json({
                success: false,
                reply: `Ollama Error: ${ollamaError.response ? ollamaError.response.data.error : ollamaError.message}`
            });
        }

    } catch (error) {
        console.error('Server Internal Error:', error);
        res.status(500).json({
            success: false,
            reply: "Internal server error."
        });
    }
};

exports.clearConversation = async (req, res) => {
    try {
        const { conversationId } = req.body;
        const convId = conversationId || 'default';
        conversations.delete(convId);
        res.json({ success: true, message: 'Conversation cleared' });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

exports.getModels = async (req, res) => {
    try {
        const ollamaUrl = process.env.OLLAMA_URL || 'http://localhost:11434';
        const response = await axios.get(`${ollamaUrl.replace('/api/chat', '')}/api/tags`);
        res.json({ success: true, models: response.data.models || [] });
    } catch (error) {
        res.json({ success: false, models: [], message: error.message });
    }
};
