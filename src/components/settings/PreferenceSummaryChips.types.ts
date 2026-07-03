export interface PreferenceSummaryChipItem {
  label: string;
  emoji: string;
}

export interface PreferenceSummaryChipsProps {
  /** Current selections to display read-only. */
  items: PreferenceSummaryChipItem[];
  /** Shown when there are no items. Defaults to "None set". */
  emptyLabel?: string;
}
