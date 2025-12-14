import { Router, Request, Response } from 'express';
import { parseEmailWithAI } from '../services/ai-parser';
import { getSettings, updateSettings } from '../db/queries';
import { AIProvider } from '../types';

const router = Router();

// POST /api/ai/parse-email - Parse email with AI
router.post('/parse-email', async (req: Request, res: Response) => {
  try {
    const { email_content, provider } = req.body;

    if (!email_content || typeof email_content !== 'string') {
      return res.status(400).json({ error: 'email_content is required and must be a string' });
    }

    if (email_content.trim().length < 10) {
      return res.status(400).json({ error: 'Email content is too short' });
    }

    const parsedData = await parseEmailWithAI(
      email_content,
      provider as AIProvider | undefined
    );

    res.json({
      success: true,
      data: parsedData
    });
  } catch (error) {
    console.error('Error parsing email:', error);
    const message = error instanceof Error ? error.message : 'Failed to parse email';
    res.status(500).json({ error: message });
  }
});

// GET /api/settings - Get settings
router.get('/settings', (req: Request, res: Response) => {
  try {
    const settings = getSettings();
    // Mask API keys for security
    res.json({
      openai_api_key: settings.openai_api_key ? '***configured***' : null,
      claude_api_key: settings.claude_api_key ? '***configured***' : null,
      preferred_ai_provider: settings.preferred_ai_provider
    });
  } catch (error) {
    console.error('Error fetching settings:', error);
    res.status(500).json({ error: 'Failed to fetch settings' });
  }
});

// PUT /api/settings - Update settings
router.put('/settings', (req: Request, res: Response) => {
  try {
    const { openai_api_key, claude_api_key, preferred_ai_provider } = req.body;

    const updates: Record<string, string> = {};

    if (openai_api_key !== undefined && openai_api_key !== '***configured***') {
      updates.openai_api_key = openai_api_key;
    }

    if (claude_api_key !== undefined && claude_api_key !== '***configured***') {
      updates.claude_api_key = claude_api_key;
    }

    if (preferred_ai_provider && ['openai', 'claude'].includes(preferred_ai_provider)) {
      updates.preferred_ai_provider = preferred_ai_provider;
    }

    updateSettings(updates);

    res.json({ success: true, message: 'Settings updated successfully' });
  } catch (error) {
    console.error('Error updating settings:', error);
    res.status(500).json({ error: 'Failed to update settings' });
  }
});

export default router;
