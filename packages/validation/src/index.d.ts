import { z } from 'zod';
export declare const phoneRegex: RegExp;
export declare const pincodeRegex: RegExp;
export declare const personalDetailsSchema: z.ZodObject<{
    fullName: z.ZodString;
    phone: z.ZodString;
    email: z.ZodUnion<[z.ZodOptional<z.ZodString>, z.ZodLiteral<"">]>;
    dateOfBirth: z.ZodEffects<z.ZodString, string, string>;
    gender: z.ZodEnum<["MALE", "FEMALE", "OTHER", "PREFER_NOT_TO_SAY"]>;
    guardianName: z.ZodOptional<z.ZodString>;
    guardianPhone: z.ZodOptional<z.ZodString>;
    guardianRelation: z.ZodOptional<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    fullName: string;
    phone: string;
    dateOfBirth: string;
    gender: "MALE" | "FEMALE" | "OTHER" | "PREFER_NOT_TO_SAY";
    email?: string | undefined;
    guardianName?: string | undefined;
    guardianPhone?: string | undefined;
    guardianRelation?: string | undefined;
}, {
    fullName: string;
    phone: string;
    dateOfBirth: string;
    gender: "MALE" | "FEMALE" | "OTHER" | "PREFER_NOT_TO_SAY";
    email?: string | undefined;
    guardianName?: string | undefined;
    guardianPhone?: string | undefined;
    guardianRelation?: string | undefined;
}>;
export declare const addressSchema: z.ZodObject<{
    districtId: z.ZodString;
    city: z.ZodString;
    addressLine1: z.ZodString;
    addressLine2: z.ZodOptional<z.ZodString>;
    pincode: z.ZodString;
}, "strip", z.ZodTypeAny, {
    districtId: string;
    city: string;
    addressLine1: string;
    pincode: string;
    addressLine2?: string | undefined;
}, {
    districtId: string;
    city: string;
    addressLine1: string;
    pincode: string;
    addressLine2?: string | undefined;
}>;
export declare const competitionSelectionSchema: z.ZodObject<{
    seasonId: z.ZodString;
    categoryId: z.ZodString;
    competitionId: z.ZodString;
    districtId: z.ZodString;
    participationType: z.ZodDefault<z.ZodEnum<["INDIVIDUAL", "GROUP"]>>;
}, "strip", z.ZodTypeAny, {
    districtId: string;
    seasonId: string;
    categoryId: string;
    competitionId: string;
    participationType: "INDIVIDUAL" | "GROUP";
}, {
    districtId: string;
    seasonId: string;
    categoryId: string;
    competitionId: string;
    participationType?: "INDIVIDUAL" | "GROUP" | undefined;
}>;
export declare const cookingTalentSchema: z.ZodObject<{
    specialization: z.ZodString;
    experienceYears: z.ZodNumber;
    signatureDish: z.ZodString;
    recipeSummary: z.ZodString;
    allergyDeclaration: z.ZodOptional<z.ZodString>;
    workstationNeeds: z.ZodOptional<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    specialization: string;
    experienceYears: number;
    signatureDish: string;
    recipeSummary: string;
    allergyDeclaration?: string | undefined;
    workstationNeeds?: string | undefined;
}, {
    specialization: string;
    experienceYears: number;
    signatureDish: string;
    recipeSummary: string;
    allergyDeclaration?: string | undefined;
    workstationNeeds?: string | undefined;
}>;
export declare const dancingTalentSchema: z.ZodObject<{
    danceStyle: z.ZodString;
    experienceYears: z.ZodNumber;
    performanceType: z.ZodEnum<["SOLO", "DUO", "TROUPE"]>;
    trackDurationMinutes: z.ZodNumber;
    auditionLink: z.ZodUnion<[z.ZodOptional<z.ZodString>, z.ZodLiteral<"">]>;
}, "strip", z.ZodTypeAny, {
    experienceYears: number;
    danceStyle: string;
    performanceType: "SOLO" | "DUO" | "TROUPE";
    trackDurationMinutes: number;
    auditionLink?: string | undefined;
}, {
    experienceYears: number;
    danceStyle: string;
    performanceType: "SOLO" | "DUO" | "TROUPE";
    trackDurationMinutes: number;
    auditionLink?: string | undefined;
}>;
export declare const singingTalentSchema: z.ZodObject<{
    vocalGenre: z.ZodString;
    language: z.ZodString;
    experienceYears: z.ZodNumber;
    sampleAudioLink: z.ZodUnion<[z.ZodOptional<z.ZodString>, z.ZodLiteral<"">]>;
}, "strip", z.ZodTypeAny, {
    experienceYears: number;
    vocalGenre: string;
    language: string;
    sampleAudioLink?: string | undefined;
}, {
    experienceYears: number;
    vocalGenre: string;
    language: string;
    sampleAudioLink?: string | undefined;
}>;
export declare const specialTalentSchema: z.ZodObject<{
    talentType: z.ZodString;
    description: z.ZodString;
    safetyRequirements: z.ZodOptional<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    talentType: string;
    description: string;
    safetyRequirements?: string | undefined;
}, {
    talentType: string;
    description: string;
    safetyRequirements?: string | undefined;
}>;
export declare const documentUploadSchema: z.ZodObject<{
    photoUrl: z.ZodString;
    idProofUrl: z.ZodString;
    guardianConsentUrl: z.ZodOptional<z.ZodString>;
    auditionMediaUrl: z.ZodOptional<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    photoUrl: string;
    idProofUrl: string;
    guardianConsentUrl?: string | undefined;
    auditionMediaUrl?: string | undefined;
}, {
    photoUrl: string;
    idProofUrl: string;
    guardianConsentUrl?: string | undefined;
    auditionMediaUrl?: string | undefined;
}>;
export declare const declarationSchema: z.ZodObject<{
    acceptedRules: z.ZodLiteral<true>;
    privacyAccepted: z.ZodLiteral<true>;
    accuracyConfirmed: z.ZodLiteral<true>;
}, "strip", z.ZodTypeAny, {
    acceptedRules: true;
    privacyAccepted: true;
    accuracyConfirmed: true;
}, {
    acceptedRules: true;
    privacyAccepted: true;
    accuracyConfirmed: true;
}>;
export declare const fullRegistrationRequestSchema: z.ZodObject<{
    competitionId: z.ZodString;
    districtId: z.ZodString;
    personalDetails: z.ZodObject<{
        fullName: z.ZodString;
        phone: z.ZodString;
        email: z.ZodUnion<[z.ZodOptional<z.ZodString>, z.ZodLiteral<"">]>;
        dateOfBirth: z.ZodEffects<z.ZodString, string, string>;
        gender: z.ZodEnum<["MALE", "FEMALE", "OTHER", "PREFER_NOT_TO_SAY"]>;
        guardianName: z.ZodOptional<z.ZodString>;
        guardianPhone: z.ZodOptional<z.ZodString>;
        guardianRelation: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
        fullName: string;
        phone: string;
        dateOfBirth: string;
        gender: "MALE" | "FEMALE" | "OTHER" | "PREFER_NOT_TO_SAY";
        email?: string | undefined;
        guardianName?: string | undefined;
        guardianPhone?: string | undefined;
        guardianRelation?: string | undefined;
    }, {
        fullName: string;
        phone: string;
        dateOfBirth: string;
        gender: "MALE" | "FEMALE" | "OTHER" | "PREFER_NOT_TO_SAY";
        email?: string | undefined;
        guardianName?: string | undefined;
        guardianPhone?: string | undefined;
        guardianRelation?: string | undefined;
    }>;
    address: z.ZodObject<{
        districtId: z.ZodString;
        city: z.ZodString;
        addressLine1: z.ZodString;
        addressLine2: z.ZodOptional<z.ZodString>;
        pincode: z.ZodString;
    }, "strip", z.ZodTypeAny, {
        districtId: string;
        city: string;
        addressLine1: string;
        pincode: string;
        addressLine2?: string | undefined;
    }, {
        districtId: string;
        city: string;
        addressLine1: string;
        pincode: string;
        addressLine2?: string | undefined;
    }>;
    categoryCode: z.ZodEnum<["COOKING", "DANCING", "SINGING", "SPECIAL"]>;
    categoryData: z.ZodRecord<z.ZodString, z.ZodAny>;
    documents: z.ZodArray<z.ZodObject<{
        documentType: z.ZodEnum<["PHOTO", "ID_PROOF", "AUDITION_MEDIA", "GUARDIAN_CONSENT"]>;
        filePath: z.ZodString;
        fileName: z.ZodOptional<z.ZodString>;
        mimeType: z.ZodOptional<z.ZodString>;
        fileSizeBytes: z.ZodOptional<z.ZodNumber>;
    }, "strip", z.ZodTypeAny, {
        documentType: "PHOTO" | "ID_PROOF" | "AUDITION_MEDIA" | "GUARDIAN_CONSENT";
        filePath: string;
        fileName?: string | undefined;
        mimeType?: string | undefined;
        fileSizeBytes?: number | undefined;
    }, {
        documentType: "PHOTO" | "ID_PROOF" | "AUDITION_MEDIA" | "GUARDIAN_CONSENT";
        filePath: string;
        fileName?: string | undefined;
        mimeType?: string | undefined;
        fileSizeBytes?: number | undefined;
    }>, "many">;
    declarations: z.ZodObject<{
        acceptedRules: z.ZodLiteral<true>;
        privacyAccepted: z.ZodLiteral<true>;
        accuracyConfirmed: z.ZodLiteral<true>;
    }, "strip", z.ZodTypeAny, {
        acceptedRules: true;
        privacyAccepted: true;
        accuracyConfirmed: true;
    }, {
        acceptedRules: true;
        privacyAccepted: true;
        accuracyConfirmed: true;
    }>;
}, "strip", z.ZodTypeAny, {
    districtId: string;
    competitionId: string;
    personalDetails: {
        fullName: string;
        phone: string;
        dateOfBirth: string;
        gender: "MALE" | "FEMALE" | "OTHER" | "PREFER_NOT_TO_SAY";
        email?: string | undefined;
        guardianName?: string | undefined;
        guardianPhone?: string | undefined;
        guardianRelation?: string | undefined;
    };
    address: {
        districtId: string;
        city: string;
        addressLine1: string;
        pincode: string;
        addressLine2?: string | undefined;
    };
    categoryCode: "COOKING" | "DANCING" | "SINGING" | "SPECIAL";
    categoryData: Record<string, any>;
    documents: {
        documentType: "PHOTO" | "ID_PROOF" | "AUDITION_MEDIA" | "GUARDIAN_CONSENT";
        filePath: string;
        fileName?: string | undefined;
        mimeType?: string | undefined;
        fileSizeBytes?: number | undefined;
    }[];
    declarations: {
        acceptedRules: true;
        privacyAccepted: true;
        accuracyConfirmed: true;
    };
}, {
    districtId: string;
    competitionId: string;
    personalDetails: {
        fullName: string;
        phone: string;
        dateOfBirth: string;
        gender: "MALE" | "FEMALE" | "OTHER" | "PREFER_NOT_TO_SAY";
        email?: string | undefined;
        guardianName?: string | undefined;
        guardianPhone?: string | undefined;
        guardianRelation?: string | undefined;
    };
    address: {
        districtId: string;
        city: string;
        addressLine1: string;
        pincode: string;
        addressLine2?: string | undefined;
    };
    categoryCode: "COOKING" | "DANCING" | "SINGING" | "SPECIAL";
    categoryData: Record<string, any>;
    documents: {
        documentType: "PHOTO" | "ID_PROOF" | "AUDITION_MEDIA" | "GUARDIAN_CONSENT";
        filePath: string;
        fileName?: string | undefined;
        mimeType?: string | undefined;
        fileSizeBytes?: number | undefined;
    }[];
    declarations: {
        acceptedRules: true;
        privacyAccepted: true;
        accuracyConfirmed: true;
    };
}>;
export declare const qrCheckInSchema: z.ZodObject<{
    qrToken: z.ZodString;
    eventId: z.ZodString;
    notes: z.ZodOptional<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    qrToken: string;
    eventId: string;
    notes?: string | undefined;
}, {
    qrToken: string;
    eventId: string;
    notes?: string | undefined;
}>;
export declare const scorecardSubmissionSchema: z.ZodObject<{
    eventId: z.ZodString;
    registrationId: z.ZodString;
    scores: z.ZodArray<z.ZodObject<{
        criteriaId: z.ZodString;
        score: z.ZodNumber;
    }, "strip", z.ZodTypeAny, {
        criteriaId: string;
        score: number;
    }, {
        criteriaId: string;
        score: number;
    }>, "many">;
    judgeComments: z.ZodOptional<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    eventId: string;
    registrationId: string;
    scores: {
        criteriaId: string;
        score: number;
    }[];
    judgeComments?: string | undefined;
}, {
    eventId: string;
    registrationId: string;
    scores: {
        criteriaId: string;
        score: number;
    }[];
    judgeComments?: string | undefined;
}>;
