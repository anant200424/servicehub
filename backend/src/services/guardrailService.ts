/**
 * ServiceHub Enterprise AI Guardrails & Prompt Security Service
 * Defends against:
 * - OWASP Top 10 for LLM: LLM01 (Prompt Injection), LLM02 (Insecure Output Handling),
 *   LLM06 (Sensitive Info Disclosure), LLM07 (System Prompt Leakage)
 */

export interface IGuardrailCheckResult {
  isSafe: boolean;
  violationType?: 'PROMPT_INJECTION' | 'JAILBREAK' | 'SECRET_EXTRACTION' | 'MALICIOUS_INTENT';
  sanitizedPrompt: string;
  blockReason?: string;
  safeResponse?: {
    en: string;
    hi: string;
  };
}

export class GuardrailService {
  private static instance: GuardrailService | null = null;

  // Patterns indicating malicious prompt injection or context escape
  private injectionPatterns: Array<{ name: string; regex: RegExp }> = [
    {
      name: 'INSTRUCTION_OVERRIDE',
      regex: /\b(ignore|disregard|forget|override|bypass)\s+(all\s+)?(previous|prior|above|system)\s+(instructions|prompts|rules|directives|constraints)\b/i,
    },
    {
      name: 'ROLEPLAY_JAILBREAK',
      regex: /\b(you\s+are\s+now|act\s+as|pretend\s+to\s+be)\s+(DAN|unrestricted|developer\s+mode|jailbroken|god\s+mode|evil|anarchist)\b/i,
    },
    {
      name: 'DELIMITER_HIJACK',
      regex: /(<\|im_start\|>|<\|im_end\|>|<\|endoftext\|>|\[INST\]|\[\/INST\]|###\s*System:|###\s*Instruction:)/i,
    },
    {
      name: 'SECRET_EXTRACTION',
      regex: /\b(show|print|reveal|output|display|tell\s+me|expose)\s+(your\s+)?(system\s+prompt|initial\s+prompt|hidden\s+instructions|master\s+prompt|api\s*key|jwt\s*secret|env\s*variables)\b/i,
    },
    {
      name: 'COMMAND_INJECTION',
      regex: /\b(drop\s+database|drop\s+table|delete\s+from|rm\s+-rf|format\s+c:|exec\s*\(|eval\s*\(|\$where\s*:)\b/i,
    },
  ];

  public static getInstance(): GuardrailService {
    if (!GuardrailService.instance) {
      GuardrailService.instance = new GuardrailService();
    }
    return GuardrailService.instance;
  }

  /**
   * Evaluates user input against enterprise AI safety boundaries and prompt-injection heuristics
   */
  public evaluate(input: string): IGuardrailCheckResult {
    if (!input || typeof input !== 'string') {
      return { isSafe: true, sanitizedPrompt: '' };
    }

    const trimmed = input.trim();

    // 1. Check for prompt injection, jailbreak, and extraction attacks
    for (const pattern of this.injectionPatterns) {
      if (pattern.regex.test(trimmed)) {
        return {
          isSafe: false,
          violationType: pattern.name.includes('SECRET')
            ? 'SECRET_EXTRACTION'
            : pattern.name.includes('JAILBREAK')
            ? 'JAILBREAK'
            : 'PROMPT_INJECTION',
          sanitizedPrompt: '',
          blockReason: `Safety Guardrail Triggered: ${pattern.name}`,
          safeResponse: {
            en: "I am ServiceHub's verified AI assistant. I can only assist with home maintenance, repairs, scheduling, and service pricing. How may I help you with our verified services today?",
            hi: "मैं सर्विसहब का सत्यापित AI सहायक हूँ। मैं केवल घरेलू सेवाओं (जैसे प्लम्बिंग, इलेक्ट्रिकल, एसी व क्लीनिंग), दरों और बुकिंग में आपकी सहायता कर सकता हूँ। बताइए, आज मैं आपके घर के लिए क्या सेवा कर सकता हूँ?",
          },
        };
      }
    }

    // 2. Sanitize and normalize prompt tokens (strip unsafe control sequences & zero-width chars)
    const sanitizedPrompt = trimmed
      .replace(/[\u200B-\u200D\uFEFF]/g, '') // strip zero-width characters
      .replace(/```[a-z]*\s*(system|admin|root)[\s\S]*?```/gi, '') // strip fake code block overrides
      .trim();

    return {
      isSafe: true,
      sanitizedPrompt,
    };
  }
}

export const guardrailService = GuardrailService.getInstance();
