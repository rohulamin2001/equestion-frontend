const STEPS = [
  {
    step: "১",
    title: "PDF নির্বাচন",
    desc: "আপনার ডিভাইস থেকে PDF নির্বাচন করুন।",
  },
  {
    step: "২",
    title: "Password সেট",
    desc: "PDF খোলার জন্য একটি password দিন।",
  },
  {
    step: "৩",
    title: "সুরক্ষিত PDF",
    desc: "PDF encrypt হয়ে সরাসরি আপনার ডিভাইসে download হবে।",
  },
];

export default function HowItWorks() {
  return (
    <div className="bg-glass p-5 sm:p-6 rounded-2xl border border-black/[0.05] backdrop-blur-md shadow-sm space-y-4">
      <h2 className="text-base sm:text-lg font-bold text-slate-800">
        কীভাবে কাজ করে?
      </h2>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {STEPS.map((item) => (
          <div
            key={item.step}
            className="p-4 rounded-2xl bg-white/60 border border-black/[0.04] space-y-2"
          >
            <span className="inline-flex size-8 rounded-xl bg-[#900EB0]/10 text-[#900EB0] font-bold text-sm items-center justify-center">
              {item.step}
            </span>
            <h3 className="text-sm font-bold text-slate-800">{item.title}</h3>
            <p className="text-xs text-slate-600 leading-relaxed">{item.desc}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
