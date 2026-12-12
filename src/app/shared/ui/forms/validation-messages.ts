export const VALIDATION_MESSAGES: Record<string, string> = {
  required: 'This field is required.',
  email: 'Enter a valid email address.',
  minlength: 'Enter more characters.',
  maxlength: 'Enter fewer characters.',
  min: 'Enter a larger value.',
  max: 'Enter a smaller value.',
  pattern: 'Use the requested format.',
};

export const validationMessage = (key: string): string => VALIDATION_MESSAGES[key] ?? 'Check this value.';
