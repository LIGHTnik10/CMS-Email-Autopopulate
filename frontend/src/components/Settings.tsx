import { useState, useEffect } from 'react';
import { Settings as SettingsType, AIProvider } from '../types';
import { fetchSettings, saveSettings } from '../services/api';

export default function Settings() {
  const [settings, setSettings] = useState<SettingsType>({
    openai_api_key: null,
    claude_api_key: null,
    preferred_ai_provider: 'openai'
  });
  const [openaiKey, setOpenaiKey] = useState('');
  const [claudeKey, setClaudeKey] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  useEffect(() => {
    loadSettings();
  }, []);

  async function loadSettings() {
    try {
      const data = await fetchSettings();
      setSettings(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load settings');
    } finally {
      setLoading(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    try {
      setSaving(true);
      setError(null);
      setSuccess(null);

      const updates: Record<string, string> = {
        preferred_ai_provider: settings.preferred_ai_provider
      };

      if (openaiKey && openaiKey !== '***configured***') {
        updates.openai_api_key = openaiKey;
      }
      if (claudeKey && claudeKey !== '***configured***') {
        updates.claude_api_key = claudeKey;
      }

      await saveSettings(updates);
      setSuccess('Settings saved successfully');
      setOpenaiKey('');
      setClaudeKey('');
      loadSettings();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save settings');
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return <div className="text-center py-12 text-gray-500">Loading...</div>;
  }

  return (
    <div className="max-w-2xl mx-auto">
      <h2 className="text-2xl font-bold text-gray-900 mb-6">Settings</h2>

      {error && (
        <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-md text-red-700">
          {error}
        </div>
      )}

      {success && (
        <div className="mb-4 p-4 bg-green-50 border border-green-200 rounded-md text-green-700">
          {success}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6 bg-white p-6 rounded-lg shadow">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Preferred AI Provider
          </label>
          <select
            value={settings.preferred_ai_provider}
            onChange={e => setSettings({ ...settings, preferred_ai_provider: e.target.value as AIProvider })}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-indigo-500 focus:border-indigo-500"
          >
            <option value="openai">OpenAI (GPT-4)</option>
            <option value="claude">Claude</option>
          </select>
          <p className="mt-1 text-sm text-gray-500">
            Default AI provider for email parsing
          </p>
        </div>

        <div className="border-t pt-6">
          <h3 className="text-lg font-medium text-gray-900 mb-4">API Keys</h3>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                OpenAI API Key
                {settings.openai_api_key && (
                  <span className="ml-2 text-green-600 text-xs">(configured)</span>
                )}
              </label>
              <input
                type="password"
                value={openaiKey}
                onChange={e => setOpenaiKey(e.target.value)}
                placeholder={settings.openai_api_key ? '••••••••••••••••' : 'sk-...'}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-indigo-500 focus:border-indigo-500"
              />
              <p className="mt-1 text-sm text-gray-500">
                Get your API key from{' '}
                <a
                  href="https://platform.openai.com/api-keys"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-indigo-600 hover:text-indigo-800"
                >
                  platform.openai.com
                </a>
              </p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Claude API Key
                {settings.claude_api_key && (
                  <span className="ml-2 text-green-600 text-xs">(configured)</span>
                )}
              </label>
              <input
                type="password"
                value={claudeKey}
                onChange={e => setClaudeKey(e.target.value)}
                placeholder={settings.claude_api_key ? '••••••••••••••••' : 'sk-ant-...'}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-indigo-500 focus:border-indigo-500"
              />
              <p className="mt-1 text-sm text-gray-500">
                Get your API key from{' '}
                <a
                  href="https://console.anthropic.com/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-indigo-600 hover:text-indigo-800"
                >
                  console.anthropic.com
                </a>
              </p>
            </div>
          </div>
        </div>

        <div className="border-t pt-6">
          <button
            type="submit"
            disabled={saving}
            className="w-full px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 disabled:opacity-50 font-medium"
          >
            {saving ? 'Saving...' : 'Save Settings'}
          </button>
        </div>
      </form>

      <div className="mt-8 p-4 bg-blue-50 rounded-lg">
        <h4 className="font-medium text-blue-900 mb-2">How it works</h4>
        <ul className="text-sm text-blue-800 space-y-1">
          <li>1. Configure at least one AI provider API key above</li>
          <li>2. Go to "Email Parser" and paste an advertisement email</li>
          <li>3. AI will extract fields like title, client, dates, budget</li>
          <li>4. Review the extracted data and create the ad</li>
        </ul>
      </div>
    </div>
  );
}
