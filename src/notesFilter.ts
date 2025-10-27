import { FilterResult } from './types';

// Protected class terms and proxies
const protectedTerms = [
  // Direct terms
  'race', 'ethnicity', 'color', 'religion', 'gender', 'sex', 'pregnancy', 'pregnant',
  'disability', 'disabled', 'age', 'national origin', 'citizenship', 'veteran',
  'genetic', 'marital status', 'sexual orientation', 'lgbtq', 'transgender',

  // Proxies and indirect references
  'church', 'mosque', 'synagogue', 'temple', 'worship',
  'kids', 'children', 'family', 'married', 'single', 'divorced',
  'young', 'old', 'elderly', 'millennial', 'boomer', 'gen z',
  'accent', 'english', 'native speaker',
  'male', 'female', 'woman', 'man', 'he/him', 'she/her', 'they/them',

  // Cultural/ethnic references
  'african', 'asian', 'hispanic', 'latino', 'middle eastern', 'indian',
  'chinese', 'mexican', 'arab', 'jewish', 'muslim', 'christian',

  // Appearance-related
  'attractive', 'ugly', 'weight', 'height', 'appearance', 'looks',
  'tattoo', 'piercing', 'hair', 'beard', 'dress', 'clothing'
];

// PII patterns
const piiPatterns = [
  /\b\d{3}-\d{2}-\d{4}\b/, // SSN
  /\b\d{3}\s*-?\s*\d{2}\s*-?\s*\d{4}\b/, // SSN variants
  /\b[A-Z][0-9]{7}\b/, // Passport
  /\b[A-Z]{2}\d{6,8}\b/, // Driver's license
  /\b\d{4}\s*\d{4}\s*\d{4}\s*\d{4}\b/, // Credit card
  /\b\d{3}-\d{3}-\d{4}\b/, // Phone (though this might be allowed in some contexts)
];

// Toxicity/inappropriate terms
const toxicityTerms = [
  'stupid', 'idiot', 'dumb', 'moron', 'retard',
  'crazy', 'insane', 'psycho', 'mental',
  'hate', 'suck', 'terrible', 'awful', 'horrible',
  'incompetent', 'worthless', 'useless',
  'lazy', 'slow', 'difficult', 'problem', 'trouble',
  'annoying', 'irritating', 'frustrating'
];

// Job-related positive terms that should be allowed
const allowedTerms = [
  'qualified', 'experienced', 'professional', 'skilled',
  'reliable', 'punctual', 'organized', 'detail-oriented',
  'team player', 'leadership', 'communication', 'technical',
  'certified', 'licensed', 'available', 'flexible schedule',
  'background check', 'drug test', 'reference', 'portfolio'
];

function generateSuggestions(text: string, flags: string[]): string[] {
  const suggestions: string[] = [];

  if (flags.includes('protected-class')) {
    suggestions.push('Focus on job-related qualifications and skills');
    suggestions.push('Remove references to protected characteristics');
  }

  if (flags.includes('pii')) {
    suggestions.push('Remove personal identification numbers');
    suggestions.push('Use candidate ID instead of personal information');
  }

  if (flags.includes('toxicity')) {
    suggestions.push('Use professional and objective language');
    suggestions.push('Focus on specific job-related behaviors or skills');
  }

  if (flags.includes('appearance')) {
    suggestions.push('Remove references to physical appearance');
    suggestions.push('Evaluate based on professional qualifications only');
  }

  return suggestions;
}

function redactSensitiveInfo(text: string): string {
  let redacted = text;

  // Redact PII
  piiPatterns.forEach(pattern => {
    redacted = redacted.replace(pattern, '[REDACTED]');
  });

  // Redact phone numbers more carefully
  redacted = redacted.replace(/\b\d{3}[-.]?\d{3}[-.]?\d{4}\b/g, '[PHONE]');

  // Redact email addresses
  redacted = redacted.replace(/\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b/g, '[EMAIL]');

  return redacted;
}

export function filterNotes(text: string): FilterResult {
  const flags: string[] = [];
  const textLower = text.toLowerCase();

  // Check for protected class terms
  const foundProtectedTerms = protectedTerms.filter(term => {
    // Use word boundaries for more accurate matching
    const regex = new RegExp(`\\b${term}\\b`, 'i');
    return regex.test(textLower);
  });

  if (foundProtectedTerms.length > 0) {
    flags.push('protected-class');

    // Check if it's in an allowed context
    const hasAllowedContext = allowedTerms.some(term =>
      textLower.includes(term.toLowerCase())
    );

    if (!hasAllowedContext) {
      foundProtectedTerms.forEach(term => {
        if (['race', 'ethnicity', 'religion', 'gender', 'age', 'disability'].some(
          critical => term.includes(critical)
        )) {
          flags.push('critical-protected');
        }
      });
    }
  }

  // Check for PII
  const hasPII = piiPatterns.some(pattern => pattern.test(text));
  if (hasPII) {
    flags.push('pii');
  }

  // Check for toxicity
  const foundToxicTerms = toxicityTerms.filter(term =>
    new RegExp(`\\b${term}\\b`, 'i').test(textLower)
  );

  if (foundToxicTerms.length > 0) {
    flags.push('toxicity');
  }

  // Check for appearance-related terms
  if (/\b(attractive|ugly|weight|height|appearance|looks)\b/i.test(textLower)) {
    flags.push('appearance');
  }

  // Determine status
  let status: 'allowed' | 'flagged' | 'blocked' = 'allowed';

  if (flags.includes('critical-protected') || flags.includes('pii')) {
    status = 'blocked';
  } else if (flags.length > 0) {
    status = 'flagged';
  }

  // Generate suggestions
  const suggestions = generateSuggestions(text, flags);

  // Create redacted version if needed
  const result: FilterResult = {
    status,
    flags,
    suggestions
  };

  if (status === 'blocked' || status === 'flagged') {
    result.redacted = redactSensitiveInfo(text);
  }

  return result;
}

// Lint function for real-time feedback
export function lintNotes(text: string): { warnings: string[]; errors: string[] } {
  const warnings: string[] = [];
  const errors: string[] = [];
  const textLower = text.toLowerCase();

  // Real-time checks
  protectedTerms.forEach(term => {
    if (new RegExp(`\\b${term}\\b`, 'i').test(textLower)) {
      if (['race', 'ethnicity', 'religion', 'gender', 'age'].some(
        critical => term.includes(critical)
      )) {
        errors.push(`Cannot include reference to "${term}"`);
      } else {
        warnings.push(`Avoid mentioning "${term}" - focus on job qualifications`);
      }
    }
  });

  // Check for PII patterns
  if (/\d{3}-\d{2}-\d{4}/.test(text)) {
    errors.push('Cannot include SSN or similar personal identifiers');
  }

  toxicityTerms.forEach(term => {
    if (new RegExp(`\\b${term}\\b`, 'i').test(textLower)) {
      warnings.push(`Consider more professional language instead of "${term}"`);
    }
  });

  return { warnings, errors };
}