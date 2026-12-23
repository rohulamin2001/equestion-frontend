import { ModalCancelButton } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogTitle,
} from "@/components/ui/dialog";
import { Printer, ShieldCheck } from "lucide-react";
import { useEffect } from "react";

const STATUS_META = {
  PAID: {
    label: "পরিশোধিত",
    className: "bg-emerald-50 text-emerald-700 border-emerald-200",
  },
  PARTIALLY_REFUNDED: {
    label: "আংশিক রিফান্ড",
    className: "bg-amber-50 text-amber-700 border-amber-200",
  },
  REFUNDED: {
    label: "রিফান্ডকৃত",
    className: "bg-slate-100 text-slate-700 border-slate-200",
  },
};

const VERSION_LABELS = {
  Bangla: "বাংলা ভার্সন",
  English: "ইংরেজি ভার্সন",
  Madrasah: "মাদ্রাসা ভার্সন",
};

function formatBnDate(dateVal) {
  if (!dateVal) return "—";
  const d = new Date(dateVal);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleDateString("bn-BD", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

function formatBdt(amount) {
  const num = Number(amount || 0);
  return `৳${num.toLocaleString("bn-BD")}`;
}

export default function PaymentInvoiceModal({
  open,
  onClose,
  payment,
  subscriber,
}) {
  useEffect(() => {
    const clearPrintMode = () => {
      delete document.body.dataset.printMode;
    };
    window.addEventListener("afterprint", clearPrintMode);
    return () => {
      window.removeEventListener("afterprint", clearPrintMode);
      clearPrintMode();
    };
  }, []);

  if (!payment) return null;

  const statusInfo = STATUS_META[payment.status] || {
    label: payment.status,
    className: "bg-slate-100 text-slate-700 border-slate-200",
  };

  const customerName =
    subscriber?.institutionName ||
    subscriber?.fullName ||
    `${subscriber?.firstName || ""} ${subscriber?.lastName || ""}`.trim() ||
    "গ্রাহক";

  const itemTitle =
    payment.packageTitle ||
    (payment.purchaseType === "Class" && payment.classNames?.length > 0
      ? `শ্রেণি প্যাক (${payment.classNames.join(", ")})`
      : payment.subjectCount > 0
        ? `বিষয় প্যাক (${payment.subjectCount.toLocaleString("bn-BD")}টি বিষয়)`
        : "সাবস্ক্রিপশন প্যাকেজ");

  const handlePrint = () => {
    document.body.dataset.printMode = "invoice";
    window.print();
    setTimeout(() => {
      delete document.body.dataset.printMode;
    }, 1000);
  };

  return (
    <Dialog open={open} onOpenChange={(val) => !val && onClose?.()}>
      <DialogContent
        showCloseButton={false}
        className="max-w-lg p-0 rounded-2xl overflow-hidden bg-white border border-slate-200 shadow-2xl"
      >
        <DialogTitle className="sr-only">
          পেমেন্ট ইনভয়েস {payment.orderNumber || payment.invoiceNumber || ""}
        </DialogTitle>
        <DialogDescription className="sr-only">
          স্মার্ট প্রশ্নব্যাংকের পেমেন্ট রসিদ ও ট্রানজেকশন বিবরণ
        </DialogDescription>

        <div id="printable-invoice" className="p-6 space-y-5 font-bengali bg-white">
          {/* Header */}
          <div className="flex items-start justify-between gap-4 border-b border-slate-200 pb-4">
            <div className="space-y-0.5">
              <h2 className="text-lg font-semibold text-slate-900">
                স্মার্ট প্রশ্নব্যাংক
              </h2>
              <p className="text-xs text-slate-500">
                সিডস্টোর বাজার, ভালুকা–২২৪০, ময়মনসিংহ
              </p>
              <p className="text-xs text-slate-500 font-sans">
                support@smartproshnobank.com
              </p>
              <p className="text-xs text-slate-500 font-sans">
                Help: 09658737034
              </p>
            </div>

            <div className="text-right space-y-1 shrink-0">
              <span className="inline-block px-2.5 py-0.5 rounded-full bg-purple-50 text-primary border border-purple-200 text-xs font-normal">
                INVOICE / পেমেন্ট রসিদ
              </span>
              <p className="text-xs font-medium text-slate-800 font-mono">
                {payment.orderNumber || "—"}
              </p>
              <p className="text-xs text-slate-500">
                তারিখ: {formatBnDate(payment.paidAt || payment.createdAt)}
              </p>
            </div>
          </div>

          {/* Customer & Transaction Metadata */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs bg-slate-50 rounded-xl p-4 border border-slate-200/80">
            <div className="space-y-1">
              <p className="text-xs font-medium text-slate-500">গ্রাহকের তথ্য</p>
              <p className="text-sm font-medium text-slate-800">
                {customerName}
              </p>
              {subscriber?.phoneNumber && (
                <p className="text-xs text-slate-600 font-sans">
                  {subscriber.phoneNumber}
                </p>
              )}
            </div>

            <div className="sm:text-right space-y-1">
              <p className="text-xs font-medium text-slate-500">পেমেন্ট অবস্থা</p>
              <div>
                <span
                  className={`inline-block px-2.5 py-0.5 rounded-full border text-xs font-normal ${statusInfo.className}`}
                >
                  {statusInfo.label}
                </span>
              </div>
              <p className="text-xs text-slate-600">
                মাধ্যম: {payment.paymentMethod || payment.gateway || "অনলাইন"}
              </p>
            </div>
          </div>

          {/* Gateway IDs */}
          <div className="rounded-xl border border-slate-200/80 p-3.5 space-y-2 text-xs">
            <div className="flex items-center justify-between gap-3">
              <span className="text-slate-500">ইনভয়েস নম্বর:</span>
              <span className="text-slate-800 font-mono break-all text-right">
                {payment.invoiceNumber || "—"}
              </span>
            </div>
            <div className="flex items-center justify-between gap-3">
              <span className="text-slate-500">ট্রানজেকশন আইডি (TrxID):</span>
              <span className="text-slate-800 font-mono break-all text-right">
                {payment.trxId || "—"}
              </span>
            </div>
          </div>

          {/* Pricing Breakdown */}
          <div className="border border-slate-200 rounded-xl overflow-hidden text-xs sm:text-sm">
            <table className="w-full border-collapse">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 text-xs">
                <tr>
                  <th className="px-4 py-2.5 text-left font-medium">বিবরণ</th>
                  <th className="px-4 py-2.5 text-right font-medium">পরিমাণ</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                <tr>
                  <td className="px-4 py-3">
                    <p className="font-medium text-slate-800">{itemTitle}</p>
                    {payment.version && (
                      <p className="text-xs text-slate-500 mt-0.5">
                        {VERSION_LABELS[payment.version] || payment.version} • মেয়াদ: ১ বছর
                      </p>
                    )}
                  </td>
                  <td className="px-4 py-3 text-right text-slate-700 whitespace-nowrap">
                    {formatBdt(payment.originalAmount)}
                  </td>
                </tr>

                {Number(payment.discountAmount) > 0 && (
                  <tr>
                    <td className="px-4 py-2.5 text-emerald-700">
                      ডিসকাউন্ট
                      {payment.couponCode ? ` (${payment.couponCode})` : ""}
                    </td>
                    <td className="px-4 py-2.5 text-right text-emerald-700 whitespace-nowrap">
                      -{formatBdt(payment.discountAmount)}
                    </td>
                  </tr>
                )}

                <tr className="bg-slate-50/70">
                  <td className="px-4 py-3 font-medium text-slate-900">
                    সর্বমোট পরিশোধিত
                  </td>
                  <td className="px-4 py-3 text-right font-semibold text-slate-900 whitespace-nowrap">
                    {formatBdt(payment.amount)}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <div className="flex items-center gap-2 text-xs text-slate-500 pt-1">
            <ShieldCheck className="size-4 text-emerald-600 shrink-0" />
            <span>
              এটি স্মার্ট প্রশ্নব্যাংক কর্তৃক স্বয়ংক্রিয়ভাবে যাচাইকৃত ডিজিটাল
              পেমেন্ট রসিদ।
            </span>
          </div>
        </div>

        <DialogFooter className="px-6 py-3.5 border-t border-slate-100 bg-slate-50/60 flex flex-col-reverse sm:flex-row justify-end gap-2 print:hidden">
          <DialogClose asChild>
            <ModalCancelButton className="font-normal font-bengali">
              বন্ধ করুন
            </ModalCancelButton>
          </DialogClose>
          <button
            type="button"
            onClick={handlePrint}
            className="inline-flex h-10 items-center justify-center gap-2 px-5 rounded-xl bg-primary text-white text-sm font-normal font-bengali cursor-pointer"
          >
            <Printer className="size-4" />
            <span>প্রিন্ট / PDF ডাউনলোড</span>
          </button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
