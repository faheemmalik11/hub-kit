export interface FilterGroupLabels {
  apply: string;
  reset: string;
  /** Only shown when the caller passes onDiscard to FilterFieldsGroup. */
  discard?: string;
}

export const englishFilterGroupLabels: FilterGroupLabels = {
  apply: "Apply",
  reset: "Reset",
  discard: "Discard",
};
