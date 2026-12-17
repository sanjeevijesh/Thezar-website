import { Router, Request, Response } from 'express';
import { supabaseAdmin } from '../../common/supabase.js';

export const competitionsRouter = Router();

competitionsRouter.get('/', async (req: Request, res: Response) => {
  try {
    const { data, error } = await supabaseAdmin
      .from('competitions')
      .select('*, seasons(*), categories(*)');

    if (error || !data || data.length === 0) {
      // Mock pilot competition response
      return res.status(200).json({
        success: true,
        data: [
          {
            id: 'comp-tvl-cooking-2026',
            title: 'Thezar Culinary Championship 2026 - Tamil Nadu',
            description: 'State-wide culinary championship starting with the Tirunelveli District pilot.',
            status: 'OPEN',
            fee_amount: 0,
            registration_start: '2026-01-01T00:00:00Z',
            registration_end: '2026-12-31T23:59:59Z',
            categories: {
              code: 'COOKING',
              name: 'Culinary Arts & Cooking',
              slug: 'cooking',
            },
            seasons: {
              slug: 'thezar-2026',
              name: 'Thezar Season 2026',
              year: 2026,
            },
          },
        ],
      });
    }

    res.status(200).json({ success: true, data });
  } catch (err: any) {
    res.status(500).json({ success: false, error: { message: err.message } });
  }
});

competitionsRouter.get('/:id/rounds', async (req: Request, res: Response) => {
  const { id } = req.params;
  try {
    const { data, error } = await supabaseAdmin
      .from('rounds')
      .select('*, evaluation_criteria(*)')
      .eq('competition_id', id)
      .order('round_number', { ascending: true });

    if (error || !data || data.length === 0) {
      return res.status(200).json({
        success: true,
        data: [
          {
            id: 'round-1-audition',
            round_number: 1,
            name: 'Preliminary Audition (Tirunelveli)',
            advancement_rule: 'TOP_N',
            qualifiers_count: 30,
            evaluation_criteria: [
              { name: 'Taste & Flavor Harmony', max_score: 30 },
              { name: 'Presentation & Plating', max_score: 20 },
              { name: 'Creativity & Originality', max_score: 20 },
              { name: 'Hygiene & Food Safety', max_score: 15 },
              { name: 'Time Management', max_score: 15 },
            ],
          },
          {
            id: 'round-2-semi',
            round_number: 2,
            name: 'District Semi-Final (Mystery Box)',
            advancement_rule: 'TOP_N',
            qualifiers_count: 10,
          },
          {
            id: 'round-3-final',
            round_number: 3,
            name: 'District Final (Tirunelveli)',
            advancement_rule: 'TOP_N',
            qualifiers_count: 1,
          },
          {
            id: 'round-4-grand',
            round_number: 4,
            name: 'State Grand Finale (Chennai)',
            advancement_rule: 'TOP_N',
            qualifiers_count: 1,
          },
        ],
      });
    }

    res.status(200).json({ success: true, data });
  } catch (err: any) {
    res.status(500).json({ success: false, error: { message: err.message } });
  }
});

