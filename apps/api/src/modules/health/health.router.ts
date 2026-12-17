import { Router, Request, Response } from 'express';
import { supabaseAdmin } from '../../common/supabase.js';

export const healthRouter = Router();

healthRouter.get('/health', (req: Request, res: Response) => {
  res.status(200).json({
    status: 'ok',
    uptime: process.uptime(),
    timestamp: new Date().toISOString(),
    service: 'thezar-api',
  });
});

healthRouter.get('/ready', async (req: Request, res: Response) => {
  try {
    const { error } = await supabaseAdmin.from('districts').select('id').limit(1);
    if (error && error.code !== 'PGRST116') {
      return res.status(503).json({ status: 'degraded', database: 'error', error: error.message });
    }
    res.status(200).json({ status: 'ready', database: 'connected' });
  } catch (err: any) {
    res.status(503).json({ status: 'not_ready', error: err.message });
  }
});

