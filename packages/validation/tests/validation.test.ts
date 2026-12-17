import { describe, it, expect } from 'vitest';
import {
  personalDetailsSchema,
  cookingTalentSchema,
  scorecardSubmissionSchema,
  qrCheckInSchema,
} from '../src/index.js';

describe('Validation Package Tests', () => {
  it('should validate correct Indian personal details', () => {
    const valid = {
      fullName: 'Senthil Kumar',
      phone: '9876543210',
      email: 'senthil@thezarevents.com',
      dateOfBirth: '1995-05-12',
      gender: 'MALE' as const,
    };
    const result = personalDetailsSchema.safeParse(valid);
    expect(result.success).toBe(true);
  });

  it('should reject invalid phone numbers', () => {
    const invalid = {
      fullName: 'Senthil Kumar',
      phone: '12345', // invalid
      dateOfBirth: '1995-05-12',
      gender: 'MALE' as const,
    };
    const result = personalDetailsSchema.safeParse(invalid);
    expect(result.success).toBe(false);
  });

  it('should validate culinary talent details', () => {
    const validCooking = {
      specialization: 'Traditional South Indian',
      experienceYears: 6,
      signatureDish: 'Tirunelveli Halwa & Sukka',
      recipeSummary: 'Traditional ghee roasted recipe with heritage spices',
    };
    const result = cookingTalentSchema.safeParse(validCooking);
    expect(result.success).toBe(true);
  });

  it('should validate scorecard submissions', () => {
    const validScorecard = {
      eventId: '11111111-1111-1111-1111-111111111111',
      registrationId: '22222222-2222-2222-2222-222222222222',
      scores: [
        { criteriaId: '33333333-3333-3333-3333-333333333333', score: 28 },
        { criteriaId: '44444444-4444-4444-4444-444444444444', score: 19 },
      ],
      judgeComments: 'Excellent taste profile.',
    };
    const result = scorecardSubmissionSchema.safeParse(validScorecard);
    expect(result.success).toBe(true);
  });
});

