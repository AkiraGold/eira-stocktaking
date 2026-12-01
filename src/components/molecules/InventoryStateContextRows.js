import { ContextRow } from "@/components/molecules/ContextMenu";
import {
  INVENTORY_STATES,
  INVENTORY_STATE_META,
  shouldShowMarkFoundAction,
  shouldShowMarkNotFoundAction,
} from "@/utils/inventoryStates";

export function buildInventoryStateContextRows({
  state,
  onMarkFound,
  onMarkNotFound,
}) {
  const rows = [];
  if (shouldShowMarkFoundAction(state)) {
    const meta = INVENTORY_STATE_META[INVENTORY_STATES.FOUND];
    rows.push(
      <ContextRow
        key="mark-found"
        icon={meta.icon}
        label={meta.label}
        action={onMarkFound}
        color={meta.color}
      />
    );
  }
  if (shouldShowMarkNotFoundAction(state)) {
    const meta = INVENTORY_STATE_META[INVENTORY_STATES.NOT_FOUND];
    rows.push(
      <ContextRow
        key="mark-not-found"
        icon={meta.icon}
        label={meta.label}
        action={onMarkNotFound}
        color={meta.color}
      />
    );
  }
  return rows;
}
