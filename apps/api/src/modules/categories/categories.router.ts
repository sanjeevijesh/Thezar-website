import { Router, Request, Response } from 'express';
import { supabaseAdmin } from '../../common/supabase.js';

export const categoriesRouter = Router();

const DEFAULT_CATEGORIES = [
  {
    id: 'cat-cooking-uuid',
    code: 'COOKING',
    name: 'Culinary Arts & Cooking',
    slug: 'cooking',
    description: 'Traditional Tamil culinary excellence, innovative gastronomy, and authentic district recipes.',
    icon: 'ChefHat',
    min_age: 14,
    max_age: 75,
    allow_teams: false,
    is_active: true,
  },
  {
    id: 'cat-dancing-uuid',
    code: 'DANCING',
    name: 'Dance & Choreography',
    slug: 'dancing',
    description: 'Solo and group classical Bharatanatyam, Tamil folk (Karakattam, Oyilattam), and modern styles.',
    icon: 'Activity',
    min_age: 8,
    max_age: 45,
    allow_teams: true,
    is_active: true,
  },
  {
    id: 'cat-singing-uuid',
    code: 'SINGING',
    name: 'Vocal Music & Singing',
    slug: 'singing',
    description: 'Carnatic classical, Tamil film melody, and traditional folk music vocal competition.',
    icon: 'Mic',
    min_age: 10,
    max_age: 60,
    allow_teams: false,
    is_active: true,
  },
  {
    id: 'cat-special-uuid',
    code: 'SPECIAL',
    name: 'Special Talents & Variety',
    slug: 'special-talents',
    description: 'Martial arts (Silambam), instrumental music, mimicry, juggling, and exceptional cultural skills.',
    icon: 'Award',
    min_age: 8,
    max_age: 80,
    allow_teams: true,
    is_active: true,
  },
];

categoriesRouter.get('/', async (req: Request, res: Response) => {
  try {
    const { data, error } = await supabaseAdmin
      .from('categories')
      .select('*')
      .eq('is_active', true);

    if (error || !data || data.length === 0) {
      return res.status(200).json({ success: true, data: DEFAULT_CATEGORIES });
    }

    res.status(200).json({ success: true, data });
  } catch (err: any) {
    res.status(500).json({ success: false, error: { message: err.message } });
  }
});

categoriesRouter.get('/:slug', async (req: Request, res: Response) => {
  const { slug } = req.params;
  try {
    const { data, error } = await supabaseAdmin
      .from('categories')
      .select('*')
      .eq('slug', slug)
      .single();

    if (error || !data) {
      const match = DEFAULT_CATEGORIES.find((c) => c.slug === slug);
      if (match) {
        return res.status(200).json({ success: true, data: match });
      }
      return res.status(404).json({ success: false, error: { message: 'Category not found' } });
    }

    res.status(200).json({ success: true, data });
  } catch (err: any) {
    res.status(500).json({ success: false, error: { message: err.message } });
  }
});

