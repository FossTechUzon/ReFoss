export interface StatusBadgeProps {
  active: boolean;
  activeLabel?: string;
  inactiveLabel?: string;
}

export function StatusBadge({
  active,
  activeLabel = "Active",
  inactiveLabel = "Inactive",
}: StatusBadgeProps) {
  return (
    <span className={`badge ${active ? "badge-active" : "badge-inactive"}`}>
      {active ? activeLabel : inactiveLabel}
    </span>
  );
}
