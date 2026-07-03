import type { IconName } from '@/components/shared/Icon.types';

export interface SettingsNavigationRowProps {
  /** SVG icon name from the shared Icon set — never emoji. */
  icon: IconName;
  /** Row label, e.g. "Dietary". */
  label: string;
  /** Current value summary, e.g. "Halaal, Dairy Free". Truncated to one line. */
  value?: string;
  onPress: () => void;
}
