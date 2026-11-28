/**
 * What a form Server Action returns to its form. It lives apart from the server helpers so client
 * components can import it without pulling in server-only code.
 */
export type FormActionState = {
  /** Messages for single fields, keyed by field name. */
  errors: Record<string, string>;
  /** A message for the whole form; empty when there is nothing to say. */
  message: string;
  /** Set after the item was saved or deleted. */
  savedId?: string;
};

export const initialFormActionState: FormActionState = { errors: {}, message: "" };

export type FormAction = (previous: FormActionState, formData: FormData) => Promise<FormActionState>;
