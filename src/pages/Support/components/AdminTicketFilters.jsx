import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { NativeSelect } from "@/components/ui/native-select";
import { RotateCcw, Search, X } from "lucide-react";

export function AdminTicketFilters({
  searchQuery,
  setSearchQuery,
  statusFilter,
  setStatusFilter,
  priorityFilter,
  setPriorityFilter,
  categoryFilter,
  setCategoryFilter,
  statusConfig,
  priorityConfig,
  categoryLabels,
}) {
  return (
    <div className="bg-glass p-4 rounded-2xl border border-black/[0.05] backdrop-blur-md shadow-sm space-y-3 sm:space-y-0 sm:flex items-center justify-between gap-3 flex-wrap">
      {/* Search Input */}
      <div className="relative w-full sm:max-w-xs">
        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-slate-400" />
        <Input
          placeholder="টিকেট আইডি বা বিষয়বস্তু..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="pl-10 h-10 text-xs sm:text-sm bg-white/[0.45] border-black/[0.08] focus-visible:ring-purple-500/15 rounded-xl font-semibold"
        />
        {searchQuery && (
          <button
            type="button"
            onClick={() => setSearchQuery("")}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
          >
            <X className="size-4" />
          </button>
        )}
      </div>

      <div className="flex items-center justify-center sm:justify-start gap-2 flex-wrap w-full sm:w-auto">
        {/* Status Filter */}
        <NativeSelect
          aria-label="স্ট্যাটাস ফিল্টার"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          wrapperClassName="w-auto min-w-[140px]"
          className="text-xs sm:text-sm"
        >
          <option value="">সকল স্ট্যাটাস</option>
          {Object.entries(statusConfig).map(([key, config]) => (
            <option key={key} value={key}>
              {config.label}
            </option>
          ))}
        </NativeSelect>

        {/* Priority Filter */}
        <NativeSelect
          aria-label="প্রাইওরিটি ফিল্টার"
          value={priorityFilter}
          onChange={(e) => setPriorityFilter(e.target.value)}
          wrapperClassName="w-auto min-w-[140px]"
          className="text-xs sm:text-sm"
        >
          <option value="">সকল প্রাইওরিটি</option>
          {Object.entries(priorityConfig).map(([key, config]) => (
            <option key={key} value={key}>
              {config.label}
            </option>
          ))}
        </NativeSelect>

        {/* Category Filter */}
        <NativeSelect
          aria-label="ক্যাটাগরি ফিল্টার"
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          wrapperClassName="w-auto min-w-[160px]"
          className="text-xs sm:text-sm"
        >
          <option value="">সকল ক্যাটাগরি</option>
          {Object.keys(categoryLabels).map((cat) => (
            <option key={cat} value={cat}>
              {categoryLabels[cat]}
            </option>
          ))}
        </NativeSelect>

        {(statusFilter || priorityFilter || categoryFilter || searchQuery) && (
          <Button
            variant="ghost"
            onClick={() => {
              setStatusFilter("");
              setPriorityFilter("");
              setCategoryFilter("");
              setSearchQuery("");
            }}
            className="h-10 text-slate-500 hover:text-rose-600 rounded-xl px-3 text-xs font-semibold flex items-center gap-1 cursor-pointer"
          >
            <RotateCcw className="size-3.5" /> রিসেট
          </Button>
        )}
      </div>
    </div>
  );
}
