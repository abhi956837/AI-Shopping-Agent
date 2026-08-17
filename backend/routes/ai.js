const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const { runAgentLoop } = require('../agent/agentLoop');
const AISession = require('../models/AISession');

// POST /api/ai/chat
router.post('/chat', protect, async (req, res) => {
  try {
    const { message, conversationHistory = [] } = req.body;

    if (!message || !message.trim()) {
      return res.status(400).json({ message: 'Message is required' });
    }

    if (!process.env.OPENAI_API_KEY) {
      return res.status(503).json({
        message: 'AI Assistant is not configured. Please add your OPENAI_API_KEY to the backend .env file.',
      });
    }

    const { reply, toolCallsLog, updatedHistory } = await runAgentLoop(
      message.trim(),
      req.user._id.toString(),
      conversationHistory
    );

    // Save session to DB (async, don't await to avoid slowing response)
    AISession.findOneAndUpdate(
      { customer: req.user._id },
      {
        customer: req.user._id,
        $push: {
          conversationHistory: {
            $each: [
              { role: 'user', content: message.trim() },
              { role: 'model', content: reply },
            ],
          },
        },
      },
      { upsert: true, new: true }
    ).catch(console.error);

    res.json({ reply, toolCallsLog, updatedHistory });
  } catch (err) {
    console.error('AI chat error:', err);
    // The OpenAI SDK throws typed errors that carry the HTTP `status`.
    // Surface auth / permission / rate-limit problems clearly instead of a
    // generic 500 so the frontend (and you) know it's a config issue.
    const status = err.status || err.statusCode;
    if (status === 401 || status === 403 || err.message?.includes('API key')) {
      return res.status(503).json({
        message:
          'AI Assistant authentication failed. Your OPENAI_API_KEY / OPENAI_BASE_URL / OPENAI_MODEL may be invalid, expired, or out of credits. Please check the backend .env file.',
        error: err.message,
      });
    }
    if (status === 429) {
      return res.status(429).json({
        message: 'AI provider rate limit or quota exceeded. Please try again shortly.',
        error: err.message,
      });
    }
    res.status(500).json({ message: 'AI agent encountered an error. Please try again.', error: err.message });
  }

});

module.exports = router;
