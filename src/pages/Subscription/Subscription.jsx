import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { useQuery } from "@tanstack/react-query";
import {
  Calendar,
  Check,
  ChevronRight,
  Copy,
  CreditCard,
  Crown,
  Gift,
  Loader2,
  PackageOpen,
  Receipt,
  ShieldCheck,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { translateSubscriptionKey } from "../../constants/subscriptions";
import { useUserContext } from "../../context/UserContext";
import { useAcademicConfig } from "../../hooks/useAcademicConfig";
import apiClient from "../../lib/apiClient";
import { doesSubscriptionUnlockSubject } from "../../utils/subscriptionAccess";
import PricingExperience from "./components/PricingExperience";
import {
  calculateCustomSubjectPricing,
  getAvailableVersions,
  PACKAGE_CATEGORIES,
} from "./constants/pricingConstants";
import { useSubscription } from "./hook/useSubscription";
import { formatBdt } from "./utils/formatPackagePrice";

export default function Subscription() {
  const { refreshProfile } = useUserContext();
  const navigate = useNavigate();

  const {
    packages: packagesList,
    coupons: couponsList,
    activeVersions: packageActiveVersions,
    loadingPackages: packagesLoading,
    mySubscriptions: userSubs,
    loadingSubscriptions: subsLoading,
    validateCoupon,
    purchaseSubscription,
    checkoutMutation,
  } = useSubscription();

  const { config } = useAcademicConfig();
  const availableVersions = getAvailableVersions(config, packageActiveVersions);

  const activeSubs = userSubs.filter(
    (sub) =>
      sub.isActive && !sub.isSuspended && new Date(sub.endDate) >= new Date(),
  );

  const [selectedClass, setSelectedClass] = useState("Class 6");
  const [selectedSubjects, setSelectedSubjects] = useState([]);
  const [selectedVersion, setSelectedVersion] = useState("Bangla");

  const effectiveVersion = availableVersions.some(
    (v) => v.id === selectedVersion,
  )
    ? selectedVersion
    : (availableVersions[0]?.id ?? "Bangla");

  const packagesById = useMemo(() => {
    const map = new Map();
    for (const p of packagesList) {
      if (p?.id) map.set(p.id, p);
    }
    return map;
  }, [packagesList]);

  const [checkoutPkg, setCheckoutPkg] = useState(null);
  const [couponCode, setCouponCode] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [couponError, setCouponError] = useState("");
  const [showCouponInput, setShowCouponInput] = useState(false);
  const [showCheckoutItems, setShowCheckoutItems] = useState(false);

  const couponLoading = validateCoupon.isPending;
  const loading = checkoutMutation.isPending || purchaseSubscription.isPending;

  const formatDate = (dateStr) => {
    if (!dateStr) return "";
    const d = new Date(dateStr);
    const day = String(d.getDate()).padStart(2, "0");
    const month = String(d.getMonth() + 1).padStart(2, "0");
    const year = d.getFullYear();
    return `${day}/${month}/${year}`;
  };

  const getCouponScopeText = (coupon) => {
    if (!coupon.targetType || coupon.targetType === "All") {
      return "গ্লোবাল (সব প্যাকেজ)";
    }
    if (coupon.targetType === "Category") {
      const cat = packageCategories.find((c) => c.id === coupon.targetId);
      return cat ? `${cat.label}` : `ক্যাটাগরি: ${coupon.targetId}`;
    }
    if (coupon.targetType === "Package") {
      const pkg = packagesList?.find((p) => p.id === coupon.targetId);
      return pkg ? `প্যাকেজ: ${pkg.title}` : `প্যাকেজ: ${coupon.targetId}`;
    }
    return "গ্লোবাল (সব প্যাকেজ)";
  };

  const packageCategories = PACKAGE_CATEGORIES;

  // Auto-apply referral/affiliate coupon stored in session/local storage on package select
  useEffect(() => {
    if (!checkoutPkg) return;

    let isMounted = true;
    try {
      const savedCoupon =
        sessionStorage.getItem("sp_affiliate_coupon") ||
        localStorage.getItem("sp_affiliate_coupon");

      if (savedCoupon && !appliedCoupon) {
        const cleanSaved = savedCoupon.trim().toUpperCase();
        setTimeout(() => {
          if (!isMounted) return;
          setCouponCode(cleanSaved);
          setShowCouponInput(true);
        }, 0);

        validateCoupon
          .mutateAsync({
            code: cleanSaved,
            packageId: checkoutPkg.id,
            version: checkoutPkg.version,
            cartTotal: checkoutPkg.price,
          })
          .then((res) => {
            if (!isMounted) return;
            setAppliedCoupon(res);
            setCouponError("");
            toast.success(`রেফারেল কুপন কোড (${cleanSaved}) স্বয়ংক্রিয়ভাবে প্রয়োগ করা হয়েছে!`);
          })
          .catch((err) => {
            console.warn("Auto-applied coupon failed validation:", err);
          });
      }
    } catch (err) {
      console.warn("Coupon auto-apply check error:", err);
    }

    return () => {
      isMounted = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [checkoutPkg]);

  const handleApplyCoupon = async () => {
    if (!couponCode.trim()) {
      setCouponError("কুপন কোড লিখুন");
      return;
    }
    setCouponError("");
    try {
      const res = await validateCoupon.mutateAsync({
        code: couponCode,
        packageId: checkoutPkg.id,
        version: checkoutPkg.version,
        cartTotal: checkoutPkg.price,
      });
      setAppliedCoupon(res);
      toast.success("কুপন কোড সফলভাবে প্রয়োগ করা হয়েছে!");
    } catch (err) {
      console.error("Coupon validation error:", err);
      setCouponError(
        err.response?.data?.error || "কুপন কোডটি অবৈধ বা মেয়াদোত্তীর্ণ",
      );
      setAppliedCoupon(null);
    }
  };

  const handleRemoveCoupon = () => {
    setCouponCode("");
    setAppliedCoupon(null);
    setCouponError("");
    try {
      sessionStorage.removeItem("sp_affiliate_coupon");
      localStorage.removeItem("sp_affiliate_coupon");
    } catch (err) {
      console.warn("Failed to clear coupon storage:", err);
    }
  };

  const handleConfirmPurchase = async () => {
    const payload = checkoutPkg.isSubjectPackList
      ? {
          purchaseType: "Subject",
          packageIds: checkoutPkg.packageIds,
          version: checkoutPkg.version,
          couponCode: appliedCoupon ? appliedCoupon.code : undefined,
          idempotencyKey: crypto.randomUUID(),
        }
      : checkoutPkg.isSubjectPack
        ? {
            purchaseType: "Subject",
            subjectIds: checkoutPkg.subjectIds,
            version: checkoutPkg.version,
            couponCode: appliedCoupon ? appliedCoupon.code : undefined,
            idempotencyKey: crypto.randomUUID(),
          }
        : {
            purchaseType: "Package",
            packageId: checkoutPkg.id,
            classNames: checkoutPkg.classes,
            version: checkoutPkg.version,
            couponCode: appliedCoupon ? appliedCoupon.code : undefined,
            idempotencyKey: crypto.randomUUID(),
          };

    try {
      const res = await checkoutMutation.mutateAsync(payload);

      if (res.isFree) {
        toast.success(
          res.message || `${checkoutPkg.title} সফলভাবে সক্রিয় করা হয়েছে!`,
        );
        setCheckoutPkg(null);
        setAppliedCoupon(null);
        setCouponCode("");
        setShowCheckoutItems(false);
        setSelectedSubjects([]);
        refreshProfile();
      } else if (res.redirectUrl) {
        toast.loading("পেমেন্ট গেটওয়েতে রিডাইরেক্ট করা হচ্ছে...", {
          duration: 3000,
        });
        window.location.href = res.redirectUrl;
      } else {
        toast.success("পেমেন্ট রিকোয়েস্ট তৈরি হয়েছে!");
      }
    } catch (err) {
      console.error("Purchase error:", err);
      toast.error(
        err.response?.data?.error || "ক্রয় সম্পন্ন করতে ব্যর্থ হয়েছে",
      );
    }
  };

  const handleSubjectCheckout = () => {
    if (selectedSubjects.length === 0) return;
    const pricing = calculateCustomSubjectPricing(selectedSubjects.length);

    setCheckoutPkg({
      id: "subject-custom-pack",
      title: `কাস্টম বিষয় প্যাক (${selectedSubjects.length} টি বিষয় • ৳${pricing.unitPrice}/বিষয়)`,
      price: pricing.totalPrice,
      originalPrice: pricing.totalPrice,
      classes: [...new Set(selectedSubjects.map((s) => s.className))],
      subjectIds: selectedSubjects.map((s) => s._id),
      version: effectiveVersion,
      isSubjectPack: true,
    });
  };

  const handleCheckoutSubjectPacks = (selectedPacks) => {
    if (!selectedPacks || selectedPacks.length === 0) return;
    const totalPrice = selectedPacks.reduce(
      (sum, p) => sum + Number(p.price || 0),
      0,
    );
    const totalOriginal = selectedPacks.reduce(
      (sum, p) => sum + Number(p.originalPrice ?? p.price ?? 0),
      0,
    );

    setCheckoutPkg({
      id:
        selectedPacks.length === 1
          ? selectedPacks[0].id
          : selectedPacks.map((p) => p.id).join(","),
      packageIds: selectedPacks.map((p) => p.id),
      title:
        selectedPacks.length === 1
          ? selectedPacks[0].title
          : `বিষয়ভিত্তিক প্যাকেজ (${formatBdt(selectedPacks.length)}টি)`,
      items: selectedPacks.map((p) => ({
        id: p.id,
        title: p.title,
        price: Number(p.price || 0),
      })),
      price: totalPrice,
      originalPrice: totalOriginal,
      version: effectiveVersion,
      isSubjectPackList: true,
    });
    setShowCheckoutItems(false);
  };

  const {
    data: allSubjects = [],
    isLoading: subjectsLoading,
    isError: subjectsError,
  } = useQuery({
    queryKey: ["subscriptionSubjects", selectedClass, effectiveVersion],
    queryFn: async () => {
      const params = { version: effectiveVersion };
      if (selectedClass && selectedClass !== "all") {
        params.className = selectedClass;
      }
      const res = await apiClient.get("/subjects", { params });
      return res.data?.subjects || [];
    },
    staleTime: 5 * 60 * 1000,
  });

  const handleChangeVersion = (verId) => {
    setSelectedVersion(verId);
    setSelectedSubjects([]);
  };

  const handleToggleSubject = (subObj) => {
    setSelectedSubjects((prev) =>
      prev.some((s) => s._id === subObj._id)
        ? prev.filter((s) => s._id !== subObj._id)
        : [...prev, subObj],
    );
  };

  const handleRemoveSelectedSubject = (subId) => {
    setSelectedSubjects((prev) => prev.filter((s) => s._id !== subId));
  };

  const isSubjectSubscribed = (subObj) => {
    if (!subObj) return false;
    return userSubs.some((sub) =>
      doesSubscriptionUnlockSubject(
        sub,
        {
          subjectId: subObj._id,
          subjectName: subObj.subjectName,
          subjectClassName: subObj.className,
          subjectVersion: subObj.version || "Bangla",
        },
        packagesById,
      ),
    );
  };

  return (
    <div className="space-y-6 max-w-6xl mx-auto pb-12 font-sans">
      {/* Page Header */}
      <div className="bg-glass p-6 rounded-2xl border shadow-sm flex items-center gap-4">
        <div className="p-3 bg-purple-50 border border-purple-200/60 text-primary rounded-2xl shrink-0">
          <Crown className="size-6 text-primary" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-slate-800 tracking-tight flex items-center gap-2">
            সাবস্ক্রিপশন ও প্যাকেজ
          </h1>
          <p className="text-slate-500 text-sm mt-1">
            আপনার বর্তমান প্যাকেজের স্থিতি, কুপন ছাড় এবং নতুন লাইসেন্স ক্রয়
            করুন।
          </p>
        </div>
      </div>

      {/* Current Active Subscriptions Status */}
      <div className="bg-glass rounded-2xl p-6 border shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-base font-semibold text-slate-800 flex items-center gap-2">
            <ShieldCheck className="size-5 text-primary" />
            <span>আপনার সক্রিয় লাইসেন্স সমূহ</span>
          </h2>
          <button
            type="button"
            onClick={() => navigate("/dashboard/profile?tab=subscriptions")}
            className="inline-flex h-9 items-center gap-1.5 px-3.5 rounded-xl bg-white border border-slate-200 text-slate-700 text-xs sm:text-sm font-normal font-bengali cursor-pointer"
          >
            <Receipt className="size-4 text-primary" />
            <span>লেনদেন ও ইনভয়েস</span>
          </button>
        </div>

        {subsLoading ? (
          <div className="flex justify-center py-8">
            <Loader2 className="size-7 animate-spin text-primary" />
          </div>
        ) : activeSubs.length === 0 ? (
          <div className="p-5 rounded-xl border border-purple-100 bg-purple-50/40 flex items-start gap-3">
            <PackageOpen className="size-5 text-primary mt-0.5" />
            <div>
              <p className="text-sm font-semibold text-slate-800">
                কোনো সক্রিয় লাইসেন্স পাওয়া যায়নি
              </p>
              <p className="text-xs text-slate-500 mt-0.5 font-medium">
                প্রশ্নপত্র তৈরির সম্পূর্ণ অ্যাক্সেস পেতে নিচের প্যাকেজ বা বিষয়
                ক্রয় করুন।
              </p>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {activeSubs.map((sub, idx) => (
              <div
                key={idx}
                className="border border-purple-200/60 bg-purple-50/40 p-4 rounded-2xl flex items-center justify-between shadow-sm hover:shadow-md transition-all gap-4"
              >
                <div className="flex flex-col gap-2">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="px-2.5 py-0.5 text-[11px] font-semibold rounded-md bg-primary text-white shadow-sm shrink-0">
                      {sub.purchaseType === "Package"
                        ? "গ্রুপ প্যাক"
                        : sub.purchaseType === "Class"
                          ? "শ্রেণি প্যাক"
                          : "বিষয় প্যাক"}
                    </span>
                    <span className="text-xs font-semibold text-slate-800">
                      {sub.purchaseType === "Package"
                        ? packagesList.find((p) => p.id === sub.packageId)
                            ?.title || translateSubscriptionKey(sub.packageId)
                        : sub.purchaseType === "Class"
                          ? sub.classNames
                              ?.map((c) => translateSubscriptionKey(c))
                              .join(", ") || ""
                          : "একক বিষয়"}
                    </span>
                  </div>
                  {sub.purchaseType === "Subject" && sub.subjectIds && (
                    <p className="text-xs text-slate-500 font-medium">
                      বিষয়:{" "}
                      <span className="font-semibold text-slate-700">
                        {sub.subjectIds.map((s) => s.subjectName).join(", ")}
                      </span>
                    </p>
                  )}
                  <div className="flex items-center gap-1.5 text-xs text-slate-500 font-medium">
                    <Calendar className="size-3.5 text-primary shrink-0" />
                    <span>মেয়াদ শেষ: {formatDate(sub.endDate)}</span>
                  </div>
                </div>
                <div className="size-9 rounded-xl bg-emerald-50 text-emerald-600 border border-emerald-200/60 flex items-center justify-center shrink-0">
                  <Check className="size-4.5" />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Active Coupons Showcase - Gorgeous Banner */}
      {couponsList.length > 0 && (
        <div className="rounded-2xl p-6 text-white bg-gradient-to-r from-purple-600 via-purple-700 to-purple-900 shadow-lg relative overflow-hidden group">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(255,255,255,0.12),transparent)] pointer-events-none" />
          <div className="relative flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="space-y-2 max-w-lg text-left">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-white/15 backdrop-blur-md rounded-full text-[10px] font-semibold tracking-wider uppercase border border-white/20">
                <Gift className="size-3.5 text-yellow-300 animate-bounce" />
                <span>বিশেষ কুপন ছাড়</span>
              </span>
              <h2 className="text-xl font-bold tracking-tight">
                কুপন কোড ব্যবহার করে অতিরিক্ত ছাড় পান!
              </h2>
              <p className="text-xs text-white/80 leading-relaxed font-medium">
                নিচের কুপন কোডগুলোর যেকোনো একটি কপি করুন এবং পেমেন্ট করার সময়
                ব্যবহার করে অফার উপভোগ করুন।
              </p>
            </div>

            <div className="flex flex-wrap gap-3 items-center">
              {couponsList.map((coupon, idx) => (
                <div
                  key={idx}
                  className="bg-white/10 backdrop-blur-md border border-white/20 rounded-xl p-3.5 flex items-center justify-between gap-4 shadow-sm hover:bg-white/15 transition-all min-w-[260px]"
                >
                  <div className="space-y-1 text-left flex-1">
                    <div className="flex items-center gap-2 justify-between">
                      <span className="text-xs font-semibold text-yellow-300 uppercase tracking-wide">
                        {coupon.discountType === "Percentage"
                          ? `${coupon.value}% ছাড়`
                          : `${coupon.value}৳ ছাড়`}
                      </span>
                      {coupon.minCartAmount > 0 && (
                        <span className="text-[10px] text-white/90 font-medium bg-white/10 px-2 py-0.5 rounded-md border border-white/10">
                          ৳{coupon.minCartAmount} ক্রয়ে
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-sm font-semibold tracking-widest text-white select-all bg-black/20 px-2.5 py-0.5 rounded-lg border border-white/10">
                        {coupon.code}
                      </span>
                    </div>
                    <div className="text-[10px] text-white/90 font-medium mt-1 bg-white/10 border border-white/10 px-2 py-0.5 rounded-md block text-center">
                      {getCouponScopeText(coupon)}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard.writeText(coupon.code);
                      toast.success(`"${coupon.code}" কুপন কোড কপি করা হয়েছে!`);
                    }}
                    className="p-2.5 bg-white/10 hover:bg-white text-white hover:text-purple-800 rounded-xl transition duration-200 cursor-pointer shrink-0"
                    title="কোড কপি করুন"
                  >
                    <Copy className="size-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Redesigned 3-Tab Pricing & Subject Experience */}
      <div className="rounded-2xl border border-slate-200/70 overflow-hidden shadow-sm">
        <PricingExperience
          packages={packagesList}
          loadingPackages={packagesLoading}
          availableVersions={availableVersions}
          effectiveVersion={effectiveVersion}
          onChangeVersion={handleChangeVersion}
          activeSubs={activeSubs}
          allSubjects={allSubjects}
          subjectsLoading={subjectsLoading}
          subjectsError={subjectsError}
          selectedSubjectClass={selectedClass}
          onChangeSubjectClass={setSelectedClass}
          selectedSubjects={selectedSubjects}
          onToggleSubject={handleToggleSubject}
          onRemoveSelectedSubject={handleRemoveSelectedSubject}
          isSubjectSubscribed={isSubjectSubscribed}
          onSelectPackage={setCheckoutPkg}
          onCheckoutSubjectPacks={handleCheckoutSubjectPacks}
          onCheckoutCustomSubjects={handleSubjectCheckout}
          isPurchasing={loading}
        />
      </div>

      {/* Checkout & Coupon Modal */}
      <Dialog
        open={!!checkoutPkg}
        onOpenChange={(open) => {
          if (!open && !loading) {
            setCheckoutPkg(null);
            setAppliedCoupon(null);
            setCouponCode("");
            setShowCouponInput(false);
            setShowCheckoutItems(false);
          }
        }}
      >
        <DialogContent
          from="top"
          showCloseButton={!loading}
          className="max-w-md p-0 border border-slate-200/50 overflow-hidden bg-glass-elevated backdrop-blur-xl shadow-2xl rounded-2xl relative font-sans"
        >
          <div className="pl-6 pr-12 pt-6 pb-5 border-b border-slate-100 flex items-start gap-4 text-left">
            <div className="p-2.5 bg-purple-50 border border-purple-100 text-primary rounded-xl shrink-0 shadow-sm mt-0.5">
              <CreditCard className="size-5" />
            </div>
            <div className="min-w-0 flex-1 space-y-1">
              <DialogTitle className="font-semibold text-slate-800 text-base leading-snug">
                {checkoutPkg?.title}
              </DialogTitle>
              <DialogDescription className="text-slate-400 text-xs font-normal leading-relaxed uppercase tracking-wider">
                প্যাকেজ চেকআউট
              </DialogDescription>
            </div>
          </div>

          <div className="p-6 space-y-4">
            {/* Collapsible Selected Packages List (when buying multiple subject packs) */}
            {checkoutPkg?.items?.length > 1 && (
              <div className="space-y-2 text-left">
                <button
                  type="button"
                  aria-expanded={showCheckoutItems}
                  onClick={() => setShowCheckoutItems((prev) => !prev)}
                  className="flex w-full items-center justify-between gap-2 rounded-xl border border-purple-100 bg-purple-50/50 px-3.5 py-2.5 text-xs font-semibold text-primary hover:bg-purple-50 transition cursor-pointer"
                >
                  <span>
                    নির্বাচিত প্যাকেজ দেখুন (
                    {formatBdt(checkoutPkg.items.length)}টি)
                  </span>
                  <ChevronRight
                    className={`size-4 shrink-0 transform transition-transform duration-200 ${
                      showCheckoutItems ? "rotate-90" : "rotate-0"
                    }`}
                  />
                </button>

                {showCheckoutItems && (
                  <ul className="max-h-40 overflow-y-auto divide-y divide-slate-100 rounded-xl border border-slate-200/70 bg-white px-3.5 py-1 text-xs">
                    {checkoutPkg.items.map((item) => (
                      <li
                        key={item.id}
                        className="flex items-center justify-between gap-3 py-2"
                      >
                        <span className="min-w-0 truncate text-slate-700">
                          • {item.title}
                        </span>
                        <span className="shrink-0 whitespace-nowrap font-semibold text-slate-800">
                          ৳ {formatBdt(item.price)}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}

            {/* Price breakdown */}
            <div className="bg-slate-50/70 p-4 rounded-xl border border-slate-200/60 space-y-2 text-left">
              <div className="flex justify-between text-xs text-slate-500">
                <span>মূল দাম</span>
                <span className="font-semibold">
                  ৳ {formatBdt(checkoutPkg?.originalPrice)}
                </span>
              </div>
              {checkoutPkg?.discount && (
                <div className="flex justify-between text-xs text-emerald-600 font-semibold">
                  <span>
                    প্রোমো ডিসকাউন্ট ({formatBdt(checkoutPkg.discount.value)}
                    {checkoutPkg.discount.discountType === "Percentage"
                      ? "%"
                      : "৳"}
                    )
                  </span>
                  <span>-৳ {formatBdt(checkoutPkg.discount.amount)}</span>
                </div>
              )}
              {appliedCoupon && (
                <div className="flex justify-between text-xs text-primary font-semibold">
                  <span>কুপন ডিসকাউন্ট ({appliedCoupon.code})</span>
                  <span>-৳ {formatBdt(appliedCoupon.discountAmount)}</span>
                </div>
              )}
              <div className="flex justify-between text-sm text-slate-800 font-bold border-t border-slate-200/60 pt-2.5">
                <span>পরিশোধযোগ্য মোট মূল্য</span>
                <span className="text-primary">
                  {(() => {
                    const finalVal = appliedCoupon
                      ? Math.max(
                          0,
                          checkoutPkg?.price - appliedCoupon.discountAmount,
                        )
                      : checkoutPkg?.price;
                    return finalVal === 0
                      ? "ফ্রি (৳ ০)"
                      : `৳ ${formatBdt(finalVal)}`;
                  })()}
                </span>
              </div>
            </div>

            {/* Coupon Code Section */}
            {checkoutPkg?.price > 0 && (
              <div className="space-y-2 text-left">
                <button
                  type="button"
                  onClick={() => setShowCouponInput(!showCouponInput)}
                  className="flex items-center gap-1 text-xs font-semibold text-primary hover:text-purple-800 transition focus:outline-none cursor-pointer tracking-wide select-none"
                >
                  <span>কুপন কোড প্রয়োগ করুন</span>
                  <ChevronRight
                    className={`size-4 transform transition-transform duration-250 ${
                      showCouponInput ? "rotate-90" : "rotate-0"
                    }`}
                  />
                </button>

                {showCouponInput && (
                  <div className="flex gap-2 animate-in fade-in duration-200 mt-2">
                    <input
                      type="text"
                      placeholder="SAVE20"
                      value={couponCode}
                      onChange={(e) =>
                        setCouponCode(e.target.value.toUpperCase())
                      }
                      disabled={appliedCoupon || couponLoading}
                      className="flex-1 px-4 h-11 bg-white border border-slate-200 rounded-xl text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-purple-100 focus:border-primary transition-all text-slate-800 uppercase"
                    />
                    {appliedCoupon ? (
                      <button
                        type="button"
                        onClick={handleRemoveCoupon}
                        className="px-4 h-11 bg-rose-50 text-rose-600 hover:bg-rose-100 transition rounded-xl text-xs font-semibold cursor-pointer border border-rose-100"
                      >
                        মুছে ফেলুন
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={handleApplyCoupon}
                        disabled={couponLoading || !couponCode.trim()}
                        className="px-4 h-11 bg-purple-50 text-purple-700 hover:bg-purple-100 disabled:bg-slate-50 disabled:text-slate-400 transition rounded-xl text-xs font-semibold flex items-center gap-1.5 cursor-pointer shadow-sm border border-purple-100/60"
                      >
                        {couponLoading && (
                          <Loader2 className="size-3.5 animate-spin" />
                        )}
                        <span>প্রয়োগ করুন</span>
                      </button>
                    )}
                  </div>
                )}
                {couponError && (
                  <p className="text-[11px] text-rose-500 font-semibold mt-1">
                    {couponError}
                  </p>
                )}
              </div>
            )}

            {/* Actions */}
            <div className="flex gap-3 pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => {
                  setCheckoutPkg(null);
                  setAppliedCoupon(null);
                  setCouponCode("");
                  setShowCouponInput(false);
                  setShowCheckoutItems(false);
                }}
                className="flex-1 py-2.5 bg-slate-50 hover:bg-slate-100 border border-slate-200/60 transition rounded-xl text-xs font-semibold text-slate-600 cursor-pointer"
              >
                বাতিল করুন
              </button>
              <button
                type="button"
                onClick={handleConfirmPurchase}
                disabled={loading}
                className="flex-1 py-2.5 bg-gradient-to-r from-purple-600 to-purple-800 hover:from-purple-700 hover:to-purple-900 transition rounded-xl text-xs font-semibold text-white shadow-md shadow-purple-200 flex items-center justify-center gap-1.5 cursor-pointer"
              >
                {loading && (
                  <Loader2 className="size-4 animate-spin text-white" />
                )}
                <span>
                  {(() => {
                    const finalVal = appliedCoupon
                      ? Math.max(
                          0,
                          checkoutPkg?.price - appliedCoupon.discountAmount,
                        )
                      : checkoutPkg?.price;
                    return finalVal === 0
                      ? "বিনামূল্যে অ্যাক্টিভেট করুন"
                      : "নিশ্চিত পেমেন্ট করুন";
                  })()}
                </span>
              </button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
