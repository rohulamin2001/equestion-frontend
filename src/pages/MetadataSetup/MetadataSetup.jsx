import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogPopup,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import apiClient from "@/lib/apiClient";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Award,
  Calendar,
  ChevronLeft,
  ChevronRight,
  Edit2,
  Layers,
  Loader2,
  Plus,
  School,
  Search,
  Sliders,
  Trash2,
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

const TABS = [
  {
    id: "School",
    label: "শীর্ষস্থানীয় স্কুল",
    icon: School,
    placeholder: "যেমন: মতিঝিল আইডিয়াল স্কুল",
  },
  { id: "Board", label: "বোর্ড", icon: Award, placeholder: "যেমন: ঢাকা বোর্ড" },
  { id: "Year", label: "সাল", icon: Calendar, placeholder: "যেমন: ২০২৬" },
  { id: "Level", label: "লেভেল", icon: Layers, placeholder: "যেমন: সহজ" },
  {
    id: "SpecialSearch",
    label: "স্পেশাল সার্চ",
    icon: Search,
    placeholder: "যেমন: হাফ ইয়ার্লি ২০২৬",
  },
];

export default function MetadataSetup() {
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState("School");
  const [newValue, setNewValue] = useState("");
  const [newShortValue, setNewShortValue] = useState("");
  const [searchTerm, setSearchTerm] = useState("");

  // Pagination State
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  // Edit / Delete dialog states
  const [editingItem, setEditingItem] = useState(null);
  const [editName, setEditName] = useState("");
  const [editShortName, setEditShortName] = useState("");
  const [deletingItem, setDeletingItem] = useState(null);

  const handleTabChange = (tabId) => {
    setActiveTab(tabId);
    setCurrentPage(1);
    setNewValue("");
    setNewShortValue("");
    setSearchTerm("");
  };

  // Fetch metadata options
  const { data: rawMetadata = [], isLoading } = useQuery({
    queryKey: ["metadataOptions", activeTab],
    queryFn: async () => {
      const response = await apiClient.get("/question-metadata", {
        params: { type: activeTab },
      });
      return response.data.metadata || [];
    },
  });

  // Create metadata mutation
  const createMutation = useMutation({
    mutationFn: async (payload) => {
      const response = await apiClient.post("/question-metadata", payload);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["metadataOptions", activeTab],
      });
      toast.success("মেটাডাটা অপশনটি সফলভাবে সংরক্ষণ করা হয়েছে!");
      setNewValue("");
      setNewShortValue("");
    },
    onError: (err) => {
      toast.error(
        err.response?.data?.error || err.message || "সংরক্ষণ করতে ব্যর্থ হয়েছে",
      );
    },
  });

  // Edit metadata mutation
  const editMutation = useMutation({
    mutationFn: async ({ id, name, shortName }) => {
      const response = await apiClient.put(`/question-metadata/${id}`, {
        name,
        shortName,
      });
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["metadataOptions", activeTab],
      });
      toast.success("মেটাডাটা অপশনটি সফলভাবে আপডেট করা হয়েছে!");
      setEditingItem(null);
      setEditName("");
      setEditShortName("");
    },
    onError: (err) => {
      toast.error(
        err.response?.data?.error || err.message || "আপডেট করতে ব্যর্থ হয়েছে",
      );
    },
  });

  // Toggle status mutation
  const toggleMutation = useMutation({
    mutationFn: async (id) => {
      const response = await apiClient.patch(
        `/question-metadata/${id}/toggle`,
        {},
      );
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["metadataOptions", activeTab],
      });
      toast.success("মেটাডাটার স্ট্যাটাস সফলভাবে পরিবর্তন করা হয়েছে!");
    },
    onError: (err) => {
      toast.error(
        err.response?.data?.error ||
          err.message ||
          "স্ট্যাটাস পরিবর্তন করতে ব্যর্থ হয়েছে",
      );
    },
  });

  // Delete metadata mutation
  const deleteMutation = useMutation({
    mutationFn: async (id) => {
      await apiClient.delete(`/question-metadata/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["metadataOptions", activeTab],
      });
      toast.success("মেটাডাটা অপশনটি সফলভাবে মুছে ফেলা হয়েছে!");
      setDeletingItem(null);
      const remainingCount = rawMetadata.length - 1;
      const maxPage = Math.max(1, Math.ceil(remainingCount / itemsPerPage));
      if (currentPage > maxPage) setCurrentPage(maxPage);
    },
    onError: (err) => {
      toast.error(
        err.response?.data?.error || err.message || "মুছে ফেলতে ব্যর্থ হয়েছে",
      );
    },
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmed = newValue.trim();
    if (!trimmed) {
      toast.error("দয়া করে একটি নাম লিখুন");
      return;
    }
    if (activeTab === "Board" && !newShortValue.trim()) {
      toast.error("দয়া করে বোর্ডের সংক্ষিপ্ত নাম লিখুন");
      return;
    }

    // Case-insensitive duplicate check
    const isDuplicate = rawMetadata.some(
      (item) => item.name?.trim().toLowerCase() === trimmed.toLowerCase(),
    );
    if (isDuplicate) {
      const tabLabel = TABS.find((t) => t.id === activeTab)?.label || "এন্ট্রি";
      toast.error(`"${trimmed}" নামের ${tabLabel} ইতিমধ্যে যুক্ত করা হয়েছে!`);
      return;
    }

    createMutation.mutate({
      type: activeTab,
      name: trimmed,
      shortName: activeTab === "Board" ? newShortValue.trim() : undefined,
    });
  };

  const openEditDialog = (item) => {
    setEditingItem(item);
    setEditName(item.name);
    setEditShortName(item.shortName || "");
  };

  const handleEditSubmit = () => {
    const trimmed = editName.trim();
    if (!trimmed) {
      toast.error("নাম খালি রাখা যাবে না");
      return;
    }
    if (activeTab === "Board" && !editShortName.trim()) {
      toast.error("সংক্ষিপ্ত নাম খালি রাখা যাবে না");
      return;
    }

    // Case-insensitive duplicate check excluding current item
    const isDuplicate = rawMetadata.some(
      (item) =>
        item._id !== editingItem?._id &&
        item.name?.trim().toLowerCase() === trimmed.toLowerCase(),
    );
    if (isDuplicate) {
      const tabLabel = TABS.find((t) => t.id === activeTab)?.label || "এন্ট্রি";
      toast.error(`"${trimmed}" নামের ${tabLabel} ইতিমধ্যে যুক্ত করা হয়েছে!`);
      return;
    }

    editMutation.mutate({
      id: editingItem?._id,
      name: trimmed,
      shortName: activeTab === "Board" ? editShortName.trim() : undefined,
    });
  };

  // Client-side pagination, sorting & search filtering logic
  const sortedMetadata =
    activeTab === "Year"
      ? [...rawMetadata].sort((a, b) =>
          b.name.localeCompare(a.name, undefined, { numeric: true }),
        )
      : rawMetadata;

  const filteredMetadata = sortedMetadata.filter((item) => {
    if (!searchTerm.trim()) return true;
    const term = searchTerm.toLowerCase().trim();
    const nameMatch = item.name?.toLowerCase().includes(term);
    const shortNameMatch = item.shortName?.toLowerCase().includes(term);
    return nameMatch || shortNameMatch;
  });

  const totalItems = filteredMetadata.length;
  const totalPages = Math.ceil(totalItems / itemsPerPage) || 1;
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = Math.min(startIndex + itemsPerPage, totalItems);
  const paginatedMetadata = filteredMetadata.slice(startIndex, endIndex);

  return (
    <div className="space-y-6 pb-12 w-full font-sans">
      {/* Page Header */}
      <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-slate-800 tracking-tight flex items-center gap-2">
            <Sliders className="size-6 text-primary" />
            <span>মেটাডাটা সেটআপ</span>
          </h1>
          <p className="text-slate-500 text-sm mt-1">
            প্রশ্ন তৈরির সময় ব্যবহারের জন্য ডাইনামিক স্কুল, বোর্ড, সাল, লেভেল
            এবং স্পেশাল সার্চ ট্যাগ কনফিগার করুন।
          </p>
        </div>
      </div>

      {/* Tabs list */}
      <div className="flex flex-wrap gap-2 p-1.5 bg-white border border-slate-100 rounded-2xl shadow-sm">
        {TABS.map((tab) => {
          const IconComponent = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => handleTabChange(tab.id)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-normal transition-colors cursor-pointer select-none ${
                isActive
                  ? "bg-primary text-white shadow-xs"
                  : "text-slate-600 hover:bg-slate-100"
              }`}
            >
              <IconComponent className="size-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Main Grid: Input Form (Left/Top) & Paginated Table (Right/Bottom) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        {/* Entry Creation Form */}
        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm space-y-4">
          <h2 className="font-medium text-slate-800 text-[16px] border-b border-slate-100 pb-3 flex items-center gap-2">
            <Plus className="size-4 text-primary" />
            <span>নতুন এন্ট্রি যোগ করুন</span>
          </h2>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-sm font-medium text-slate-600 block">
                {TABS.find((t) => t.id === activeTab)?.label} নাম
              </label>
              <Input
                type="text"
                value={newValue}
                onChange={(e) => setNewValue(e.target.value)}
                placeholder={
                  TABS.find((t) => t.id === activeTab)?.placeholder
                }
                className="bg-white border border-slate-200 focus-visible:ring-purple-100 focus-visible:border-primary h-11 text-sm font-normal rounded-xl"
              />
            </div>

            {activeTab === "Board" && (
              <div className="space-y-1.5">
                <label className="text-sm font-medium text-slate-600 block">
                  সংক্ষিপ্ত নাম (যেমন: ঢা বো)
                </label>
                <Input
                  type="text"
                  value={newShortValue}
                  onChange={(e) => setNewShortValue(e.target.value)}
                  placeholder="সংক্ষিপ্ত নাম লিখুন"
                  className="bg-white border border-slate-200 focus-visible:ring-purple-100 focus-visible:border-primary h-11 text-sm font-normal rounded-xl"
                />
              </div>
            )}

            <Button
              type="submit"
              disabled={createMutation.isPending}
              className="w-full flex items-center justify-center gap-2 bg-primary hover:bg-primary/90 text-white font-normal h-11 rounded-xl shadow-xs disabled:opacity-50 cursor-pointer"
            >
              {createMutation.isPending ? (
                <Loader2 className="size-4 animate-spin" />
              ) : (
                <Plus className="size-4" />
              )}
              <span>সংরক্ষণ করুন</span>
            </Button>
          </form>
        </div>

        {/* Paginated Data Table */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
          <div className="p-5 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <h2 className="font-medium text-slate-800 text-[16px]">
              নিবন্ধিত {TABS.find((t) => t.id === activeTab)?.label} তালিকা
            </h2>

            {/* School / Metadata Search Box */}
            <div className="relative min-w-[240px] sm:w-64">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-slate-400" />
              <Input
                type="text"
                value={searchTerm}
                onChange={(e) => {
                  setSearchTerm(e.target.value);
                  setCurrentPage(1);
                }}
                placeholder={`${TABS.find((t) => t.id === activeTab)?.label} নাম দিয়ে খুঁজুন...`}
                className="pl-9 pr-8 bg-white border border-slate-200 h-10 text-xs sm:text-sm font-normal focus-visible:ring-purple-100 focus-visible:border-primary rounded-xl"
              />
              {searchTerm && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchTerm("");
                    setCurrentPage(1);
                  }}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 text-xs font-normal transition-colors p-0.5 cursor-pointer"
                  title="মুছে ফেলুন"
                >
                  ✕
                </button>
              )}
            </div>
          </div>

          {isLoading ? (
            <div className="py-20 flex justify-center items-center">
              <Loader2 className="size-8 text-primary animate-spin" />
            </div>
          ) : rawMetadata.length === 0 ? (
            <div className="py-16 text-center text-slate-400 italic text-sm">
              কোনো তথ্য পাওয়া যায়নি। বাম পাশের ফর্ম থেকে নতুন তথ্য যুক্ত করুন।
            </div>
          ) : filteredMetadata.length === 0 ? (
            <div className="py-16 text-center text-slate-400 text-sm">
              &ldquo;
              <span className="font-medium text-slate-600">
                {searchTerm}
              </span>
              &rdquo; নাম দিয়ে কোনো{" "}
              {TABS.find((t) => t.id === activeTab)?.label} খুঁজে পাওয়া যায়নি।
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-100 bg-slate-50/70 text-xs font-medium text-slate-500 uppercase">
                    <th className="py-3 px-5 w-16">ক্রম</th>
                    <th className="py-3 px-5">নাম / লেবেল</th>
                    <th className="py-3 px-5 w-32 text-center">স্ট্যাটাস</th>
                    <th className="py-3 px-5 w-28 text-right">অ্যাকশন</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {paginatedMetadata.map((item, index) => {
                    const rowNumber = startIndex + index + 1;
                    return (
                      <tr
                        key={item._id}
                        className="hover:bg-slate-50/60 text-sm text-slate-700 font-normal"
                      >
                        <td className="py-3.5 px-5 font-normal text-slate-400">
                          {rowNumber}
                        </td>
                        <td className="py-3.5 px-5 text-slate-800">
                          {item.name}
                          {activeTab === "Board" && item.shortName && (
                            <span className="text-slate-400 font-normal text-xs ml-1.5">
                              ({item.shortName})
                            </span>
                          )}
                        </td>
                        <td className="py-3.5 px-5">
                          <div className="flex justify-center items-center">
                            <button
                              type="button"
                              onClick={() => toggleMutation.mutate(item._id)}
                              className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-purple-200 ${
                                item.isActive ? "bg-primary" : "bg-slate-200"
                              }`}
                            >
                              <span
                                className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition-transform duration-200 ease-in-out ${
                                  item.isActive
                                    ? "translate-x-5"
                                    : "translate-x-0"
                                }`}
                              />
                            </button>
                          </div>
                        </td>
                        <td className="py-3.5 px-5">
                          <div className="flex justify-end gap-1.5">
                            <button
                              type="button"
                              onClick={() => openEditDialog(item)}
                              className="p-1.5 rounded-lg text-slate-400 hover:text-primary hover:bg-purple-50 transition-colors cursor-pointer"
                              title="সম্পাদন করুন"
                            >
                              <Edit2 className="size-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setDeletingItem(item)}
                              className="p-1.5 rounded-lg text-slate-400 hover:text-red-500 hover:bg-red-50 transition-colors cursor-pointer"
                              title="মুছে ফেলুন"
                            >
                              <Trash2 className="size-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>

              {/* Pagination controls */}
              {totalPages > 1 && (
                <div className="px-5 py-4 border-t border-slate-100 bg-slate-50/40 flex flex-col sm:flex-row gap-3 justify-between items-center text-xs text-slate-500 font-normal">
                  <div>
                    মোট {totalItems}টি এন্ট্রির মধ্যে {startIndex + 1} -{" "}
                    {endIndex} দেখানো হচ্ছে।
                  </div>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      onClick={() =>
                        setCurrentPage((p) => Math.max(1, p - 1))
                      }
                      disabled={currentPage === 1}
                      className="h-8 px-3 rounded-lg border border-slate-200 hover:bg-slate-50 flex items-center gap-1 text-xs font-normal"
                    >
                      <ChevronLeft className="size-3.5" />
                      পূর্ববর্তী
                    </Button>
                    <div className="flex items-center px-2 font-normal text-slate-700">
                      পৃষ্ঠা {currentPage} / {totalPages}
                    </div>
                    <Button
                      variant="outline"
                      onClick={() =>
                        setCurrentPage((p) => Math.min(totalPages, p + 1))
                      }
                      disabled={currentPage === totalPages}
                      className="h-8 px-3 rounded-lg border border-slate-200 hover:bg-slate-50 flex items-center gap-1 text-xs font-normal"
                    >
                      পরবর্তী
                      <ChevronRight className="size-3.5" />
                    </Button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Edit dialog */}
      <Dialog
        open={!!editingItem}
        onOpenChange={(open) => !open && setEditingItem(null)}
      >
        <DialogContent className="max-w-md bg-white border border-slate-200 rounded-2xl shadow-2xl z-50">
          <DialogHeader>
            <DialogTitle className="font-semibold text-slate-800 text-lg flex items-center gap-2">
              <Edit2 className="size-4 text-primary" />
              <span>মেটাডাটা অপশন এডিট করুন</span>
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div className="space-y-1.5">
              <label className="text-sm font-medium text-slate-600 block">
                {TABS.find((t) => t.id === activeTab)?.label} নাম
              </label>
              <Input
                type="text"
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                className="bg-white border border-slate-200 focus-visible:ring-purple-100 focus-visible:border-primary h-11 text-sm font-normal rounded-xl"
              />
            </div>

            {activeTab === "Board" && (
              <div className="space-y-1.5">
                <label className="text-sm font-medium text-slate-600 block">
                  সংক্ষিপ্ত নাম (যেমন: ঢা বো)
                </label>
                <Input
                  type="text"
                  value={editShortName}
                  onChange={(e) => setEditShortName(e.target.value)}
                  className="bg-white border border-slate-200 focus-visible:ring-purple-100 focus-visible:border-primary h-11 text-sm font-normal rounded-xl"
                />
              </div>
            )}
          </div>

          <DialogFooter className="flex gap-2 justify-end">
            <Button
              variant="outline"
              onClick={() => setEditingItem(null)}
              className="border-slate-200 text-slate-600 hover:bg-slate-50 rounded-xl h-10 px-5 font-normal cursor-pointer"
            >
              বাতিল
            </Button>
            <Button
              onClick={handleEditSubmit}
              disabled={editMutation.isPending}
              className="bg-primary hover:bg-primary/90 text-white rounded-xl h-10 px-5 font-normal cursor-pointer shadow-xs"
            >
              {editMutation.isPending && (
                <Loader2 className="size-4 animate-spin mr-2" />
              )}
              আপডেট করুন
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Alert Dialog */}
      <AlertDialog
        open={!!deletingItem}
        onOpenChange={(open) => !open && setDeletingItem(null)}
      >
        <AlertDialogPopup className="max-w-md bg-white border border-slate-200 rounded-2xl shadow-2xl z-50">
          <AlertDialogHeader>
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-red-50 mb-3">
              <Trash2 className="h-6 w-6 text-red-600" />
            </div>
            <AlertDialogTitle className="font-semibold text-slate-900 text-center text-base">
              আপনি কি নিশ্চিত?
            </AlertDialogTitle>
            <AlertDialogDescription className="text-xs sm:text-sm font-normal text-slate-500 text-center leading-relaxed">
              আপনি মেটাডাটা অপশন{" "}
              <strong className="font-semibold text-slate-800">
                &ldquo;{deletingItem?.name}&rdquo;
              </strong>{" "}
              মুছে ফেলতে যাচ্ছেন। এটি চিরতরে মুছে যাবে এবং প্রশ্ন তৈরির ড্রপডাউনে
              আর পাওয়া যাবে না।
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="flex gap-2">
            <AlertDialogCancel
              onClick={() => setDeletingItem(null)}
              disabled={deleteMutation.isPending}
              className="border-slate-200 text-slate-600 hover:bg-slate-50 rounded-xl h-10 px-5 font-normal cursor-pointer text-xs sm:text-sm"
            >
              বাতিল
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={(e) => {
                e.preventDefault();
                if (deletingItem) deleteMutation.mutate(deletingItem._id);
              }}
              disabled={deleteMutation.isPending}
              className="bg-red-600 hover:bg-red-700 text-white rounded-xl h-10 px-5 font-normal cursor-pointer shadow-xs text-xs sm:text-sm"
            >
              {deleteMutation.isPending && (
                <Loader2 className="size-4 animate-spin mr-2" />
              )}
              মুছে ফেলুন
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogPopup>
      </AlertDialog>
    </div>
  );
}
