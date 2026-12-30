import apiClient from "@/lib/apiClient";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";
import { BN_ORDINALS } from "../constants/routineTemplates";

const AUTOSAVE_DELAY_MS = 800;

/**
 * Manages local state, O(1) slot lookup map, drag/tap swapping,
 * period/break edits, and 800ms debounced autosave for one ClassRoutine.
 */
export function useRoutineEditor(routineId) {
  const queryClient = useQueryClient();
  const [draft, setDraft] = useState(null);
  const [saveState, setSaveState] = useState("idle"); // idle | dirty | saving | saved | error
  const saveTimerRef = useRef(null);
  const latestDraftRef = useRef(null);

  const query = useQuery({
    queryKey: ["classRoutine", routineId],
    queryFn: async () => {
      const res = await apiClient.get(`/class-routines/${routineId}`);
      return res.data?.routine || null;
    },
    enabled: Boolean(routineId),
    staleTime: 60_000,
    refetchOnWindowFocus: false,
  });

  // Hydrate local draft once when routine arrives or routineId changes
  const hydratedIdRef = useRef(null);
  useEffect(() => {
    if (query.data && hydratedIdRef.current !== query.data._id) {
      hydratedIdRef.current = query.data._id;
      latestDraftRef.current = query.data;
      setDraft(query.data);
      setSaveState("idle");
    }
  }, [query.data]);

  const persistMutation = useMutation({
    mutationFn: async (payload) => {
      const res = await apiClient.put(`/class-routines/${routineId}`, payload);
      return res.data?.routine;
    },
    onSuccess: (updated) => {
      if (updated) {
        queryClient.setQueryData(["classRoutine", routineId], updated);
        queryClient.invalidateQueries({ queryKey: ["classRoutines"] });
      }
      setSaveState("saved");
    },
    onError: (err) => {
      setSaveState("error");
      toast.error(
        err.response?.data?.error || "রুটিন সংরক্ষণ করা যায়নি। আবার চেষ্টা করুন।",
      );
    },
  });

  const buildSavePayload = (doc) => ({
    title: doc.title,
    institutionName: doc.institutionName,
    institutionAddress: doc.institutionAddress,
    logoUrl: doc.logoUrl,
    className: doc.className,
    section: doc.section,
    shift: doc.shift,
    academicYear: doc.academicYear,
    subtitle: doc.subtitle,
    footerNote: doc.footerNote,
    workingDays: doc.workingDays,
    periods: doc.periods,
    slots: doc.slots,
    design: doc.design,
  });

  const scheduleAutosave = useCallback(
    (nextDoc) => {
      latestDraftRef.current = nextDoc;
      setSaveState("dirty");
      if (saveTimerRef.current) {
        clearTimeout(saveTimerRef.current);
      }
      saveTimerRef.current = setTimeout(() => {
        saveTimerRef.current = null;
        if (!latestDraftRef.current) return;
        setSaveState("saving");
        persistMutation.mutate(buildSavePayload(latestDraftRef.current));
      }, AUTOSAVE_DELAY_MS);
    },
    [persistMutation],
  );

  // Flush pending timer cleanup on unmount
  useEffect(() => {
    return () => {
      if (saveTimerRef.current) {
        clearTimeout(saveTimerRef.current);
      }
    };
  }, []);

  const saveNow = useCallback(async () => {
    if (!latestDraftRef.current) return;
    if (saveTimerRef.current) {
      clearTimeout(saveTimerRef.current);
      saveTimerRef.current = null;
    }
    setSaveState("saving");
    try {
      await persistMutation.mutateAsync(
        buildSavePayload(latestDraftRef.current),
      );
      toast.success("রুটিন সংরক্ষিত হয়েছে।");
    } catch {
      // Handled in onError
    }
  }, [persistMutation]);

  const applyUpdate = useCallback(
    (updater) => {
      setDraft((prev) => {
        if (!prev) return prev;
        const next = typeof updater === "function" ? updater(prev) : updater;
        scheduleAutosave(next);
        return next;
      });
    },
    [scheduleAutosave],
  );

  // O(1) lookup map for cells keyed by `${day}:${periodKey}`
  const draftSlots = draft?.slots;
  const slotMap = useMemo(() => {
    const map = new Map();
    if (Array.isArray(draftSlots)) {
      for (const s of draftSlots) {
        map.set(`${s.day}:${s.periodKey}`, s);
      }
    }
    return map;
  }, [draftSlots]);

  const updateMetaField = useCallback(
    (field, value) => {
      applyUpdate((prev) => ({ ...prev, [field]: value }));
    },
    [applyUpdate],
  );

  const updateDesignField = useCallback(
    (field, value) => {
      applyUpdate((prev) => ({
        ...prev,
        design: { ...prev.design, [field]: value },
      }));
    },
    [applyUpdate],
  );

  const toggleWorkingDay = useCallback(
    (dayKey) => {
      applyUpdate((prev) => {
        const order = ["sat", "sun", "mon", "tue", "wed", "thu", "fri"];
        const set = new Set(prev.workingDays || []);
        if (set.has(dayKey)) {
          if (set.size <= 1) return prev;
          set.delete(dayKey);
        } else {
          set.add(dayKey);
        }
        const nextDays = order.filter((d) => set.has(d));
        return {
          ...prev,
          workingDays: nextDays,
          slots: (prev.slots || []).filter((s) => set.has(s.day)),
        };
      });
    },
    [applyUpdate],
  );

  const setWorkingDaysPreset = useCallback(
    (days) => {
      applyUpdate((prev) => {
        const set = new Set(days);
        return {
          ...prev,
          workingDays: [...days],
          slots: (prev.slots || []).filter((s) => set.has(s.day)),
        };
      });
    },
    [applyUpdate],
  );

  const updatePeriod = useCallback(
    (periodKey, patch) => {
      applyUpdate((prev) => ({
        ...prev,
        periods: (prev.periods || []).map((p) =>
          p.key === periodKey ? { ...p, ...patch } : p,
        ),
      }));
    },
    [applyUpdate],
  );

  const addPeriodColumn = useCallback(
    (type = "period") => {
      applyUpdate((prev) => {
        const current = prev.periods || [];
        if (current.length >= 14) {
          toast.error("সর্বোচ্চ ১৪টি কলাম (বিরতিসহ) যোগ করা যাবে।");
          return prev;
        }
        const key = `${type}_${Date.now().toString(36)}`;
        const periodCount = current.filter((p) => p.type !== "break").length;
        const newCol =
          type === "break"
            ? {
                key,
                type: "break",
                label: "টিফিন বিরতি",
                startTime: "",
                endTime: "",
              }
            : {
                key,
                type: "period",
                label: `${BN_ORDINALS[periodCount] || `${periodCount + 1}ম`} পিরিয়ড`,
                startTime: "",
                endTime: "",
              };
        return { ...prev, periods: [...current, newCol] };
      });
    },
    [applyUpdate],
  );

  const removePeriodColumn = useCallback(
    (periodKey) => {
      applyUpdate((prev) => {
        const current = prev.periods || [];
        const remaining = current.filter((p) => p.key !== periodKey);
        if (remaining.filter((p) => p.type !== "break").length < 1) {
          toast.error("অন্তত ১টি পিরিয়ড থাকতে হবে।");
          return prev;
        }
        return {
          ...prev,
          periods: remaining,
          slots: (prev.slots || []).filter((s) => s.periodKey !== periodKey),
        };
      });
    },
    [applyUpdate],
  );

  const movePeriodColumn = useCallback(
    (index, delta) => {
      applyUpdate((prev) => {
        const next = [...(prev.periods || [])];
        const target = index + delta;
        if (target < 0 || target >= next.length) return prev;
        const [item] = next.splice(index, 1);
        next.splice(target, 0, item);
        return { ...prev, periods: next };
      });
    },
    [applyUpdate],
  );

  const upsertSlot = useCallback(
    (day, periodKey, { subject = "", teacher = "", room = "", colorTag = "" }) => {
      applyUpdate((prev) => {
        const cleanSubject = String(subject || "").trim();
        const cleanTeacher = String(teacher || "").trim();
        const cleanRoom = String(room || "").trim();
        const filtered = (prev.slots || []).filter(
          (s) => !(s.day === day && s.periodKey === periodKey),
        );
        if (!cleanSubject && !cleanTeacher && !cleanRoom) {
          return { ...prev, slots: filtered };
        }
        return {
          ...prev,
          slots: [
            ...filtered,
            {
              day,
              periodKey,
              subject: cleanSubject,
              teacher: cleanTeacher,
              room: cleanRoom,
              colorTag: colorTag || "",
            },
          ],
        };
      });
    },
    [applyUpdate],
  );

  const swapSlots = useCallback(
    (from, to) => {
      if (
        !from ||
        !to ||
        (from.day === to.day && from.periodKey === to.periodKey)
      ) {
        return;
      }
      applyUpdate((prev) => {
        const slots = prev.slots || [];
        const fromSlot = slots.find(
          (s) => s.day === from.day && s.periodKey === from.periodKey,
        );
        const toSlot = slots.find(
          (s) => s.day === to.day && s.periodKey === to.periodKey,
        );
        if (!fromSlot && !toSlot) return prev;

        const rest = slots.filter(
          (s) =>
            !(s.day === from.day && s.periodKey === from.periodKey) &&
            !(s.day === to.day && s.periodKey === to.periodKey),
        );
        if (fromSlot) {
          rest.push({ ...fromSlot, day: to.day, periodKey: to.periodKey });
        }
        if (toSlot) {
          rest.push({ ...toSlot, day: from.day, periodKey: from.periodKey });
        }
        return { ...prev, slots: rest };
      });
    },
    [applyUpdate],
  );

  return {
    routine: draft,
    loading: query.isLoading || (query.isSuccess && Boolean(query.data) && !draft),
    error: query.error
      ? query.error.response?.data?.error || "ক্লাস রুটিন লোড করা যায়নি।"
      : null,
    slotMap,
    saveState,
    saveNow,
    updateMetaField,
    updateDesignField,
    toggleWorkingDay,
    setWorkingDaysPreset,
    updatePeriod,
    addPeriodColumn,
    removePeriodColumn,
    movePeriodColumn,
    upsertSlot,
    swapSlots,
  };
}
