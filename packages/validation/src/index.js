"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.scorecardSubmissionSchema = exports.qrCheckInSchema = exports.fullRegistrationRequestSchema = exports.declarationSchema = exports.documentUploadSchema = exports.specialTalentSchema = exports.singingTalentSchema = exports.dancingTalentSchema = exports.cookingTalentSchema = exports.competitionSelectionSchema = exports.addressSchema = exports.personalDetailsSchema = exports.pincodeRegex = exports.phoneRegex = void 0;
const zod_1 = require("zod");
// Phone regex for Indian mobile numbers (+91 optional, 10 digits starting with 6-9)
exports.phoneRegex = /^(?:\+91|91)?[6-9]\d{9}$/;
exports.pincodeRegex = /^[1-9][0-9]{5}$/;
// Step 1: Personal Details
exports.personalDetailsSchema = zod_1.z.object({
    fullName: zod_1.z.string().min(3, 'Full name must be at least 3 characters').max(150),
    phone: zod_1.z.string().regex(exports.phoneRegex, 'Enter a valid 10-digit Indian mobile number'),
    email: zod_1.z.string().email('Enter a valid email address').optional().or(zod_1.z.literal('')),
    dateOfBirth: zod_1.z.string().refine((val) => {
        const dob = new Date(val);
        const age = (Date.now() - dob.getTime()) / (365.25 * 24 * 60 * 60 * 1000);
        return age >= 8 && age <= 100;
    }, 'Contestant age must be between 8 and 100 years'),
    gender: zod_1.z.enum(['MALE', 'FEMALE', 'OTHER', 'PREFER_NOT_TO_SAY']),
    guardianName: zod_1.z.string().optional(),
    guardianPhone: zod_1.z.string().optional(),
    guardianRelation: zod_1.z.string().optional(),
});
// Step 2: Address
exports.addressSchema = zod_1.z.object({
    districtId: zod_1.z.string().uuid('Please select a valid Tamil Nadu district'),
    city: zod_1.z.string().min(2, 'City/Town is required').max(100),
    addressLine1: zod_1.z.string().min(5, 'Full street address is required').max(255),
    addressLine2: zod_1.z.string().max(255).optional(),
    pincode: zod_1.z.string().regex(exports.pincodeRegex, 'Enter a valid 6-digit Indian PIN code'),
});
// Step 3: Competition Selection
exports.competitionSelectionSchema = zod_1.z.object({
    seasonId: zod_1.z.string().uuid('Select season'),
    categoryId: zod_1.z.string().uuid('Select talent category'),
    competitionId: zod_1.z.string().uuid('Select competition'),
    districtId: zod_1.z.string().uuid('Select competition district'),
    participationType: zod_1.z.enum(['INDIVIDUAL', 'GROUP']).default('INDIVIDUAL'),
});
// Step 4: Category Specific Data
exports.cookingTalentSchema = zod_1.z.object({
    specialization: zod_1.z.string().min(2, 'Cooking specialization is required (e.g. Traditional Chettinad, Bakery)'),
    experienceYears: zod_1.z.coerce.number().min(0, 'Experience must be 0 or more').max(70),
    signatureDish: zod_1.z.string().min(3, 'Signature dish name is required'),
    recipeSummary: zod_1.z.string().min(10, 'Provide a brief summary of preparation/recipe').max(1000),
    allergyDeclaration: zod_1.z.string().max(300).optional(),
    workstationNeeds: zod_1.z.string().max(300).optional(),
});
exports.dancingTalentSchema = zod_1.z.object({
    danceStyle: zod_1.z.string().min(2, 'Dance style is required (e.g. Classical Bharatanatyam, Folk, Hip-hop)'),
    experienceYears: zod_1.z.coerce.number().min(0).max(70),
    performanceType: zod_1.z.enum(['SOLO', 'DUO', 'TROUPE']),
    trackDurationMinutes: zod_1.z.coerce.number().min(1).max(10),
    auditionLink: zod_1.z.string().url('Provide valid video URL').optional().or(zod_1.z.literal('')),
});
exports.singingTalentSchema = zod_1.z.object({
    vocalGenre: zod_1.z.string().min(2, 'Vocal genre is required (e.g. Carnatic, Tamil Cinema, Folk)'),
    language: zod_1.z.string().min(2, 'Performance language is required (e.g. Tamil)'),
    experienceYears: zod_1.z.coerce.number().min(0).max(70),
    sampleAudioLink: zod_1.z.string().url('Provide valid audio link').optional().or(zod_1.z.literal('')),
});
exports.specialTalentSchema = zod_1.z.object({
    talentType: zod_1.z.string().min(2, 'Specific talent type is required (e.g. Silambam, Mimicry)'),
    description: zod_1.z.string().min(10, 'Provide a description of your act').max(1000),
    safetyRequirements: zod_1.z.string().max(500).optional(),
});
// Step 5: Documents
exports.documentUploadSchema = zod_1.z.object({
    photoUrl: zod_1.z.string().min(1, 'Profile photograph is required'),
    idProofUrl: zod_1.z.string().min(1, 'Identity or address proof is required'),
    guardianConsentUrl: zod_1.z.string().optional(),
    auditionMediaUrl: zod_1.z.string().optional(),
});
// Step 6: Declaration
exports.declarationSchema = zod_1.z.object({
    acceptedRules: zod_1.z.literal(true, {
        errorMap: () => ({ message: 'You must accept the competition rules and regulations' }),
    }),
    privacyAccepted: zod_1.z.literal(true, {
        errorMap: () => ({ message: 'You must accept the data privacy policy' }),
    }),
    accuracyConfirmed: zod_1.z.literal(true, {
        errorMap: () => ({ message: 'You must confirm that all details provided are accurate' }),
    }),
});
// Full Registration Request Schema for API
exports.fullRegistrationRequestSchema = zod_1.z.object({
    competitionId: zod_1.z.string().uuid(),
    districtId: zod_1.z.string().uuid(),
    personalDetails: exports.personalDetailsSchema,
    address: exports.addressSchema,
    categoryCode: zod_1.z.enum(['COOKING', 'DANCING', 'SINGING', 'SPECIAL']),
    categoryData: zod_1.z.record(zod_1.z.any()),
    documents: zod_1.z.array(zod_1.z.object({
        documentType: zod_1.z.enum(['PHOTO', 'ID_PROOF', 'AUDITION_MEDIA', 'GUARDIAN_CONSENT']),
        filePath: zod_1.z.string().min(1),
        fileName: zod_1.z.string().optional(),
        mimeType: zod_1.z.string().optional(),
        fileSizeBytes: zod_1.z.number().optional(),
    })).min(2, 'At least photo and ID proof must be uploaded'),
    declarations: exports.declarationSchema,
});
// QR Check-in Schema
exports.qrCheckInSchema = zod_1.z.object({
    qrToken: zod_1.z.string().min(1, 'QR token or contestant code is required'),
    eventId: zod_1.z.string().uuid('Event ID is required'),
    notes: zod_1.z.string().max(255).optional(),
});
// Scorecard Evaluation Schema
exports.scorecardSubmissionSchema = zod_1.z.object({
    eventId: zod_1.z.string().uuid(),
    registrationId: zod_1.z.string().uuid(),
    scores: zod_1.z.array(zod_1.z.object({
        criteriaId: zod_1.z.string().uuid(),
        score: zod_1.z.number().min(0, 'Score cannot be negative'),
    })).min(1, 'At least one scoring criterion must be provided'),
    judgeComments: zod_1.z.string().max(1000).optional(),
});
