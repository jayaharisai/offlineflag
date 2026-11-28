export type AuthFormState = {
  errors: Record<string, string>;
  message: string;
};

export const initialAuthFormState: AuthFormState = {
  errors: {},
  message: "",
};
