export interface ContactInput {
  name: string;
  email: string;
  subject: string;
  message: string;
}

export type ContactErrors = Partial<Record<keyof ContactInput, string>>;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
// strip control characters (blocks header injection) but keep newlines for the message
// eslint-disable-next-line no-control-regex
const CONTROL = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g;

const clean = (v: unknown, multiline = false): string => {
  const s = typeof v === "string" ? v.replace(CONTROL, "").trim() : "";
  return multiline ? s : s.replace(/[\r\n]+/g, " ");
};

export const LIMITS = {
  name: [2, 80],
  subject: [3, 120],
  message: [10, 3000],
  email: [5, 254],
} as const;

/** Shared by the client form and the API route so both enforce the same rules. */
export function validateContact(input: Partial<Record<keyof ContactInput, unknown>>): {
  valid: boolean;
  errors: ContactErrors;
  values: ContactInput;
} {
  const values: ContactInput = {
    name: clean(input.name),
    email: clean(input.email),
    subject: clean(input.subject),
    message: clean(input.message, true),
  };
  const errors: ContactErrors = {};

  if (values.name.length < LIMITS.name[0]) errors.name = "Please enter your name.";
  else if (values.name.length > LIMITS.name[1]) errors.name = `Name must be ${LIMITS.name[1]} characters or fewer.`;

  if (!EMAIL_RE.test(values.email) || values.email.length > LIMITS.email[1])
    errors.email = "Please enter a valid email address.";

  if (values.subject.length < LIMITS.subject[0]) errors.subject = "Please add a short subject.";
  else if (values.subject.length > LIMITS.subject[1])
    errors.subject = `Subject must be ${LIMITS.subject[1]} characters or fewer.`;

  if (values.message.length < LIMITS.message[0])
    errors.message = `Please write at least ${LIMITS.message[0]} characters.`;
  else if (values.message.length > LIMITS.message[1])
    errors.message = `Message must be ${LIMITS.message[1]} characters or fewer.`;

  return { valid: Object.keys(errors).length === 0, errors, values };
}
