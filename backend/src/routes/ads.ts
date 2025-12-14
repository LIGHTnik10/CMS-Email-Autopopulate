import { Router, Request, Response } from 'express';
import { getAllAds, getAdById, createAd, updateAd, deleteAd } from '../db/queries';
import { Advertisement } from '../types';

const router = Router();

// GET /api/ads - List all ads
router.get('/', (req: Request, res: Response) => {
  try {
    const { status, search } = req.query;
    const ads = getAllAds({
      status: status as string | undefined,
      search: search as string | undefined
    });
    res.json(ads);
  } catch (error) {
    console.error('Error fetching ads:', error);
    res.status(500).json({ error: 'Failed to fetch advertisements' });
  }
});

// GET /api/ads/:id - Get single ad
router.get('/:id', (req: Request, res: Response) => {
  try {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id)) {
      return res.status(400).json({ error: 'Invalid ad ID' });
    }

    const ad = getAdById(id);
    if (!ad) {
      return res.status(404).json({ error: 'Advertisement not found' });
    }

    res.json(ad);
  } catch (error) {
    console.error('Error fetching ad:', error);
    res.status(500).json({ error: 'Failed to fetch advertisement' });
  }
});

// POST /api/ads - Create new ad
router.post('/', (req: Request, res: Response) => {
  try {
    const adData = req.body as Omit<Advertisement, 'id' | 'created_at' | 'updated_at'>;

    if (!adData.title) {
      return res.status(400).json({ error: 'Title is required' });
    }

    const newAd = createAd({
      title: adData.title,
      description: adData.description || null,
      image_url: adData.image_url || null,
      client_name: adData.client_name || null,
      client_email: adData.client_email || null,
      start_date: adData.start_date || null,
      end_date: adData.end_date || null,
      budget: adData.budget || null,
      status: adData.status || 'draft',
      target_audience: adData.target_audience || null,
      placement_zone: adData.placement_zone || null,
      raw_email: adData.raw_email || null
    });

    res.status(201).json(newAd);
  } catch (error) {
    console.error('Error creating ad:', error);
    res.status(500).json({ error: 'Failed to create advertisement' });
  }
});

// PUT /api/ads/:id - Update ad
router.put('/:id', (req: Request, res: Response) => {
  try {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id)) {
      return res.status(400).json({ error: 'Invalid ad ID' });
    }

    const existing = getAdById(id);
    if (!existing) {
      return res.status(404).json({ error: 'Advertisement not found' });
    }

    const updatedAd = updateAd(id, req.body);
    res.json(updatedAd);
  } catch (error) {
    console.error('Error updating ad:', error);
    res.status(500).json({ error: 'Failed to update advertisement' });
  }
});

// DELETE /api/ads/:id - Delete ad
router.delete('/:id', (req: Request, res: Response) => {
  try {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id)) {
      return res.status(400).json({ error: 'Invalid ad ID' });
    }

    const deleted = deleteAd(id);
    if (!deleted) {
      return res.status(404).json({ error: 'Advertisement not found' });
    }

    res.status(204).send();
  } catch (error) {
    console.error('Error deleting ad:', error);
    res.status(500).json({ error: 'Failed to delete advertisement' });
  }
});

export default router;
