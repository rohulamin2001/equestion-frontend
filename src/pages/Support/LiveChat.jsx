import { Headphones, Mail, PhoneCall, Ticket } from "lucide-react";
import { Link } from "react-router-dom";

function WhatsAppIcon({ className = "size-6" }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className={className}
    >
      <path d="M12.04 2C6.51 2 2.02 6.49 2.02 12.02c0 1.77.46 3.5 1.34 5.02L2 22l5.09-1.33a10 10 0 0 0 4.95 1.3h.01c5.52 0 10.01-4.49 10.01-10.02A9.96 9.96 0 0 0 12.04 2Zm5.82 14.23c-.24.68-1.41 1.3-1.95 1.38-.5.07-1.13.1-1.83-.12-.42-.13-.96-.31-1.65-.61-2.9-1.25-4.8-4.18-4.95-4.38-.14-.2-1.18-1.57-1.18-2.99 0-1.42.75-2.12 1.01-2.41.27-.29.58-.36.77-.36.2 0 .39 0 .56.01.18.01.42-.07.66.5.24.59.83 2.03.9 2.18.08.15.12.32.02.52-.1.2-.15.32-.29.49-.15.17-.31.38-.44.51-.15.15-.3.31-.13.61.17.3.77 1.27 1.65 2.05 1.14 1.01 2.09 1.33 2.39 1.48.3.15.47.12.64-.07.18-.2.74-.86.94-1.16.2-.29.39-.24.66-.15.27.1 1.71.81 2 .95.3.15.49.22.56.34.08.12.08.7-.16 1.38Z" />
    </svg>
  );
}

function MessengerIcon({ className = "size-6" }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className={className}
    >
      <path d="M12 2C6.48 2 2 6.14 2 11.26c0 2.91 1.45 5.51 3.72 7.21V22l3.4-1.87c.91.25 1.88.39 2.88.39 5.52 0 10-4.14 10-9.26C22 6.14 17.52 2 12 2Zm1 12.47-2.55-2.72-4.97 2.72 5.47-5.8 2.61 2.72 4.91-2.72L13 14.47Z" />
    </svg>
  );
}

const CONTACT_CHANNELS = [
  {
    id: "brilliant",
    title: "09658737034",
    subtitle: "Instant Received 9am-6pm (Friday Off)",
    href: "tel:09658737034",
    external: false,
    variant: "neutral",
    Icon: Headphones,
  },
  {
    id: "phone",
    title: "01986876600",
    subtitle: "Everyday 8am-10pm (WhatsApp Prefer)",
    href: "tel:+8801986876600",
    external: false,
    variant: "neutral",
    Icon: PhoneCall,
  },
  {
    id: "whatsapp",
    title: "Open WhatsApp",
    badge: "Recommended",
    subtitle: "Instant Reply Everyday 8am-10pm",
    href: "https://wa.me/8801986876600",
    external: true,
    variant: "whatsapp",
    Icon: WhatsAppIcon,
  },
  {
    id: "messenger",
    title: "Open Messenger",
    subtitle: "Instant Reply Everyday 8am-10pm",
    href: "https://www.messenger.com/t/61591559026864",
    external: true,
    variant: "messenger",
    Icon: MessengerIcon,
  },
];

const VARIANT_CLASSES = {
  neutral: "bg-[#E5E8EC] text-slate-800 border border-slate-200/70",
  whatsapp: "bg-[#16C64F] text-white shadow-sm shadow-emerald-600/20",
  messenger: "bg-[#1D63F2] text-white shadow-sm shadow-blue-600/20",
};

/**
 * Dashboard Live Chat & Direct Support Contact Page.
 */
export default function LiveChat() {
  return (
    <div className="max-w-3xl mx-auto pb-10 font-bengali">
      <div className="bg-white/95 backdrop-blur-md border border-slate-200/80 rounded-3xl shadow-xs overflow-hidden">
        {/* Top Strip */}
        <div className="bg-slate-50/90 border-b border-slate-200/75 px-6 py-4 text-center">
          <h1 className="text-lg sm:text-xl font-semibold text-slate-800">
            লাইভ চ্যাট
          </h1>
        </div>

        {/* Body */}
        <div className="px-5 py-8 sm:px-10 sm:py-10 text-center space-y-7">
          <div className="space-y-2 max-w-xl mx-auto">
            <h2 className="text-lg sm:text-[22px] font-semibold text-slate-900 leading-relaxed">
              আপনার কথা আমাদের কাছে সবচেয়ে মূল্যবান!
            </h2>
            <p className="text-sm font-normal text-slate-600 leading-relaxed">
              যেকোনো প্রশ্ন, পরামর্শ বা সমস্যার দ্রুত সমাধানে আমরা সবসময় আছি
              আপনার পাশে।
            </p>
          </div>

          {/* Centered Channel Pills */}
          <div className="max-w-sm mx-auto space-y-4">
            {CONTACT_CHANNELS.map((channel) => {
              const IconComp = channel.Icon;
              const isNeutral = channel.variant === "neutral";

              return (
                <a
                  key={channel.id}
                  href={channel.href}
                  target={channel.external ? "_blank" : undefined}
                  rel={channel.external ? "noopener noreferrer" : undefined}
                  className={`relative w-full rounded-full pl-8 sm:pl-10 pr-6 py-3 flex items-center justify-start gap-3.5 ${
                    channel.badge ? "mt-1" : ""
                  } ${VARIANT_CLASSES[channel.variant]}`}
                >
                  {channel.badge && (
                    <span className="absolute -top-2.5 right-6 inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-white text-[#0D8A38] border border-emerald-200 ring-2 ring-white shadow-xs text-[10px] font-medium leading-tight">
                      <span className="size-1.5 rounded-full bg-[#16C64F]" />
                      {channel.badge}
                    </span>
                  )}

                  <span
                    className={`size-8 rounded-full flex items-center justify-center shrink-0 ${
                      isNeutral ? "text-slate-800" : "text-white"
                    }`}
                  >
                    <IconComp className="size-5.5" />
                  </span>

                  <div className="text-left min-w-0">
                    <p
                      className={`text-[15px] font-normal leading-snug ${
                        isNeutral ? "text-slate-900" : "text-white"
                      }`}
                    >
                      {channel.title}
                    </p>
                    <p
                      className={`text-xs font-normal leading-snug ${
                        isNeutral ? "text-slate-600" : "text-white/90"
                      }`}
                    >
                      {channel.subtitle}
                    </p>
                  </div>
                </a>
              );
            })}
          </div>

          {/* OR Divider + Email */}
          <div className="max-w-sm mx-auto space-y-5 pt-1">
            <div className="flex items-center gap-3">
              <span className="h-px flex-1 bg-slate-200" />
              <span className="text-xs font-normal text-slate-500 uppercase tracking-wider">
                OR
              </span>
              <span className="h-px flex-1 bg-slate-200" />
            </div>

            <a
              href="mailto:support@smartproshnobank.com"
              className="inline-flex items-center justify-center gap-3 px-4 py-2 rounded-2xl text-left"
            >
              <span className="size-9 rounded-xl bg-slate-100 text-slate-600 flex items-center justify-center shrink-0">
                <Mail className="size-4.5" />
              </span>
              <div>
                <p className="text-sm font-normal text-slate-700 leading-snug">
                  support@smartproshnobank.com
                </p>
                <p className="text-xs font-normal text-slate-500 leading-snug">
                  Response within 24 hours
                </p>
              </div>
            </a>

            <div className="pt-2 border-t border-slate-100">
              <Link
                to="/dashboard/support"
                className="inline-flex items-center gap-1.5 text-xs font-normal text-[#720A7B]"
              >
                <Ticket className="size-3.5" />
                <span>সাপোর্ট টিকিট খুলতে সাপোর্ট সেন্টারে যান →</span>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
