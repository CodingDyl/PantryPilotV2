export interface PasswordStrengthIndicatorProps {
  password: string;
}

export interface PasswordRule {
  label: string;
  test: (pw: string) => boolean;
}
