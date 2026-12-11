export const NAV_LINKS = [
  { href: "#home", label: "হোম" },
  { href: "#platform", label: "ফিচার" },
  { href: "#workflow", label: "কীভাবে কাজ করে" },
  { href: "#omr", label: "মূল্যায়ন" },
  { href: "/pricing", label: "প্রাইসিং" },
  { href: "/books", label: "বই" },
  { href: "#faq", label: "FAQ" },
  { href: "/contact", label: "যোগাযোগ" },
];

export const HERO_HIGHLIGHTS = [
  {
    id: 1,
    step: "১",
    text: "২ লক্ষাধিক শিক্ষক নিয়মিত ব্যবহার করছে",
  },
  {
    id: 2,
    step: "২",
    text: "১ ক্লিকে প্রশ্ন, শিট, সাজেশন, অনলাইন পরীক্ষা তৈরি",
  },
  {
    id: 3,
    step: "৩",
    text: "১০ লক্ষাধিক নির্ভুল ও ইউনিক প্রশ্নের ডাটাবেজ",
  },
  {
    id: 4,
    step: "৪",
    text: "টাইপিং ও প্রুফ রিডিংয়ের ঝামেলা নাই",
  },
];

export const FEATURES = [
  {
    id: "qgen",
    title: "অধ্যায়ভিত্তিক প্রশ্নপত্র তৈরি",
    description:
      "শ্রেণি, বিষয়, অধ্যায় ও প্রশ্নের ধরন নির্বাচন করে দ্রুত তৈরি করুন সম্পূর্ণ প্রশ্নপত্র।",
    icon: "FileQuestion",
    span: false,
  },
  {
    id: "omr",
    title: "OMR তৈরি ও মূল্যায়ন",
    description:
      "১০–১০০টি প্রশ্নের কাস্টম OMR তৈরি করুন এবং স্ক্যান করে স্বয়ংক্রিয়ভাবে মূল্যায়ন করুন।",
    icon: "ScanLine",
    span: false,
  },
  {
    id: "lecture",
    title: "লেকচার শীট",
    description:
      "শিক্ষার্থীদের জন্য সুন্দর ও সংগঠিত লেকচার শীট তৈরি ও সংরক্ষণ করুন।",
    icon: "BookOpen",
    span: false,
  },
  {
    id: "routine",
    title: "ক্লাস রুটিন",
    description:
      "শিক্ষক ও শিক্ষার্থীদের জন্য সহজে ক্লাস রুটিন তৈরি ও পরিচালনা করুন।",
    icon: "CalendarClock",
    span: false,
  },
  {
    id: "exam",
    title: "অনলাইন পরীক্ষা",
    description:
      "ব্যাচ বা শ্রেণিভিত্তিক অনলাইন পরীক্ষা তৈরি করুন এবং ফলাফল ও পারফরম্যান্স বিশ্লেষণ করুন।",
    icon: "ClipboardCheck",
    span: true,
  },
  {
    id: "bank",
    title: "প্রশ্নব্যাংক",
    description:
      "বিষয়, অধ্যায়, টপিক, বোর্ড ও প্রশ্নের ধরন অনুযায়ী প্রশ্ন খুঁজে দ্রুত প্রশ্নপত্র তৈরি করুন।",
    icon: "Library",
    span: false,
  },
];

export const PLATFORM_TOOLS = [
  "Question Paper Generator",
  "OMR Evaluator",
  "Online Exam",
  "Lecture Sheet",
  "Class Routine",
  "Question Bank",
];

export const PLATFORM_TOOLS_DATA = [
  {
    id: "qgen",
    title: "প্রশ্নপত্র জেনারেটর",
    subtitle: "Question Paper Generator",
    description: "অধ্যায়ভিত্তিক MCQ ও CQ প্রশ্নপত্র দ্রুত তৈরি ও কাস্টমাইজেশন",
    icon: "FileQuestion",
    badge: "পপুলার",
  },
  {
    id: "omr",
    title: "OMR মূল্যায়ন",
    subtitle: "OMR Evaluator",
    description:
      "মোবাইল ও স্ক্যানার দিয়ে মুহূর্তে ওএমআর শিট স্বয়ংক্রিয় স্ক্যান",
    icon: "ScanLine",
    badge: "অটোমেশন",
  },
  {
    id: "exam",
    title: "অনলাইন পরীক্ষা",
    subtitle: "Online Exam System",
    description:
      "ব্যাচভিত্তিক রিয়েল-টাইম অনলাইন এক্সাম ও স্বয়ংক্রিয় রেজাল্ট",
    icon: "Laptop",
    badge: "লাইভ",
  },
  {
    id: "lecture",
    title: "লেকচার শীট",
    subtitle: "Lecture Sheet Builder",
    description:
      "শিক্ষার্থীদের জন্য নিখুঁত ও প্রফেশনাল হ্যান্ডনোট ও লেকচার শীট",
    icon: "BookOpen",
    badge: "স্মার্ট",
  },
  {
    id: "routine",
    title: "ক্লাস রুটিন",
    subtitle: "Class Routine Manager",
    description:
      "স্মার্ট ও ঝামেলামুক্ত ক্লাস রুটিন তৈরি ও সময়সূচী ব্যবস্থাপনা",
    icon: "CalendarClock",
    badge: "সহজ",
  },
  {
    id: "bank",
    title: "সমৃদ্ধ প্রশ্নব্যাংক",
    subtitle: "Question Bank",
    description:
      "১০ লক্ষাধিক নির্ভুল প্রশ্ন, বোর্ড প্রশ্ন ও টপিকওয়াইজ ফিল্টারিং",
    icon: "Library",
    badge: "বিশাল",
  },
];

export const QGEN_BULLETS = [
  "অধ্যায়ভিত্তিক প্রশ্ন নির্বাচন",
  "MCQ ও CQ প্রশ্ন",
  "Board Question filtering",
  "Difficulty selection",
  "Question randomization",
  "Custom header & logo",
  "Watermark",
  "PDF export",
  "Print ready layout",
];

export const OMR_BULLETS = [
  "১০–১০০ প্রশ্নের OMR",
  "মোবাইল ক্যামেরা / স্ক্যানার সাপোর্ট",
  "সঠিক / ভুল / unanswered detection",
  "Negative marking",
  "Multiple marking detection",
  "Automatic result calculation",
  "Student-wise result",
];

export const EXAM_BULLETS = [
  "Batch-based exam",
  "Secure exam link",
  "Online MCQ examination",
  "Automatic result",
  "Performance analytics",
  "Offline printable version",
];

export const WORKFLOW_STEPS = [
  {
    step: "01",
    title: "প্রশ্ন নির্বাচন করুন",
    description: "শ্রেণি, বিষয়, অধ্যায় ও প্রশ্নের ধরন নির্বাচন করুন।",
    icon: "Filter",
    badge: "ফিল্টারিং ও সাবজেক্ট",
    color: "violet",
    highlights: [
      "৬ষ্ঠ থেকে দ্বাদশ শ্রেণি সমর্থিত",
      "বোর্ড ও টপিক অনুযায়ী ফিল্টার",
      "MCQ, CQ, সৃজনশীল সকল ধরন",
      "বিষয়ভিত্তিক অধ্যায় সিলেকশন",
    ],
    preview: {
      class: "দশম শ্রেণি",
      subject: "পদার্থবিজ্ঞান",
      chapter: "আলোর প্রতিফলন",
      type: "MCQ",
      count: 30,
    },
  },
  {
    step: "02",
    title: "প্রশ্নপত্র তৈরি করুন",
    description: "প্রয়োজনীয় প্রশ্ন নির্বাচন করে Generate করুন।",
    icon: "Wand2",
    badge: "স্মার্ট জেনারেটর",
    color: "purple",
    highlights: [
      "১০ লক্ষ+ প্রশ্নের ডাটাবেজ",
      "অটোমেটিক ইউনিক প্রশ্ন তৈরি",
      "রিপিট ও ডুপ্লিকেট এড়ানো হয়",
      "কাস্টম মার্কস বিভাজন সমর্থন",
    ],
    preview: {
      total: 30,
      mcq: 20,
      cq: 10,
      unique: "১০০%",
      time: "১.২ সেকেন্ড",
    },
  },
  {
    step: "03",
    title: "PDF / Print করুন",
    description: "সরাসরি PDF তৈরি করে ডাউনলোড বা প্রিন্ট করুন।",
    icon: "FileDown",
    badge: "১-ক্লিক এক্সপোর্ট",
    color: "indigo",
    highlights: [
      "A4 ফরম্যাটে তৈরি PDF",
      "ইনস্টিটিউটের লোগো ও ওয়াটারমার্ক",
      "ব্রাউজার থেকে সরাসরি প্রিন্ট",
      "বাংলা ও ইংরেজি ফন্ট সমর্থন",
    ],
    preview: {
      format: "A4 Portrait",
      watermark: "প্রতিষ্ঠানের নাম",
      pages: "৩ পৃষ্ঠা",
      logo: true,
    },
  },
  {
    step: "04",
    title: "পরীক্ষা ও মূল্যায়ন করুন",
    description: "OMR অথবা Online Exam ব্যবহার করে ফলাফল বিশ্লেষণ করুন।",
    icon: "CheckCircle2",
    badge: "অটো স্কোরিং",
    color: "emerald",
    highlights: [
      "OMR স্ক্যান করে স্বয়ংক্রিয় মূল্যায়ন",
      "অনলাইন পরীক্ষায় রিয়েলটাইম ফলাফল",
      "ব্যক্তিগত পারফরম্যান্স বিশ্লেষণ",
      "শ্রেণিভিত্তিক মেধা তালিকা তৈরি",
    ],
    preview: {
      accuracy: "৯৯.৮%",
      scanned: 45,
      avgScore: "৭২%",
      topScore: "৯৬%",
    },
  },
];

export const TARGET_USERS = [
  {
    title: "শিক্ষক",
    description: "দ্রুত প্রশ্নপত্র তৈরি ও ক্লাস পরিচালনা করুন।",
    icon: "GraduationCap",
    color: "violet",
    stat: "২০,০০০+",
    statLabel: "নিবন্ধিত শিক্ষক",
    highlights: [
      "১ ক্লিকে MCQ ও CQ প্রশ্নপত্র তৈরি",
      "লেকচার শীট ও সাজেশন প্রস্তুত করুন",
      "OMR দিয়ে তাৎক্ষণিক মূল্যায়ন করুন",
      "ক্লাস রুটিন তৈরি ও শিক্ষার্থীদের সাথে শেয়ার",
    ],
    quote: "প্রশ্নপত্র তৈরির সময় অর্ধেকে নেমে এসেছে।",
  },
  {
    title: "স্কুল / কলেজ",
    description: "পরীক্ষা, প্রশ্নব্যাংক ও মূল্যায়ন আরও সহজভাবে পরিচালনা করুন।",
    icon: "School",
    color: "purple",
    stat: "৫০০+",
    statLabel: "শিক্ষা প্রতিষ্ঠান",
    highlights: [
      "প্রতিষ্ঠানের ব্র্যান্ডিং সহ প্রশ্নপত্র",
      "সকল শিক্ষকের জন্য কেন্দ্রীয় প্রশ্নব্যাংক",
      "পরীক্ষার সময়সূচি ও ফলাফল ম্যানেজমেন্ট",
      "শ্রেণিভিত্তিক পারফরম্যান্স রিপোর্ট",
    ],
    quote: "পুরো প্রতিষ্ঠানের পরীক্ষা ব্যবস্থা একটি প্ল্যাটফর্মে।",
  },
  {
    title: "কোচিং সেন্টার",
    description: "একাধিক ব্যাচের প্রশ্নপত্র, পরীক্ষা ও ফলাফল পরিচালনা করুন।",
    icon: "Building2",
    color: "blue",
    stat: "১,০০০+",
    statLabel: "কোচিং সেন্টার",
    highlights: [
      "ব্যাচ অনুযায়ী আলাদা পরীক্ষা সেটআপ",
      "অনলাইন ও অফলাইন পরীক্ষা একসাথে",
      "শিক্ষার্থীদের প্রগ্রেস ট্র্যাকিং",
      "একাধিক শাখার জন্য কেন্দ্রীয় ড্যাশবোর্ড",
    ],
    quote: "একাধিক ব্যাচ ম্যানেজ করা এখন অনেক সহজ।",
  },
  {
    title: "শিক্ষার্থী",
    description: "অনলাইন পরীক্ষা, লেকচার শীট ও প্রস্তুতি রিসোর্স ব্যবহার করুন।",
    icon: "Users",
    color: "emerald",
    stat: "১০,০০০+",
    statLabel: "সক্রিয় শিক্ষার্থী",
    highlights: [
      "যেকোনো ডিভাইসে অনলাইন পরীক্ষায় অংশগ্রহণ",
      "তাৎক্ষণিক ফলাফল ও পারফরম্যান্স বিশ্লেষণ",
      "লেকচার শীট ও স্টাডি ম্যাটেরিয়াল অ্যাক্সেস",
      "পরীক্ষার প্রস্তুতিতে সেল্ফ-অ্যাসেসমেন্ট",
    ],
    quote: "ফোনেই পরীক্ষা দেওয়া ও রেজাল্ট দেখা সম্ভব।",
  },
];

export const TRUST_STATS = [
  { value: 1000, suffix: "+", label: "প্রশ্নপত্র" },
  { value: 500, suffix: "+", label: "শিক্ষক" },
  { value: 100, suffix: "+", label: "শিক্ষা প্রতিষ্ঠান" },
  { value: 10000, suffix: "+", label: "শিক্ষার্থী" },
];

export const SAMPLE_QUOTES = [
  {
    quote:
      "আগে একটা ৫০ নম্বরের গণিত প্রশ্ন কম্পোজ করতে ৩ ঘণ্টা লাগত। এখন ১-ক্লিকে অটো প্রশ্ন সিলেক্ট করে ২ মিনিটেই ২-কলাম PDF বের করি।",
    role: "সিনিয়র গণিত শিক্ষক",
    location: "মাধ্যমিক বিদ্যালয় • ঢাকা",
    metric: "সপ্তাহে ১২+ ঘণ্টা সাশ্রয়",
  },
  {
    quote:
      "আমাদের কোচিংয়ের প্রতিটি সাপ্তাহিক পরীক্ষায় মোবাইল দিয়ে OMR শিট স্ক্যান করে ১ ঘণ্টায় সব ব্যাচের মেরিট লিস্ট প্রকাশ করা যায়।",
    role: "একাডেমিক কো-অর্ডিনেটর",
    location: "সায়েন্স কোচিং সেন্টার • চট্টগ্রাম",
    metric: "১০০% অটো OMR মূল্যায়ন",
  },
  {
    quote:
      "একসাথে ৪টি আলাদা সেট (ক, খ, গ, ঘ) শাফেল এবং আলাদা উত্তরপত্র তৈরি হওয়ায় পরীক্ষার হলে নকল প্রবণতা শূন্যে নেমে এসেছে।",
    role: "অধ্যক্ষ ও পরীক্ষানিয়ন্ত্রক",
    location: "মডেল কলেজ • রাজশাহী",
    metric: "১ ক্লিকে ৪ সেট শাফেল",
  },
];

export const FAQ_ITEMS = [
  {
    q: "স্মার্ট প্রশ্নব্যাংক কী?",
    a: "স্মার্ট প্রশ্নব্যাংক একটি EdTech SaaS প্ল্যাটফর্ম যেখানে প্রশ্নপত্র তৈরি, OMR মূল্যায়ন, অনলাইন পরীক্ষা, লেকচার শীট ও ক্লাস রুটিন একসাথে পরিচালনা করা যায়।",
  },
  {
    q: "কারা এটি ব্যবহার করতে পারবেন?",
    a: "শিক্ষক, কোচিং সেন্টার, স্কুল, কলেজ এবং শিক্ষা প্রতিষ্ঠানসহ শিক্ষার্থীরাও প্রাসঙ্গিক ফিচার ব্যবহার করতে পারবেন।",
  },
  {
    q: "কীভাবে প্রশ্নপত্র তৈরি করব?",
    a: "শ্রেণি, বিষয়, অধ্যায় ও প্রশ্নের ধরন নির্বাচন করে Generate করুন—কয়েক ক্লিকেই PDF-রেডি প্রশ্নপত্র পাবেন।",
  },
  {
    q: "OMR কীভাবে মূল্যায়ন করা হয়?",
    a: "OMR শিট তৈরির পর স্ক্যান বা মোবাইল ক্যামেরা দিয়ে আপলোড করলে সিস্টেম স্বয়ংক্রিয়ভাবে সঠিক/ভুল/ফাঁকা শনাক্ত করে ফলাফল হিসাব করে।",
  },
  {
    q: "মোবাইল দিয়ে OMR স্ক্যান করা যাবে?",
    a: "হ্যাঁ, মোবাইল ক্যামেরা ও স্ক্যানার সাপোর্ট রয়েছে।",
  },
  {
    q: "অনলাইন পরীক্ষা নেওয়া যাবে?",
    a: "হ্যাঁ, ব্যাচভিত্তিক অনলাইন MCQ পরীক্ষা, সিকিউর লিংক এবং অটো রেজাল্ট সাপোর্ট করা হয়।",
  },
  {
    q: "PDF হিসেবে প্রশ্নপত্র ডাউনলোড করা যাবে?",
    a: "হ্যাঁ, প্রশ্নপত্র PDF এক্সপোর্ট ও প্রিন্ট-রেডি লেআউট পাওয়া যায়।",
  },
  {
    q: "একাধিক শিক্ষক বা ব্যাচ পরিচালনা করা যাবে?",
    a: "Institution ও Professional প্ল্যানে একাধিক ইউজার/ব্যাচ পরিচালনার সুবিধা রয়েছে।",
  },
];

export const FOOTER_COLUMNS = [
  {
    title: "প্ল্যাটফর্ম",
    links: [
      { label: "প্রশ্নপত্র তৈরি", href: "#question-generator" },
      { label: "OMR মূল্যায়ন", href: "#omr" },
      { label: "অনলাইন পরীক্ষা", href: "#exam" },
      { label: "প্রশ্নব্যাংক", href: "#platform" },
      { label: "প্রাইসিং", href: "/pricing" },
    ],
  },
  {
    title: "রিসোর্স",
    links: [
      { label: "পাঠ্যবই লাইব্রেরি (NCTB)", href: "/books" },
      { label: "লেকচার শীট", href: "#platform" },
      { label: "ক্লাস রুটিন", href: "#platform" },
      { label: "অ্যাফিলিয়েট রেজিস্ট্রেশন", href: "/affiliate/register" },
      { label: "FAQ", href: "#faq" },
    ],
  },
  {
    title: "কোম্পানি",
    links: [
      { label: "আমাদের সম্পর্কে", href: "#home" },
      { label: "অ্যাফিলিয়েট পার্টনার", href: "/affiliate" },
      { label: "যোগাযোগ", href: "/contact" },
      { label: "Privacy Policy", href: "/privacypolicy" },
      { label: "Terms & Conditions", href: "/termsandcondition" },
    ],
  },
];
