import { describe, it, expect } from 'vitest';
import {
  TAMIL_NADU_DISTRICTS,
  computeContestantScores,
} from '../src/index.js';
import {
  generateSecureQRToken,
  verifySecureQRToken,
} from '../../../apps/api/src/common/qr.js';

describe('Shared Package Tests', () => {
  it('should verify all 38 Tamil Nadu districts exist', () => {
    expect(TAMIL_NADU_DISTRICTS.length).toBe(38);
    const tvl = TAMIL_NADU_DISTRICTS.find((d) => d.code === 'TVL');
    expect(tvl).toBeDefined();
    expect(tvl?.name).toBe('Tirunelveli');
    expect(tvl?.zone).toBe('South');

    const che = TAMIL_NADU_DISTRICTS.find((d) => d.code === 'CHE');
    expect(che).toBeDefined();
    expect(che?.name).toBe('Chennai');
  });

  it('should cryptographically sign and verify tamper-proof QR tokens', () => {
    const secret = 'test_secret_key_1234567890123456';
    const payload = {
      contestantId: 'c-01',
      registrationId: 'r-01',
      contestantCode: 'THZ-2026-TVL-00001',
      issuedAt: Date.now(),
    };

    const token = generateSecureQRToken(payload, secret);
    expect(token).toContain('.');

    const verified = verifySecureQRToken(token, secret);
    expect(verified).not.toBeNull();
    expect(verified?.contestantCode).toBe('THZ-2026-TVL-00001');

    // Tampered token check
    const tampered = token.slice(0, 5) + 'X' + token.slice(6);
    const tamperedResult = verifySecureQRToken(tampered, secret);
    expect(tamperedResult).toBeNull();
  });

  it('should correctly aggregate judge scores and apply tie-breaker rules', () => {
    const contestants = [
      {
        registrationId: 'reg-A',
        contestantCode: 'THZ-2026-TVL-00001',
        evaluations: [
          {
            judgeId: 'j-1',
            totalScore: 90,
            criterionScores: { 'Taste & Flavor Harmony': 28, 'Creativity & Originality': 18 },
          },
          {
            judgeId: 'j-2',
            totalScore: 90,
            criterionScores: { 'Taste & Flavor Harmony': 28, 'Creativity & Originality': 18 },
          },
        ],
      },
      {
        registrationId: 'reg-B',
        contestantCode: 'THZ-2026-TVL-00002',
        evaluations: [
          {
            judgeId: 'j-1',
            totalScore: 90,
            criterionScores: { 'Taste & Flavor Harmony': 29, 'Creativity & Originality': 17 }, // Higher Taste tie-breaker!
          },
          {
            judgeId: 'j-2',
            totalScore: 90,
            criterionScores: { 'Taste & Flavor Harmony': 29, 'Creativity & Originality': 17 },
          },
        ],
      },
    ];

    const results = computeContestantScores(contestants);
    expect(results[0].contestantCode).toBe('THZ-2026-TVL-00002'); // Rank 1 due to higher Taste
    expect(results[0].rank).toBe(1);
    expect(results[1].contestantCode).toBe('THZ-2026-TVL-00001');
    expect(results[1].rank).toBe(2);
  });
});

