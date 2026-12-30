import { memo } from "react";

/**
 * Memoized single routine cell so editing one slot re-renders only that cell.
 * Supports click-to-edit, HTML5 drag-and-drop swap on desktop, and tap-to-swap on mobile.
 */
function RoutineGridCellComponent({
  day,
  periodKey,
  slot,
  showTeacher = true,
  showRoom = false,
  subjectFontSize = 13,
  teacherFontSize = 11,
  roomFontSize = 10,
  isSwapSource = false,
  isSwapMode = false,
  isMinimalBw = false,
  stripeBg = "#ffffff",
  onCellClick,
  onDragStartSlot,
  onDropSlot,
}) {
  const hasContent = Boolean(slot && (slot.subject || slot.teacher || slot.room));
  const bg =
    !isMinimalBw && slot?.colorTag
      ? slot.colorTag
      : stripeBg;

  return (
    <td
      draggable={hasContent}
      onDragStart={(e) => {
        if (!hasContent) {
          e.preventDefault();
          return;
        }
        e.dataTransfer.effectAllowed = "move";
        e.dataTransfer.setData("text/plain", `${day}:${periodKey}`);
        onDragStartSlot(day, periodKey);
      }}
      onDragOver={(e) => {
        e.preventDefault();
        e.dataTransfer.dropEffect = "move";
      }}
      onDrop={(e) => {
        e.preventDefault();
        onDropSlot(day, periodKey);
      }}
      onClick={() => onCellClick(day, periodKey)}
      title={
        isSwapMode
          ? isSwapSource
            ? "বাতিল করতে আবার ক্লিক করুন"
            : "এখানে অদল-বদল করতে ক্লিক করুন"
          : "এডিট করতে ক্লিক করুন (অদল-বদল করতে টেনে নিন)"
      }
      style={{
        border: isSwapSource
          ? "2px dashed #6d28d9"
          : "1px solid var(--rt-border)",
        backgroundColor: isSwapSource ? "#f5f3ff" : bg,
        padding: "6px 6px",
        textAlign: "center",
        verticalAlign: "middle",
        cursor: isSwapMode ? "copy" : "pointer",
        minHeight: "52px",
        WebkitPrintColorAdjust: "exact",
        printColorAdjust: "exact",
      }}
      className="group/rcell transition-colors hover:brightness-95 align-middle"
    >
      {hasContent ? (
        <div className="space-y-0.5 leading-snug select-none">
          {slot.subject && (
            <div
              className="font-medium text-slate-900 break-words"
              style={{ fontSize: `${subjectFontSize}px` }}
            >
              {slot.subject}
            </div>
          )}
          {showTeacher && slot.teacher && (
            <div
              className="font-normal text-slate-600 break-words"
              style={{ fontSize: `${teacherFontSize}px` }}
            >
              {slot.teacher}
            </div>
          )}
          {showRoom && slot.room && (
            <div
              className="font-normal text-slate-500"
              style={{ fontSize: `${roomFontSize}px` }}
            >
              রুম: {slot.room}
            </div>
          )}
        </div>
      ) : (
        <span
          data-routine-screen-only="true"
          className="text-[11px] font-normal text-slate-300 opacity-0 group-hover/rcell:opacity-100 transition-opacity print:hidden select-none"
        >
          + যোগ করুন
        </span>
      )}
    </td>
  );
}

const RoutineGridCell = memo(RoutineGridCellComponent);
export default RoutineGridCell;
