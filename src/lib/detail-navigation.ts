export type DetailSection = "companies" | "team" | "equipment";

export type DetailNavigationRequest = (
  section: DetailSection,
  id: number,
) => void;

export type InitialSelectionProps = {
  initialSelectedId?: number | null;
  initialSelectionNonce?: number;
  onInitialSelectionConsumed?: () => void;
};
