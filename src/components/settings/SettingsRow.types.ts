import type { IconName } from '@/components/shared/Icon.types';

export interface SettingsRowProps {
  label: string;
  value?: string;
  onPress?: () => void;
  isDestructive?: boolean;
  /** Optional leading icon rendered in a tinted tile. */
  icon?: IconName;
  /** Show a trailing chevron (for navigable rows). */
  showChevron?: boolean;
}
