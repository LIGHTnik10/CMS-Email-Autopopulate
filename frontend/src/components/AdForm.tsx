import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Advertisement, ParsedAdData } from '../types';
import { fetchAd, createAd, updateAd } from '../services/api';

interface AdFormProps {
  initialData?: Partial<Advertisement>;
  confidence?: ParsedAdData['confidence'];
}

export default function AdForm({ initialData, confidence }: AdFormProps) {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEditing = Boolean(id);

  const [formData, setFormData] = useState<Partial<Advertisement>>({
    title: '',
    description: '',
    image_url: '',
    client_name: '',
    client_email: '',
    start_date: '',
    end_date: '',
    budget: null,
    status: 'draft',
    target_audience: '',
    placement_zone: '',
    raw_email: '',
    ...initialData
  });

  const [fieldConfidence, setFieldConfidence] = useState<ParsedAdData['confidence'] | undefined>(confidence);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (id) {
      loadAd(parseInt(id, 10));
    }
  }, [id]);

  useEffect(() => {
    if (initialData) {
      setFormData(prev => ({ ...prev, ...initialData }));
    }
    if (confidence) {
      setFieldConfidence(confidence);
    }
  }, [initialData, confidence]);

  async function loadAd(adId: number) {
    try {
      setLoading(true);
      const ad = await fetchAd(adId);
      setFormData(ad);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load ad');
    } finally {
      setLoading(false);
    }
  }

  function handleChange(e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) {
    const { name, value, type } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'number' ? (value ? parseFloat(value) : null) : value
    }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    if (!formData.title?.trim()) {
      setError('Title is required');
      return;
    }

    try {
      setLoading(true);
      setError(null);

      if (isEditing && id) {
        await updateAd(parseInt(id, 10), formData);
      } else {
        await createAd(formData as Omit<Advertisement, 'id' | 'created_at' | 'updated_at'>);
      }

      navigate('/');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save ad');
    } finally {
      setLoading(false);
    }
  }

  function getConfidenceBadge(field: string) {
    if (!fieldConfidence || !fieldConfidence[field]) return null;

    const conf = fieldConfidence[field];
    const colors = {
      explicit: 'bg-green-100 text-green-700',
      inferred: 'bg-yellow-100 text-yellow-700',
      unknown: 'bg-gray-100 text-gray-500'
    };

    return (
      <span className={`ml-2 px-2 py-0.5 text-xs rounded ${colors[conf]}`}>
        {conf}
      </span>
    );
  }

  if (loading && isEditing) {
    return <div className="text-center py-12 text-gray-500">Loading...</div>;
  }

  return (
    <div className="max-w-2xl mx-auto">
      <h2 className="text-2xl font-bold text-gray-900 mb-6">
        {isEditing ? 'Edit Advertisement' : 'New Advertisement'}
      </h2>

      {error && (
        <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-md text-red-700">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6 bg-white p-6 rounded-lg shadow">
        <div>
          <label className="block text-sm font-medium text-gray-700">
            Title *{getConfidenceBadge('title')}
          </label>
          <input
            type="text"
            name="title"
            value={formData.title || ''}
            onChange={handleChange}
            required
            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">
            Description{getConfidenceBadge('description')}
          </label>
          <textarea
            name="description"
            value={formData.description || ''}
            onChange={handleChange}
            rows={4}
            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700">
              Client Name{getConfidenceBadge('client_name')}
            </label>
            <input
              type="text"
              name="client_name"
              value={formData.client_name || ''}
              onChange={handleChange}
              className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">
              Client Email{getConfidenceBadge('client_email')}
            </label>
            <input
              type="email"
              name="client_email"
              value={formData.client_email || ''}
              onChange={handleChange}
              className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">
            Image URL{getConfidenceBadge('image_url')}
          </label>
          <input
            type="url"
            name="image_url"
            value={formData.image_url || ''}
            onChange={handleChange}
            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700">
              Start Date{getConfidenceBadge('start_date')}
            </label>
            <input
              type="date"
              name="start_date"
              value={formData.start_date || ''}
              onChange={handleChange}
              className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">
              End Date{getConfidenceBadge('end_date')}
            </label>
            <input
              type="date"
              name="end_date"
              value={formData.end_date || ''}
              onChange={handleChange}
              className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700">
              Budget (USD){getConfidenceBadge('budget')}
            </label>
            <input
              type="number"
              name="budget"
              value={formData.budget ?? ''}
              onChange={handleChange}
              min="0"
              step="0.01"
              className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">
              Status
            </label>
            <select
              name="status"
              value={formData.status || 'draft'}
              onChange={handleChange}
              className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500"
            >
              <option value="draft">Draft</option>
              <option value="active">Active</option>
              <option value="paused">Paused</option>
              <option value="expired">Expired</option>
            </select>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">
            Target Audience{getConfidenceBadge('target_audience')}
          </label>
          <input
            type="text"
            name="target_audience"
            value={formData.target_audience || ''}
            onChange={handleChange}
            placeholder="e.g., Young professionals aged 25-35"
            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">
            Placement Zone{getConfidenceBadge('placement_zone')}
          </label>
          <input
            type="text"
            name="placement_zone"
            value={formData.placement_zone || ''}
            onChange={handleChange}
            placeholder="e.g., Homepage banner, Sidebar, Newsletter"
            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500"
          />
        </div>

        {formData.raw_email && (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Original Email
            </label>
            <pre className="p-3 bg-gray-50 rounded-md text-sm text-gray-600 whitespace-pre-wrap max-h-40 overflow-y-auto">
              {formData.raw_email}
            </pre>
          </div>
        )}

        <div className="flex justify-end space-x-3 pt-4 border-t">
          <button
            type="button"
            onClick={() => navigate('/')}
            className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={loading}
            className="px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50"
          >
            {loading ? 'Saving...' : isEditing ? 'Update' : 'Create'}
          </button>
        </div>
      </form>
    </div>
  );
}
