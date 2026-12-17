import { Router, Request, Response } from 'express';
import { supabaseAdmin } from '../../common/supabase.js';
import { TAMIL_NADU_DISTRICTS } from '@thezar/shared';

export const districtsRouter = Router();

// GET all 38 districts
districtsRouter.get('/', async (req: Request, res: Response) => {
  try {
    const { data, error } = await supabaseAdmin
      .from('districts')
      .select('*')
      .order('name', { ascending: true });

    if (error || !data || data.length === 0) {
      // Fallback to verified 38 districts master
      return res.status(200).json({
        success: true,
        data: TAMIL_NADU_DISTRICTS.map((d, index) => ({
          id: `dist-mock-${d.code.toLowerCase()}`,
          ...d,
          is_active: true,
        })),
        source: 'master_fallback',
      });
    }

    res.status(200).json({ success: true, data });
  } catch (err: any) {
    res.status(500).json({ success: false, error: { message: err.message } });
  }
});

// GET district by slug
districtsRouter.get('/:slug', async (req: Request, res: Response) => {
  const { slug } = req.params;
  try {
    const { data, error } = await supabaseAdmin
      .from('districts')
      .select('*, venues(*)')
      .eq('slug', slug)
      .single();

    if (error || !data) {
      const match = TAMIL_NADU_DISTRICTS.find((d) => d.slug === slug);
      if (match) {
        return res.status(200).json({
          success: true,
          data: {
            id: `dist-mock-${match.code.toLowerCase()}`,
            ...match,
            is_active: true,
            venues: [],
          },
        });
      }
      return res.status(404).json({ success: false, error: { message: 'District not found' } });
    }

    res.status(200).json({ success: true, data });
  } catch (err: any) {
    res.status(500).json({ success: false, error: { message: err.message } });
  }
});

