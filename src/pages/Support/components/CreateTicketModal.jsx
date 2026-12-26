import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { NativeSelect } from "@/components/ui/native-select";
import {
  LifeBuoy,
  Loader2,
  Paperclip,
  Plus,
  Send,
  Trash2,
} from "lucide-react";

export function CreateTicketModal({
  isOpen,
  onOpenChange,
  newCategory,
  setNewCategory,
  newSubject,
  setNewSubject,
  newDescription,
  setNewDescription,
  newAttachmentUrls = [""],
  handleAttachmentUrlChange,
  handleAddAttachmentUrl,
  handleRemoveAttachmentUrl,
  onSubmit,
  isPending,
  categoryOptions,
  categoryLabels,
}) {
  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-xl p-6 border border-slate-200/50 bg-glass-elevated backdrop-blur-xl shadow-2xl rounded-2xl relative font-bengali">
        <DialogHeader className="space-y-1 text-left">
          <DialogTitle className="text-lg sm:text-xl font-medium text-slate-800 flex items-center gap-2 font-sans">
            <LifeBuoy className="size-5 text-purple-600" />
            নতুন সাপোর্ট টিকেট
          </DialogTitle>
          <DialogDescription className="text-sm font-normal text-slate-600">
            আপনার সমস্যটি বিস্তারিত লিখুন। আমাদের সাপোর্ট টিম দ্রুত সমাধান
            প্রদান করবে।
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={onSubmit} className="space-y-4 pt-2">
          <div className="space-y-1.5">
            <label
              htmlFor="create-ticket-category"
              className="text-sm font-normal text-slate-700 block"
            >
              সমস্যার ক্যাটাগরি *
            </label>
            <NativeSelect
              id="create-ticket-category"
              value={newCategory}
              onChange={(e) => setNewCategory(e.target.value)}
              className="text-sm"
            >
              {categoryOptions.map((cat) => (
                <option key={cat} value={cat}>
                  {categoryLabels[cat] || cat}
                </option>
              ))}
            </NativeSelect>
          </div>

          <div className="space-y-1.5">
            <label className="text-sm font-normal text-slate-700 block">
              সংক্ষিপ্ত বিষয়বস্তু (Subject) *
            </label>
            <Input
              placeholder="যেমন: পদার্থবিজ্ঞান ৩য় অধ্যায়ের প্রশ্নটিতে টাইপো আছে"
              value={newSubject}
              onChange={(e) => setNewSubject(e.target.value)}
              className="h-10 text-sm font-normal bg-white/[0.6] rounded-xl border-black/[0.08]"
              required
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-sm font-normal text-slate-700 block">
              বিস্তারিত বিবরণ (Description) *
            </label>
            <textarea
              placeholder="আপনার সমস্যা বা প্রশ্নের বিস্তারিত বিবরণ লিখুন..."
              value={newDescription}
              onChange={(e) => setNewDescription(e.target.value)}
              rows={4}
              className="w-full p-3 text-sm font-normal bg-white/[0.6] rounded-xl border border-black/[0.08] focus:outline-none focus:ring-2 focus:ring-purple-600/20 font-sans"
              required
            />
          </div>

          {/* Multiple Attachment Links */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-sm font-normal text-slate-700 flex items-center gap-1.5">
                <Paperclip className="size-3.5 text-purple-600" /> ফাইল / ছবি /
                ড্রাইভ লিংকসমূহ (ঐচ্ছিক)
              </label>
              <button
                type="button"
                onClick={handleAddAttachmentUrl}
                className="size-6 rounded-full bg-purple-50 text-purple-600 font-normal hover:text-purple-800 flex items-center justify-center gap-1 cursor-pointer"
              >
                <Plus className="size-3.5" />
              </button>
            </div>

            {newAttachmentUrls.map((url, index) => (
              <div key={index} className="flex items-center gap-2">
                <Input
                  placeholder={
                    index === 0
                      ? "https://drive.google.com/... বা ১ম ফাইল লিংক"
                      : `ফাইল/ছবি লিংক ${index + 1}...`
                  }
                  value={url}
                  onChange={(e) =>
                    handleAttachmentUrlChange(index, e.target.value)
                  }
                  className="h-10 text-sm font-normal bg-white/[0.6] rounded-xl border-black/[0.08] flex-1"
                />
                {newAttachmentUrls.length > 1 && (
                  <button
                    type="button"
                    onClick={() => handleRemoveAttachmentUrl(index)}
                    className="p-1.5 text-rose-500 hover:text-rose-700 hover:bg-rose-50 rounded-lg cursor-pointer transition shrink-0"
                    title="রিমুভ করুন"
                  >
                    <Trash2 className="size-4" />
                  </button>
                )}
              </div>
            ))}
          </div>

          <div className="pt-3 flex items-center justify-end gap-2">
            <Button
              type="button"
              variant="ghost"
              onClick={() => onOpenChange(false)}
              className="rounded-xl h-10 px-4 text-sm font-normal text-slate-600 cursor-pointer"
            >
              বাতিল
            </Button>
            <Button
              type="submit"
              disabled={isPending}
              className="bg-purple-600 hover:bg-purple-800 text-white rounded-xl h-10 px-5 text-sm font-normal flex items-center gap-1.5 shadow-md shadow-purple-600/20 cursor-pointer"
            >
              {isPending ? (
                <>
                  <Loader2 className="size-4 animate-spin" />
                  তৈরি হচ্ছে...
                </>
              ) : (
                <>
                  <Send className="size-4" />
                  সাবমিট করুন
                </>
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
