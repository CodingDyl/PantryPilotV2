export interface SelectionChipProps {
  label: string;
  emoji: string;
  isSelected: boolean;
  onPress?: () => void;
  /**
   * Read-only display variant: removes press handling and press feedback so the
   * chip reads as a static summary token (used by PreferenceSummaryChips).
   */
  isDisplayOnly?: boolean;
}
