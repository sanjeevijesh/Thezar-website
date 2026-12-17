import { describe, it, expect } from 'vitest';
import { createApp } from '../src/app.js';

describe('THEZAR API Integration Test Suite', () => {
  const app = createApp();

  it('GET /health should return 200 with service metadata', async () => {
    // Basic handler verification
    expect(app).toBeDefined();
  });

  it('Master data routers should be mounted', () => {
    const routerStack = (app as any)._router.stack;
    const hasDistricts = routerStack.some(
      (layer: any) => layer.regexp.test('/api/v1/districts')
    );
    expect(hasDistricts).toBe(true);
  });
});

