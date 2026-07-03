import type { IconName } from '@/components/shared/Icon.types';

export interface PrimaryButtonProps {
  label: string;
  onPress: () => void;
  isLoading?: boolean;
  isDisabled?: boolean;
  /** Optional leading icon. */
  icon?: IconName;
  /** 'primary' = filled green (default), 'accent' = filled terracotta. */
  variant?: 'primary' | 'accent';
}
