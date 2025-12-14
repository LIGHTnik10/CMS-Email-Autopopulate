import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ParsedAdData, AIProvider } from '../types';
import { parseEmail, createAd } from '../services/api';

export default function EmailParser() {
  const navigate = useNavigate();
  const [emailContent, setEmailContent] = useState('');
  const [provider, setProvider] = useState<AIProvider>('openai');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [parsedData, setParsedData] = useState<ParsedAdData | null>(null);

  async function handleParse() {
    if (!emailContent.trim()) {
      setError('Please enter email content');
      return;
    }

    try {
      setLoading(true);
      setError(null);
      const data = await parseEmail(emailContent, provider);
      setParsedData(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to parse email');
    } finally {
      setLoading(false);
    }
  }

  async function handleCreateAd() {
    if (!parsedData) return;

    try {
      setLoading(true);
      await createAd({
        title: parsedData.title || 'Untitled Ad',
        description: parsedData.description,
        image_url: parsedData.image_url,
        client_name: parsedData.client_name,
        client_email: parsedData.client_email,
        start_date: parsedData.start_date,
        end_date: parsedData.end_date,
        budget: parsedData.budget,
        status: 'draft',
        target_audience: parsedData.target_audience,
        placement_zone: parsedData.placement_zone,
        raw_email: emailContent
      });
      navigate('/');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create ad');
    } finally {
      setLoading(false);
    }
  }

  function getConfidenceColor(conf: string) {
    switch (conf) {
      case 'explicit':
        return 'text-green-600 bg-green-50';
      case 'inferred':
        return 'text-yellow-600 bg-yellow-50';
      default:
        return 'text-gray-400 bg-gray-50';
    }
  }

  function renderParsedField(label: string, value: string | number | null, field: string) {
    const conf = parsedData?.confidence?.[field];
    return (
      <div className="flex items-start justify-between py-2 border-b border-gray-100">
        <div className="flex-1">
          <span className="text-sm font-medium text-gray-500">{label}</span>
          <p className="text-gray-900">{value ?? '-'}</p>
        </div>
        {conf && (
          <span className={`px-2 py-1 text-xs rounded ${getConfidenceColor(conf)}`}>
            {conf}
          </span>
        )}
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto">
      <h2 className="text-2xl font-bold text-gray-900 mb-6">Email Parser</h2>
      <p className="text-gray-600 mb-6">
        Paste an email about an advertisement request below. AI will extract the relevant fields automatically.
      </p>

      {error && (
        <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-md text-red-700">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              AI Provider
            </label>
            <select
              value={provider}
              onChange={e => setProvider(e.target.value as AIProvider)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-indigo-500 focus:border-indigo-500"
            >
              <option value="openai">OpenAI (GPT-4)</option>
              <option value="claude">Claude</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Email Content
            </label>
            <textarea
              value={emailContent}
              onChange={e => setEmailContent(e.target.value)}
              placeholder={`Paste the email content here...

Example:
From: marketing@acme.com
Subject: Banner Ad Request for Q1 Campaign

Hi,

We'd like to run a homepage banner ad for our new product launch.
Budget is around $5,000 for a 2-week campaign starting January 15th.
Target audience: Tech professionals 25-45.

Please let us know the available slots.

Best,
John Smith
ACME Corp`}
              rows={16}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-indigo-500 focus:border-indigo-500 font-mono text-sm"
            />
          </div>

          <button
            onClick={handleParse}
            disabled={loading || !emailContent.trim()}
            className="w-full px-4 py-3 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 disabled:opacity-50 font-medium"
          >
            {loading ? 'Extracting...' : 'Extract with AI'}
          </button>
        </div>

        <div>
          <h3 className="text-lg font-medium text-gray-900 mb-4">Extracted Data</h3>

          {parsedData ? (
            <div className="bg-white rounded-lg shadow p-4 space-y-1">
              {renderParsedField('Title', parsedData.title, 'title')}
              {renderParsedField('Description', parsedData.description, 'description')}
              {renderParsedField('Client Name', parsedData.client_name, 'client_name')}
              {renderParsedField('Client Email', parsedData.client_email, 'client_email')}
              {renderParsedField('Start Date', parsedData.start_date, 'start_date')}
              {renderParsedField('End Date', parsedData.end_date, 'end_date')}
              {renderParsedField('Budget', parsedData.budget ? `$${parsedData.budget.toLocaleString()}` : null, 'budget')}
              {renderParsedField('Target Audience', parsedData.target_audience, 'target_audience')}
              {renderParsedField('Placement Zone', parsedData.placement_zone, 'placement_zone')}
              {renderParsedField('Image URL', parsedData.image_url, 'image_url')}

              <div className="pt-4 flex gap-3">
                <button
                  onClick={handleCreateAd}
                  disabled={loading}
                  className="flex-1 px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 disabled:opacity-50 font-medium"
                >
                  Create Ad
                </button>
                <button
                  onClick={() => {
                    setParsedData(null);
                    setEmailContent('');
                  }}
                  className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50"
                >
                  Clear
                </button>
              </div>

              <div className="pt-4 text-xs text-gray-500">
                <strong>Legend:</strong>
                <span className="ml-2 px-2 py-0.5 bg-green-50 text-green-600 rounded">explicit</span> = stated in email
                <span className="ml-2 px-2 py-0.5 bg-yellow-50 text-yellow-600 rounded">inferred</span> = AI guessed from context
              </div>
            </div>
          ) : (
            <div className="bg-gray-50 rounded-lg p-8 text-center text-gray-500">
              <p>Paste an email and click "Extract with AI" to see results</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
