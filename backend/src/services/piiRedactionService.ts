/**
 * ServiceHub Enterprise PII Redaction & Data Sanitization Service
 * Compliance: DPDP Act 2023, GDPR, OWASP Top 10 LLM06 (Sensitive Information Disclosure)
 */

export interface IPiiDetectionResult {
  hasPii: boolean;
  redactedText: string;
  detectedTypes: string[];
  redactionCount: number;
}

export class PiiRedactionService {
  private static instance: PiiRedactionService | null = null;

  // Regex patterns for sensitive personal, financial, and regulatory identifiers
  private patterns = [
    // 1. Indian Aadhaar Number (12 digits, optional space or dash)
    {
      type: 'AADHAAR_NUMBER',
      regex: /\b[2-9]\d{3}[ -]?\d{4}[ -]?\d{4}\b/g,
      replacement: '[REDACTED_AADHAAR]',
    },
    // 2. Permanent Account Number (PAN Card: 5 letters, 4 digits, 1 letter)
    {
      type: 'PAN_CARD',
      regex: /\b[A-Z]{5}[0-9]{4}[A-Z]\b/g,
      replacement: '[REDACTED_PAN]',
    },
    // 3. Credit / Debit Payment Cards (13 to 19 digits with separators)
    {
      type: 'PAYMENT_CARD',
      regex: /\b(?:\d{4}[ -]?){3}\d{4}\b|\b(?:\d{4}[ -]?){3}\d{1,7}\b/g,
      replacement: '[REDACTED_CARD]',
    },
    // 4. Indian Mobile Numbers (10 digits starting with 6, 7, 8, 9, optional country code)
    {
      type: 'PHONE_NUMBER',
      regex: /(?:\+91[\s.-]?|91[\s.-]?|0)?[6-9]\d{9}\b/g,
      replacement: '[REDACTED_PHONE]',
    },
    // 5. Email Addresses
    {
      type: 'EMAIL_ADDRESS',
      regex: /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/g,
      replacement: '[REDACTED_EMAIL]',
    },
    // 6. Indian Financial System Code (IFSC)
    {
      type: 'IFSC_CODE',
      regex: /\b[A-Z]{4}0[A-Z0-9]{6}\b/g,
      replacement: '[REDACTED_IFSC]',
    },
    // 7. Unified Payments Interface (UPI ID)
    {
      type: 'UPI_ID',
      regex: /\b[a-zA-Z0-9._-]+@(okaxis|okhdfcbank|okicici|oksbi|paytm|ybl|apl|ibl|upi|axisbank)\b/gi,
      replacement: '[REDACTED_UPI]',
    },
    // 8. Bearer Tokens, JWTs, and API Keys
    {
      type: 'AUTH_SECRET',
      regex: /\b(?:bearer\s+[a-zA-Z0-9_\-\.]{20,}|eyJ[a-zA-Z0-9_-]{10,}\.[a-zA-Z0-9_-]{10,}\.[a-zA-Z0-9_-]{10,})\b/gi,
      replacement: '[REDACTED_SECRET]',
    },
  ];

  public static getInstance(): PiiRedactionService {
    if (!PiiRedactionService.instance) {
      PiiRedactionService.instance = new PiiRedactionService();
    }
    return PiiRedactionService.instance;
  }

  /**
   * Sanitizes and redacts all PII from input text before passing to LLM prompts
   */
  public redact(input: string): IPiiDetectionResult {
    if (!input || typeof input !== 'string') {
      return {
        hasPii: false,
        redactedText: '',
        detectedTypes: [],
        redactionCount: 0,
      };
    }

    let sanitized = input;
    const detectedSet = new Set<string>();
    let count = 0;

    for (const rule of this.patterns) {
      const matches = sanitized.match(rule.regex);
      if (matches && matches.length > 0) {
        detectedSet.add(rule.type);
        count += matches.length;
        sanitized = sanitized.replace(rule.regex, rule.replacement);
      }
    }

    return {
      hasPii: detectedSet.size > 0,
      redactedText: sanitized,
      detectedTypes: Array.from(detectedSet),
      redactionCount: count,
    };
  }

  /**
   * Quick predicate to check if text contains PII without returning redacted string
   */
  public containsPii(input: string): boolean {
    if (!input) return false;
    return this.patterns.some((rule) => rule.regex.test(input));
  }
}

export const piiRedactionService = PiiRedactionService.getInstance();
