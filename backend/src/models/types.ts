export interface JsonTransformDoc extends Record<string, unknown> {
  id?: string;
  _id?: { toString(): string } | unknown;
  __v?: unknown;
  passwordHash?: unknown;
  passwordResetToken?: unknown;
  passwordResetExpires?: unknown;
  emailVerificationToken?: unknown;
  aadhaar?: unknown;
  pan?: unknown;
  kycDocuments?: unknown;
  avatarUrl?: string;
  coverImageUrl?: string;
}
