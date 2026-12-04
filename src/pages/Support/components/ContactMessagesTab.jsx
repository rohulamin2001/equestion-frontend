import apiClient from "@/lib/apiClient";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Building2,
  Loader2,
  Mail,
  MessageSquare,
  Phone,
  Search,
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

const CONTACT_STATUS_OPTIONS = [
  { value: "New", label: "নতুন (New)", badge: "bg-rose-50 text-rose-700 border-rose-200" },
  { value: "In Review", label: "পর্যালোচনাধীন", badge: "bg-amber-50 text-amber-700 border-amber-200" },
  { value: "Replied", label: "উত্তর দেওয়া হয়েছে", badge: "bg-emerald-50 text-emerald-700 border-emerald-200" },
  { value: "Archived", label: "আর্কাইভড", badge: "bg-slate-100 text-slate-600 border-slate-200" },
];

export function ContactMessagesTab({ formatBengaliDateTime }) {
  const queryClient = useQueryClient();
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [search, setSearch] = useState("");

  const { data, isLoading } = useQuery({
    queryKey: ["admin-contact-messages", statusFilter, search],
    queryFn: async () => {
      const res = await apiClient.get("/contact/admin", {
        params: { status: statusFilter, search },
      });
      return res.data;
    },
  });

  const statusMutation = useMutation({
    mutationFn: async ({ id, status }) => {
      const res = await apiClient.patch(`/contact/admin/${id}`, { status });
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-contact-messages"] });
      toast.success("বার্তার স্ট্যাটাস আপডেট হয়েছে");
    },
    onError: () => {
      toast.error("স্ট্যাটাস আপডেট করা যায়নি");
    },
  });

  const items = data?.items || [];

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white/80 border border-slate-200/80 rounded-2xl p-3.5">
        <div className="relative flex-1 max-w-sm">
          <Search className="size-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="নাম, মোবাইল, রেফারেন্স বা বিষয়..."
            className="w-full rounded-xl border border-slate-200 bg-white pl-9 pr-3 py-2 text-xs focus:outline-none focus:border-[#900EB0]"
          />
        </div>

        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => setStatusFilter("ALL")}
            className={`px-3 py-1.5 rounded-xl text-xs border transition cursor-pointer ${
              statusFilter === "ALL"
                ? "bg-[#900EB0] text-white border-[#900EB0]"
                : "bg-white text-slate-600 border-slate-200 hover:bg-slate-50"
            }`}
          >
            সব ({data?.total ?? 0})
          </button>
          {CONTACT_STATUS_OPTIONS.map((opt) => (
            <button
              key={opt.value}
              type="button"
              onClick={() => setStatusFilter(opt.value)}
              className={`px-3 py-1.5 rounded-xl text-xs border transition cursor-pointer ${
                statusFilter === opt.value
                  ? "bg-[#900EB0] text-white border-[#900EB0]"
                  : "bg-white text-slate-600 border-slate-200 hover:bg-slate-50"
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {isLoading ? (
        <div className="p-12 flex flex-col items-center justify-center text-slate-400 gap-2">
          <Loader2 className="size-7 animate-spin text-purple-600" />
          <span className="text-xs">ওয়েবসাইট বার্তা লোড হচ্ছে...</span>
        </div>
      ) : items.length === 0 ? (
        <div className="p-10 bg-white/50 rounded-2xl border border-slate-200/70 text-center space-y-2">
          <MessageSquare className="size-8 text-slate-300 mx-auto" />
          <p className="text-xs text-slate-500">
            কোনো কন্টাক্ট বার্তা পাওয়া যায়নি।
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {items.map((item) => {
            const st =
              CONTACT_STATUS_OPTIONS.find((s) => s.value === item.status) ||
              CONTACT_STATUS_OPTIONS[0];

            return (
              <div
                key={item._id}
                className="bg-white/90 border border-slate-200/80 rounded-2xl p-4 sm:p-5 space-y-3 shadow-2xs"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 font-mono text-[11px]">
                        {item.referenceId}
                      </span>
                      <span className="px-2 py-0.5 rounded-full bg-purple-50 text-[#720A7B] border border-purple-200/70 text-[11px]">
                        {item.category}
                      </span>
                    </div>
                    <h3 className="text-sm font-semibold text-slate-800">
                      {item.subject}
                    </h3>
                  </div>

                  <select
                    value={item.status}
                    disabled={statusMutation.isPending}
                    onChange={(e) =>
                      statusMutation.mutate({
                        id: item._id,
                        status: e.target.value,
                      })
                    }
                    className={`rounded-full px-2.5 py-1 text-[11px] border cursor-pointer focus:outline-none ${st.badge}`}
                  >
                    {CONTACT_STATUS_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>

                <p className="text-xs text-slate-600 leading-relaxed whitespace-pre-wrap bg-slate-50/70 rounded-xl p-3 border border-slate-100">
                  {item.message}
                </p>

                <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500 pt-1 border-t border-slate-100">
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                    <span className="text-slate-700">{item.name}</span>
                    <a
                      href={`tel:${item.phone}`}
                      className="inline-flex items-center gap-1 text-indigo-600 hover:underline"
                    >
                      <Phone className="size-3" />
                      {item.phone}
                    </a>
                    {item.email && (
                      <a
                        href={`mailto:${item.email}`}
                        className="inline-flex items-center gap-1 text-slate-600 hover:underline"
                      >
                        <Mail className="size-3" />
                        {item.email}
                      </a>
                    )}
                    {item.institution && (
                      <span className="inline-flex items-center gap-1">
                        <Building2 className="size-3" />
                        {item.institution}
                      </span>
                    )}
                  </div>
                  <span className="text-slate-400">
                    {formatBengaliDateTime(item.createdAt)}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
