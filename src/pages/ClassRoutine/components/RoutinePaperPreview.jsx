import { resolveImageUrl } from "@/lib/imageUtils";
import { forwardRef, useMemo } from "react";
import {
  DAY_LABEL_MAP,
  getTemplateCssVars,
} from "../constants/routineTemplates";
import RoutineGridCell from "./RoutineGridCell";

const PAPER_PX = {
  A4: { w: 794, h: 1123 },
  Legal: { w: 816, h: 1344 },
  Letter: { w: 816, h: 1056 },
};

/**
 * Print/export-ready A4/Legal/Letter class routine paper preview.
 * Uses pure CSS custom properties for instant template switching.
 */
const RoutinePaperPreview = forwardRef(function RoutinePaperPreview(
  { routine, slotMap, swapSource, onCellClick, onDragStartSlot, onDropSlot },
  ref,
) {
  const design = routine?.design || {};
  const templateId = design.templateId || "modern";
  const orientation = design.orientation || "landscape";
  const layoutMode = design.layoutMode || "days-as-rows";
  const isPeriodsAsRows = layoutMode === "periods-as-rows";
  const paperSize = design.paperSize || "A4";
  const accentColor = design.accentColor || "#6d28d9";
  const fontFamily = design.fontFamily || "SolaimanLipi";
  const fontSize = Number(design.fontSize || 13);
  const headerFontSize = Number(
    design.headerFontSize ?? Math.max(20, fontSize + 9),
  );
  const addressFontSize = Number(
    design.addressFontSize ?? Math.max(11, fontSize - 1),
  );
  const titleFontSize = Number(
    design.titleFontSize ?? Math.max(14, fontSize + 3),
  );
  const subtitleFontSize = Number(
    design.subtitleFontSize ?? Math.max(11, fontSize - 1),
  );
  const metaFontSize = Number(design.metaFontSize ?? Math.max(12, fontSize));
  const tableHeaderFontSize = Number(design.tableHeaderFontSize ?? fontSize);
  const timeFontSize = Number(
    design.timeFontSize ?? Math.max(9.5, fontSize - 2.5),
  );
  const dayFontSize = Number(design.dayFontSize ?? fontSize);
  const subjectFontSize = Number(design.subjectFontSize ?? fontSize);
  const teacherFontSize = Number(
    design.teacherFontSize ?? Math.max(9, fontSize - 2),
  );
  const roomFontSize = Number(design.roomFontSize ?? Math.max(9, fontSize - 3));
  const breakFontSize = Number(
    design.breakFontSize ?? Math.max(11, fontSize - 0.5),
  );
  const footerFontSize = Number(
    design.footerFontSize ?? Math.max(11, fontSize - 1),
  );
  const headerBold = typeof design.headerBold === "boolean" ? design.headerBold : true;
  const addressBold = typeof design.addressBold === "boolean" ? design.addressBold : false;
  const titleBold = typeof design.titleBold === "boolean" ? design.titleBold : true;
  const subtitleBold = typeof design.subtitleBold === "boolean" ? design.subtitleBold : false;
  const metaBold = typeof design.metaBold === "boolean" ? design.metaBold : false;
  const tableHeaderBold = typeof design.tableHeaderBold === "boolean" ? design.tableHeaderBold : true;
  const timeBold = typeof design.timeBold === "boolean" ? design.timeBold : false;
  const dayBold = typeof design.dayBold === "boolean" ? design.dayBold : true;
  const subjectBold = typeof design.subjectBold === "boolean" ? design.subjectBold : true;
  const teacherBold = typeof design.teacherBold === "boolean" ? design.teacherBold : false;
  const roomBold = typeof design.roomBold === "boolean" ? design.roomBold : false;
  const breakBold = typeof design.breakBold === "boolean" ? design.breakBold : true;
  const footerBold = typeof design.footerBold === "boolean" ? design.footerBold : false;
  const isMinimalBw = templateId === "minimal-bw";
  const isBanner = templateId === "banner";

  const cssVars = useMemo(
    () => getTemplateCssVars(templateId, accentColor),
    [templateId, accentColor],
  );

  const baseDim = PAPER_PX[paperSize] || PAPER_PX.A4;
  const pageWidth = orientation === "portrait" ? baseDim.w : baseDim.h;
  const days = Array.isArray(routine?.workingDays) ? routine.workingDays : [];
  const periods = Array.isArray(routine?.periods) ? routine.periods : [];
  const resolvedLogo = routine?.logoUrl ? resolveImageUrl(routine.logoUrl) : "";

  const metaChips = [
    routine?.className && `শ্রেণি: ${routine.className}`,
    routine?.section && `শাখা: ${routine.section}`,
    routine?.shift && `শিফট: ${routine.shift}`,
    routine?.academicYear && `শিক্ষাবর্ষ: ${routine.academicYear}`,
  ].filter(Boolean);

  return (
    <div
      id="class-routine-printable"
      ref={ref}
      style={{
        ...cssVars,
        width: `${pageWidth}px`,
        minHeight: orientation === "portrait" ? `${baseDim.h - 20}px` : "560px",
        backgroundColor: "var(--rt-bg)",
        fontFamily: `'${fontFamily}', 'SolaimanLipi', 'Kalpurush', sans-serif`,
        fontSize: `${fontSize}px`,
        padding: "28px 30px",
        boxSizing: "border-box",
        color: "#0f172a",
      }}
      className="mx-auto border border-slate-200/80 print:border-none print:m-0 flex flex-col justify-between"
    >
      <div className="space-y-4">
        {/* Header */}
        <div
          style={{
            backgroundColor: "var(--rt-header-bg)",
            color: "var(--rt-header-text)",
            borderBottom: isBanner ? "none" : "var(--rt-header-border)",
            borderRadius: isBanner ? "var(--rt-radius)" : "0px",
            padding:
              isBanner || templateId === "pastel" ? "16px 20px" : "0 0 12px 0",
            WebkitPrintColorAdjust: "exact",
            printColorAdjust: "exact",
          }}
          className="flex items-center justify-center gap-4 text-center relative"
        >
          {design.showLogo !== false && resolvedLogo && (
            <img
              src={resolvedLogo}
              alt="Logo"
              className="size-14 object-contain rounded-lg shrink-0 bg-white/90 p-1"
            />
          )}
          <div className="min-w-0">
            <h1
              className="tracking-tight leading-snug"
              style={{
                fontSize: `${headerFontSize}px`,
                fontWeight: headerBold ? 700 : 400,
              }}
            >
              {routine?.institutionName || "শিক্ষা প্রতিষ্ঠানের নাম"}
            </h1>
            {design.showAddress !== false && routine?.institutionAddress && (
              <p
                style={{
                  fontSize: `${addressFontSize}px`,
                  fontWeight: addressBold ? 700 : 400,
                  opacity: isBanner ? 0.9 : 0.72,
                }}
                className="mt-0.5"
              >
                {routine.institutionAddress}
              </p>
            )}
            <p
              className="mt-1"
              style={{
                fontSize: `${titleFontSize}px`,
                fontWeight: titleBold ? 700 : 400,
              }}
            >
              {routine?.title || "ক্লাস রুটিন"}
            </p>
            {routine?.subtitle && (
              <p
                style={{
                  fontSize: `${subtitleFontSize}px`,
                  fontWeight: subtitleBold ? 700 : 400,
                  opacity: isBanner ? 0.9 : 0.75,
                }}
                className="mt-0.5"
              >
                {routine.subtitle}
              </p>
            )}
          </div>
        </div>

        {/* Class Meta Strip */}
        {metaChips.length > 0 && (
          <div
            className="flex flex-wrap items-center justify-center gap-x-5 gap-y-1 text-slate-800"
            style={{
              fontSize: `${metaFontSize}px`,
              fontWeight: metaBold ? 700 : 400,
            }}
          >
            {metaChips.map((chip) => (
              <span key={chip}>{chip}</span>
            ))}
          </div>
        )}

        {/* Main Routine Grid Table */}
        <div
          style={{
            borderRadius: "var(--rt-radius)",
          }}
        >
          <table
            style={{
              width: "100%",
              borderCollapse: "collapse",
              tableLayout: "fixed",
              fontSize: `${fontSize}px`,
            }}
          >
            {isPeriodsAsRows ? (
              <>
                <thead>
                  <tr>
                    <th
                      style={{
                        width: "118px",
                        border: "1px solid var(--rt-border)",
                        backgroundColor: "var(--rt-th-bg)",
                        color: "var(--rt-th-text)",
                        padding: "7px 4px",
                        textAlign: "center",
                        fontWeight: tableHeaderBold ? 700 : 400,
                        fontSize: `${tableHeaderFontSize}px`,
                        WebkitPrintColorAdjust: "exact",
                        printColorAdjust: "exact",
                      }}
                    >
                      সময় / বার
                    </th>
                    {days.map((dayKey) => (
                      <th
                        key={dayKey}
                        style={{
                          border: "1px solid var(--rt-border)",
                          backgroundColor: "var(--rt-th-bg)",
                          color: "var(--rt-th-text)",
                          padding: "7px 4px",
                          textAlign: "center",
                          fontWeight: dayBold ? 700 : 400,
                          fontSize: `${dayFontSize}px`,
                          whiteSpace: "nowrap",
                          WebkitPrintColorAdjust: "exact",
                          printColorAdjust: "exact",
                        }}
                      >
                        {DAY_LABEL_MAP[dayKey] || dayKey}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {periods.map((p, periodIdx) => {
                    const isBreak = p.type === "break";
                    if (isBreak) {
                      return (
                        <tr key={p.key}>
                          <td
                            colSpan={days.length + 1}
                            style={{
                              border: "1px solid var(--rt-border)",
                              backgroundColor: "var(--rt-break-bg)",
                              color: "var(--rt-break-text)",
                              padding: "8px 10px",
                              textAlign: "center",
                              verticalAlign: "middle",
                              fontWeight: breakBold ? 700 : 400,
                              fontSize: `${breakFontSize}px`,
                              WebkitPrintColorAdjust: "exact",
                              printColorAdjust: "exact",
                            }}
                          >
                            <span>{p.label || "টিফিন বিরতি"}</span>
                            {design.showTime !== false &&
                              (p.startTime || p.endTime) && (
                                <span
                                  className="ml-2"
                                  style={{
                                    fontSize: `${timeFontSize}px`,
                                    fontWeight: timeBold ? 700 : 400,
                                    opacity: 0.9,
                                  }}
                                >
                                  ({p.startTime}
                                  {p.startTime && p.endTime ? "–" : ""}
                                  {p.endTime})
                                </span>
                              )}
                          </td>
                        </tr>
                      );
                    }

                    const stripeBg =
                      periodIdx % 2 === 1 ? "var(--rt-stripe-bg)" : "#ffffff";

                    return (
                      <tr key={p.key}>
                        <td
                          style={{
                            border: "1px solid var(--rt-border)",
                            backgroundColor: "var(--rt-day-bg)",
                            color: "var(--rt-day-text)",
                            padding: "8px 6px",
                            textAlign: "center",
                            verticalAlign: "middle",
                            fontWeight: tableHeaderBold ? 700 : 400,
                            fontSize: `${tableHeaderFontSize}px`,
                            WebkitPrintColorAdjust: "exact",
                            printColorAdjust: "exact",
                          }}
                        >
                          <div className="leading-tight">{p.label}</div>
                          {design.showTime !== false &&
                            (p.startTime || p.endTime) && (
                              <div
                                className="mt-0.5 leading-tight"
                                style={{
                                  fontSize: `${timeFontSize}px`,
                                  fontWeight: timeBold ? 700 : 400,
                                  opacity: 0.88,
                                }}
                              >
                                {p.startTime}
                                {p.startTime && p.endTime ? "–" : ""}
                                {p.endTime}
                              </div>
                            )}
                        </td>
                        {days.map((dayKey) => {
                          const slot =
                            slotMap.get(`${dayKey}:${p.key}`) || null;
                          const isSwapSource = Boolean(
                            swapSource &&
                            swapSource.day === dayKey &&
                            swapSource.periodKey === p.key,
                          );

                          return (
                            <RoutineGridCell
                              key={dayKey}
                              day={dayKey}
                              periodKey={p.key}
                              slot={slot}
                              showTeacher={design.showTeacher !== false}
                              showRoom={Boolean(design.showRoom)}
                              subjectFontSize={subjectFontSize}
                              teacherFontSize={teacherFontSize}
                              roomFontSize={roomFontSize}
                              subjectBold={subjectBold}
                              teacherBold={teacherBold}
                              roomBold={roomBold}
                              isSwapSource={isSwapSource}
                              isSwapMode={Boolean(swapSource)}
                              isMinimalBw={isMinimalBw}
                              stripeBg={stripeBg}
                              onCellClick={onCellClick}
                              onDragStartSlot={onDragStartSlot}
                              onDropSlot={onDropSlot}
                            />
                          );
                        })}
                      </tr>
                    );
                  })}
                </tbody>
              </>
            ) : (
              <>
                <thead>
                  <tr>
                    <th
                      style={{
                        width: "82px",
                        border: "1px solid var(--rt-border)",
                        backgroundColor: "var(--rt-th-bg)",
                        color: "var(--rt-th-text)",
                        padding: "7px 3px",
                        textAlign: "center",
                        fontWeight: tableHeaderBold ? 700 : 400,
                        fontSize: `${tableHeaderFontSize}px`,
                        WebkitPrintColorAdjust: "exact",
                        printColorAdjust: "exact",
                      }}
                    >
                      বার / সময়
                    </th>
                    {periods.map((p) => {
                      const isBreak = p.type === "break";
                      return (
                        <th
                          key={p.key}
                          style={{
                            width: isBreak ? "38px" : undefined,
                            border: "1px solid var(--rt-border)",
                            backgroundColor: isBreak
                              ? "var(--rt-break-bg)"
                              : "var(--rt-th-bg)",
                            color: isBreak
                              ? "var(--rt-break-text)"
                              : "var(--rt-th-text)",
                            padding: "6px 3px",
                            textAlign: "center",
                            fontWeight: tableHeaderBold ? 700 : 400,
                            fontSize: `${tableHeaderFontSize}px`,
                            WebkitPrintColorAdjust: "exact",
                            printColorAdjust: "exact",
                          }}
                        >
                          <div className="leading-tight">
                            {isBreak ? "বিরতি" : p.label}
                          </div>
                          {design.showTime !== false &&
                            (p.startTime || p.endTime) && (
                              <div
                                className="mt-0.5 leading-tight"
                                style={{
                                  fontSize: `${timeFontSize}px`,
                                  fontWeight: timeBold ? 700 : 400,
                                  opacity: isBreak ? 0.9 : 0.88,
                                }}
                              >
                                {p.startTime}
                                {p.startTime && p.endTime ? "–" : ""}
                                {p.endTime}
                              </div>
                            )}
                        </th>
                      );
                    })}
                  </tr>
                </thead>
                <tbody>
                  {days.map((dayKey, dayIdx) => {
                    const stripeBg =
                      dayIdx % 2 === 1 ? "var(--rt-stripe-bg)" : "#ffffff";
                    return (
                      <tr key={dayKey}>
                        <td
                          style={{
                            border: "1px solid var(--rt-border)",
                            backgroundColor: "var(--rt-day-bg)",
                            color: "var(--rt-day-text)",
                            padding: "8px 6px",
                            textAlign: "center",
                            fontWeight: dayBold ? 700 : 400,
                            fontSize: `${dayFontSize}px`,
                            whiteSpace: "nowrap",
                            WebkitPrintColorAdjust: "exact",
                            printColorAdjust: "exact",
                          }}
                        >
                          {DAY_LABEL_MAP[dayKey] || dayKey}
                        </td>
                        {periods.map((p) => {
                          if (p.type === "break") {
                            if (dayIdx > 0) return null;
                            return (
                              <td
                                key={p.key}
                                rowSpan={days.length}
                                style={{
                                  border: "1px solid var(--rt-border)",
                                  backgroundColor: "var(--rt-break-bg)",
                                  color: "var(--rt-break-text)",
                                  padding: "6px 2px",
                                  textAlign: "center",
                                  verticalAlign: "middle",
                                  fontWeight: breakBold ? 700 : 400,
                                  WebkitPrintColorAdjust: "exact",
                                  printColorAdjust: "exact",
                                }}
                              >
                                <div
                                  style={{
                                    writingMode: "vertical-rl",
                                    transform: "rotate(180deg)",
                                    margin: "0 auto",
                                    letterSpacing: "0.06em",
                                    fontSize: `${breakFontSize}px`,
                                    whiteSpace: "nowrap",
                                  }}
                                >
                                  {p.label || "টিফিন বিরতি"}
                                </div>
                              </td>
                            );
                          }

                          const slot =
                            slotMap.get(`${dayKey}:${p.key}`) || null;
                          const isSwapSource = Boolean(
                            swapSource &&
                            swapSource.day === dayKey &&
                            swapSource.periodKey === p.key,
                          );

                          return (
                            <RoutineGridCell
                              key={p.key}
                              day={dayKey}
                              periodKey={p.key}
                              slot={slot}
                              showTeacher={design.showTeacher !== false}
                              showRoom={Boolean(design.showRoom)}
                              subjectFontSize={subjectFontSize}
                              teacherFontSize={teacherFontSize}
                              roomFontSize={roomFontSize}
                              subjectBold={subjectBold}
                              teacherBold={teacherBold}
                              roomBold={roomBold}
                              isSwapSource={isSwapSource}
                              isSwapMode={Boolean(swapSource)}
                              isMinimalBw={isMinimalBw}
                              stripeBg={stripeBg}
                              onCellClick={onCellClick}
                              onDragStartSlot={onDragStartSlot}
                              onDropSlot={onDropSlot}
                            />
                          );
                        })}
                      </tr>
                    );
                  })}
                </tbody>
              </>
            )}
          </table>
        </div>
      </div>

      {/* Footer Note & Signature Lines */}
      <div className="pt-16 space-y-5">
        {design.showSignatures !== false && (
          <div
            className="flex items-end justify-between px-4"
            style={{
              fontSize: `${footerFontSize}px`,
              fontWeight: footerBold ? 700 : 400,
            }}
          >
            <div className="text-center w-44">
              <div className="border-t border-slate-700 pt-1">
                শ্রেণি শিক্ষকের স্বাক্ষর
              </div>
            </div>
            <div className="text-center w-44">
              <div className="border-t border-slate-700 pt-1">
                প্রধান শিক্ষকের স্বাক্ষর
              </div>
            </div>
          </div>
        )}

        {design.showFooterNote !== false && routine?.footerNote && (
          <p
            className="text-center text-slate-600"
            style={{
              fontSize: `${Math.max(9, footerFontSize - 0.5)}px`,
              fontWeight: footerBold ? 700 : 400,
            }}
          >
            {routine.footerNote}
          </p>
        )}
      </div>
    </div>
  );
});

export default RoutinePaperPreview;
