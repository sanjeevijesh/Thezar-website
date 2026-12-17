import { z } from 'zod';

// Phone regex for Indian mobile numbers (+91 optional, 10 digits starting with 6-9)
export const phoneRegex = /^(?:\+91|91)?[6-9]\d{9}$/;
export const pincodeRegex = /^[1-9][0-9]{5}$/;

// Step 1: Personal Details
export const personalDetailsSchema = z.object({
  fullName: z.string().min(3, 'Full name must be at least 3 characters').max(150),
  phone: z.string().regex(phoneRegex, 'Enter a valid 10-digit Indian mobile number'),
  email: z.string().email('Enter a valid email address').optional().or(z.literal('')),
  dateOfBirth: z.string().refine((val) => {
    const dob = new Date(val);
    const age = (Date.now() - dob.getTime()) / (365.25 * 24 * 60 * 60 * 1000);
    return age >= 8 && age <= 100;
  }, 'Contestant age must be between 8 and 100 years'),
  gender: z.enum(['MALE', 'FEMALE', 'OTHER', 'PREFER_NOT_TO_SAY']),
  guardianName: z.string().optional(),
  guardianPhone: z.string().optional(),
  guardianRelation: z.string().optional(),
});

// Step 2: Address
export const addressSchema = z.object({
  districtId: z.string().uuid('Please select a valid Tamil Nadu district'),
  city: z.string().min(2, 'City/Town is required').max(100),
  addressLine1: z.string().min(5, 'Full street address is required').max(255),
  addressLine2: z.string().max(255).optional(),
  pincode: z.string().regex(pincodeRegex, 'Enter a valid 6-digit Indian PIN code'),
});

// Step 3: Competition Selection
export const competitionSelectionSchema = z.object({
  seasonId: z.string().uuid('Select season'),
  categoryId: z.string().uuid('Select talent category'),
  competitionId: z.string().uuid('Select competition'),
  districtId: z.string().uuid('Select competition district'),
  participationType: z.enum(['INDIVIDUAL', 'GROUP']).default('INDIVIDUAL'),
});

// Step 4: Category Specific Data
export const cookingTalentSchema = z.object({
  specialization: z.string().min(2, 'Cooking specialization is required (e.g. Traditional Chettinad, Bakery)'),
  experienceYears: z.coerce.number().min(0, 'Experience must be 0 or more').max(70),
  signatureDish: z.string().min(3, 'Signature dish name is required'),
  recipeSummary: z.string().min(10, 'Provide a brief summary of preparation/recipe').max(1000),
  allergyDeclaration: z.string().max(300).optional(),
  workstationNeeds: z.string().max(300).optional(),
});

export const dancingTalentSchema = z.object({
  danceStyle: z.string().min(2, 'Dance style is required (e.g. Classical Bharatanatyam, Folk, Hip-hop)'),
  experienceYears: z.coerce.number().min(0).max(70),
  performanceType: z.enum(['SOLO', 'DUO', 'TROUPE']),
  trackDurationMinutes: z.coerce.number().min(1).max(10),
  auditionLink: z.string().url('Provide valid video URL').optional().or(z.literal('')),
});

export const singingTalentSchema = z.object({
  vocalGenre: z.string().min(2, 'Vocal genre is required (e.g. Carnatic, Tamil Cinema, Folk)'),
  language: z.string().min(2, 'Performance language is required (e.g. Tamil)'),
  experienceYears: z.coerce.number().min(0).max(70),
  sampleAudioLink: z.string().url('Provide valid audio link').optional().or(z.literal('')),
});

export const specialTalentSchema = z.object({
  talentType: z.string().min(2, 'Specific talent type is required (e.g. Silambam, Mimicry)'),
  description: z.string().min(10, 'Provide a description of your act').max(1000),
  safetyRequirements: z.string().max(500).optional(),
});

// Step 5: Documents
export const documentUploadSchema = z.object({
  photoUrl: z.string().min(1, 'Profile photograph is required'),
  idProofUrl: z.string().min(1, 'Identity or address proof is required'),
  guardianConsentUrl: z.string().optional(),
  auditionMediaUrl: z.string().optional(),
});

// Step 6: Declaration
export const declarationSchema = z.object({
  acceptedRules: z.literal(true, {
    errorMap: () => ({ message: 'You must accept the competition rules and regulations' }),
  }),
  privacyAccepted: z.literal(true, {
    errorMap: () => ({ message: 'You must accept the data privacy policy' }),
  }),
  accuracyConfirmed: z.literal(true, {
    errorMap: () => ({ message: 'You must confirm that all details provided are accurate' }),
  }),
});

// Full Registration Request Schema for API
export const fullRegistrationRequestSchema = z.object({
  competitionId: z.string().uuid(),
  districtId: z.string().uuid(),
  personalDetails: personalDetailsSchema,
  address: addressSchema,
  categoryCode: z.enum(['COOKING', 'DANCING', 'SINGING', 'SPECIAL']),
  categoryData: z.record(z.any()),
  documents: z.array(
    z.object({
      documentType: z.enum(['PHOTO', 'ID_PROOF', 'AUDITION_MEDIA', 'GUARDIAN_CONSENT']),
      filePath: z.string().min(1),
      fileName: z.string().optional(),
      mimeType: z.string().optional(),
      fileSizeBytes: z.number().optional(),
    })
  ).min(2, 'At least photo and ID proof must be uploaded'),
  declarations: declarationSchema,
});

// QR Check-in Schema
export const qrCheckInSchema = z.object({
  qrToken: z.string().min(1, 'QR token or contestant code is required'),
  eventId: z.string().uuid('Event ID is required'),
  notes: z.string().max(255).optional(),
});

// Scorecard Evaluation Schema
export const scorecardSubmissionSchema = z.object({
  eventId: z.string().uuid(),
  registrationId: z.string().uuid(),
  scores: z.array(
    z.object({
      criteriaId: z.string().uuid(),
      score: z.number().min(0, 'Score cannot be negative'),
    })
  ).min(1, 'At least one scoring criterion must be provided'),
  judgeComments: z.string().max(1000).optional(),
});

