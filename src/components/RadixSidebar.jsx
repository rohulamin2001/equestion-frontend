import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/animate-ui/components/radix/dropdown-menu";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
  useSidebar,
} from "@/components/animate-ui/components/radix/sidebar";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useUserContext } from "@/context/UserContext";
import { useIsMobile } from "@/hooks/use-mobile";
import {
  BadgeCheck,
  Bell,
  BookOpen,
  CalendarDays,
  ChevronLeft,
  ChevronsUpDown,
  CreditCard,
  Database,
  FilePlus2,
  Flag,
  FolderOpen,
  Headphones,
  HelpCircle,
  Home as HomeIcon,
  KeyRound,
  LayoutDashboard,
  Library,
  Lock,
  LogOut,
  Megaphone,
  Monitor,
  PlusCircle,
  Presentation,
  Printer,
  Activity,
  Award,
  ScanLine,
  ShieldAlert,
  Sliders,
  Sparkles,
  Sparkles as SparklesIcon,
  UserCheck,
  Users,
} from "lucide-react";
import { cn } from "@/lib/utils";
import {
  prefetchQuestionRoutesForRole,
  prefetchRoute,
} from "@/utils/routePreloaders";
import { useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";

const DATA = {
  teams: [
    {
      name: "স্মার্ট প্রশ্নব্যাংক",
      logo: BookOpen,
      plan: "SaaS Platform",
    },
  ],
  navGroups: [
    {
      label: "ওভারভিউ",
      items: [
        {
          title: "ড্যাশবোর্ড",
          url: "/dashboard",
          icon: LayoutDashboard,
          roles: [
            "Super Admin",
            "Admin",
            "Content Manager",
            "Question Creator",
            "Support Team",
            "Subscriber",
          ],
        },
        {
          title: "প্রশ্ন তৈরি করুন",
          url: "/dashboard/create-question",
          icon: FilePlus2,
          roles: ["Subscriber"],
        },
        {
          title: "১ ক্লিকে প্রশ্ন তৈরি",
          url: "/dashboard/generate",
          icon: Sparkles,
          roles: ["Subscriber"],
        },
        {
          title: "স্মার্টবোর্ড",
          url: "/dashboard/smartboard",
          icon: Presentation,
          roles: ["Super Admin", "Admin", "Subscriber"],
        },
        {
          title: "প্রশ্ন ব্যাংক",
          url: "/dashboard/board-question-bank",
          icon: Library,
          roles: ["Subscriber"],
        },
      ],
    },
    {
      label: "প্রশ্ন ইঞ্জিন",
      items: [
        {
          title: "প্রশ্নব্যাংক",
          url: "/dashboard/bank",
          icon: Database,
          roles: ["Super Admin", "Admin"],
        },
        {
          title: "প্রশ্ন অনুমোদন",
          url: "/dashboard/question-approval",
          icon: BadgeCheck,
          roles: ["Super Admin", "Admin", "Content Manager"],
        },
        {
          title: "প্রশ্ন রিপোর্টসমূহ",
          url: "/dashboard/question-reports",
          icon: Flag,
          roles: ["Super Admin", "Admin", "Content Manager"],
        },
        {
          title: "আমার তৈরি প্রশ্ন",
          url: "/dashboard/my-questions",
          icon: FolderOpen,
          roles: ["Question Creator"],
        },
        {
          title: "নতুন প্রশ্ন যোগ",
          url: "/dashboard/add-question",
          icon: PlusCircle,
          roles: ["Question Creator"],
        },
      ],
    },
    {
      label: "মূল্যায়ন",
      items: [
        {
          title: "অনলাইন পরীক্ষা",
          url: "/dashboard/exams",
          icon: Monitor,
          roles: ["Subscriber"],
        },
        {
          title: "ওএমআর তৈরি",
          url: "/dashboard/omr/generate",
          icon: Printer,
          roles: ["Subscriber"],
        },
        {
          title: "ওএমআর টোকেন",
          url: "/dashboard/omr/tokens",
          icon: KeyRound,
          roles: ["Subscriber"],
        },
        {
          title: "ওএমআর মূল্যায়ন",
          url: "/dashboard/omr/evaluator",
          icon: ScanLine,
          roles: ["Subscriber"],
        },
      ],
    },
    {
      label: "ব্যবস্থাপনা",
      items: [
        {
          title: "তৈরিকৃত প্রশ্ন",
          url: "/dashboard/created-questions",
          icon: FolderOpen,
          roles: ["Super Admin", "Admin", "Subscriber"],
        },
        {
          title: "ক্লাস রুটিন",
          url: "/dashboard/class-routine",
          icon: CalendarDays,
          roles: ["Super Admin", "Admin", "Subscriber"],
        },
        {
          title: "PDF সুরক্ষা",
          url: "/dashboard/pdf-protect",
          icon: Lock,
          roles: ["Super Admin", "Admin", "Subscriber"],
        },
        {
          title: "স্টাফ ব্যবস্থাপনা",
          url: "/dashboard/staff",
          icon: Users,
          roles: ["Super Admin", "Admin"],
        },
        {
          title: "সাবস্ক্রাইবার ব্যবস্থাপনা",
          url: "/dashboard/subscribers",
          icon: UserCheck,
          roles: ["Super Admin", "Admin"],
        },
        {
          title: "সিলেবাস ব্যবস্থাপনা",
          url: "/dashboard/syllabus",
          icon: BookOpen,
          roles: ["Super Admin", "Admin", "Content Manager"],
        },
        {
          title: "সাবজেক্ট সেটআপ",
          url: "/dashboard/subject-setup",
          icon: Sliders,
          roles: ["Super Admin", "Admin"],
        },
        {
          title: "মেটাডাটা সেটআপ",
          url: "/dashboard/metadata-setup",
          icon: Sliders,
          roles: ["Super Admin", "Admin", "Content Manager"],
        },
        {
          title: "অ্যাকাডেমিক সেটআপ",
          url: "/dashboard/academic-setup",
          icon: Sliders,
          roles: ["Super Admin"],
        },
        {
          title: "প্যাকেজ ও ডিসকাউন্ট",
          url: "/dashboard/admin/pricing",
          icon: CreditCard,
          roles: ["Super Admin", "Admin"],
        },
        {
          title: "পেমেন্ট মনিটরিং",
          url: "/dashboard/admin/payments",
          icon: Activity,
          roles: ["Super Admin"],
        },
        {
          title: "রিওয়ার্ড ব্যবস্থাপনা",
          url: "/dashboard/admin/rewards",
          icon: Award,
          roles: ["Super Admin", "Admin"],
        },
        {
          title: "আমার রিওয়ার্ড",
          url: "/dashboard/rewards",
          icon: Award,
          roles: ["Subscriber"],
        },
        {
          title: "ক্যাম্পেইন",
          url: "/dashboard/campaign",
          icon: Megaphone,
          roles: ["Super Admin", "Admin"],
        },
        {
          title: "অ্যাফিলিয়েট প্রোগ্রাম",
          url: "/dashboard/affiliates",
          icon: SparklesIcon,
          roles: ["Super Admin", "Admin"],
        },
        {
          title: "আমার প্রতিষ্ঠান",
          url: "/dashboard/institution",
          icon: HomeIcon,
          roles: ["Subscriber"],
        },
        {
          title: "সাবস্ক্রিপশন ও প্যাকেজ",
          url: "/dashboard/subscription",
          icon: CreditCard,
          roles: ["Subscriber"],
        },
      ],
    },
    {
      label: "সহায়তা",
      items: [
        {
          title: "লাইভ চ্যাট",
          url: "/dashboard/live-chat",
          icon: Headphones,
          roles: [
            "Super Admin",
            "Admin",
            "Content Manager",
            "Question Creator",
            "Support Team",
            "Subscriber",
          ],
        },
        {
          title: "সাপোর্ট সেন্টার",
          url: "/dashboard/support",
          icon: HelpCircle,
          roles: [
            "Super Admin",
            "Admin",
            "Content Manager",
            "Question Creator",
            "Support Team",
            "Subscriber",
          ],
        },
        {
          title: "সাপোর্ট হেল্পডেস্ক",
          url: "/dashboard/support-management",
          icon: ShieldAlert,
          roles: ["Super Admin", "Admin", "Support Team"],
        },
      ],
    },
  ],
};

export const RadixSidebar = ({ className = "" }) => {
  const isMobile = useIsMobile();
  const location = useLocation();
  const navigate = useNavigate();
  const { toggleSidebar, setOpenMobile } = useSidebar();
  const { role, userProfile, logout } = useUserContext();
  const currentRole = role || "Subscriber";

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (navigator?.connection?.saveData) return;

    const trigger = () => prefetchQuestionRoutesForRole(currentRole);
    if ("requestIdleCallback" in window) {
      const idleId = window.requestIdleCallback(trigger, { timeout: 2000 });
      return () => window.cancelIdleCallback(idleId);
    }
    const timerId = window.setTimeout(trigger, 1500);
    return () => window.clearTimeout(timerId);
  }, [currentRole]);

  const isInstitution = userProfile?.userType === "Institution";
  const displayName = isInstitution
    ? userProfile?.institutionName || userProfile?.fullName || "প্রতিষ্ঠান"
    : userProfile?.fullName || "ব্যবহারকারী";

  const userInitials = displayName
    ? displayName
        .split(" ")
        .filter(Boolean)
        .map((n) => n[0])
        .join("")
        .slice(0, 2)
        .toUpperCase()
    : "US";

  const filteredNavGroups = DATA.navGroups
    .map((group) => {
      const items = group.items.filter(
        (item) =>
          currentRole === "Super Admin" || item.roles.includes(currentRole),
      );
      return { ...group, items };
    })
    .filter((group) => group.items.length > 0);

  return (
    <Sidebar
      collapsible={isMobile ? "icon" : "none"}
      className={cn(
        "border-r border-black/[0.05] bg-glass-sidebar print:hidden",
        className,
      )}
    >
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <div className="flex p-2 items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="flex aspect-square size-9 items-center justify-center rounded-xl text-white transition-all duration-300">
                  {/* //logo  */}
                  <img
                    src="/logo.svg"
                    alt="Logo"
                    className="w-full h-full object-contain"
                  />
                </div>
                <div className="grid flex-1 text-left text-[20px] leading-tight group-data-[collapsible=icon]:hidden">
                  <span className="truncate font-extrabold text-[#270950] font-sans pt-1.5">
                    {DATA.teams[0].name}
                  </span>
                  {/* <span className="truncate text-xs font-medium text-slate-500 font-sans">
                    {DATA.teams[0].plan}
                  </span> */}
                </div>
              </div>

              {/* Collapse Toggle Button */}
              {isMobile && (
                <button
                  onClick={toggleSidebar}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-slate-900 hover:bg-slate-100 transition-colors group-data-[collapsible=icon]:hidden"
                  title="মেনু সঙ্কুচিত করুন"
                >
                  <ChevronLeft className="size-4" />
                </button>
              )}
            </div>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>

      <SidebarContent className="px-2">
        {filteredNavGroups.map((group) => (
          <SidebarGroup key={group.label} className="py-2">
            <SidebarGroupLabel
              className="group-data-[collapsible=icon]:hidden  text-[12px] uppercase tracking-widest mb-1.5 px-4 font-bengali"
              style={{ color: "var(--sidebar-section-label)" }}
            >
              {group.label}
            </SidebarGroupLabel>
            <SidebarMenu className="gap-1.5">
              {group.items.map((item) => {
                const isActive = location.pathname === item.url;
                return (
                  <SidebarMenuItem key={item.title}>
                    <SidebarMenuButton
                      asChild
                      isActive={isActive}
                      tooltip={item.title}
                      className={
                        isActive
                          ? "bg-[var(--sidebar-active-bg)] text-[var(--sidebar-active-text)] font-semibold text-[14px] h-10 px-4 rounded-xl transition-all duration-200 font-bengali"
                          : "text-slate-600 hover:text-[var(--sidebar-hover-text)] hover:bg-[var(--sidebar-hover-bg)] font-medium text-[14px] h-10 px-4 rounded-xl transition-all duration-200 font-bengali"
                      }
                    >
                      <Link
                        to={item.url}
                        className="flex items-center gap-3 w-full"
                        style={{
                          color: isActive
                            ? "var(--sidebar-active-text)"
                            : undefined,
                        }}
                        onMouseEnter={() => prefetchRoute(item.url)}
                        onFocus={() => prefetchRoute(item.url)}
                        onClick={() => {
                          if (isMobile) {
                            setOpenMobile(false);
                          }
                        }}
                      >
                        <item.icon
                          className="size-[18px] transition-colors"
                          style={{
                            color: isActive
                              ? "var(--sidebar-active-icon)"
                              : undefined,
                          }}
                        />
                        <span
                          className="font-sans tracking-tight"
                          style={{
                            color: isActive
                              ? "var(--sidebar-active-text)"
                              : undefined,
                          }}
                        >
                          {item.title}
                        </span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroup>
        ))}
      </SidebarContent>

      <SidebarFooter>
        <SidebarMenu>
          <SidebarMenuItem>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <SidebarMenuButton
                  size="lg"
                  className="data-[state=open]:text-slate-800 transition-all duration-200"
                  style={{
                    "--open-bg": "var(--sidebar-active-bg)",
                  }}
                >
                  <Avatar
                    className="h-8 w-8 rounded-lg"
                    style={{
                      border: "1.5px solid var(--sidebar-active-indicator)",
                      boxShadow: "0 0 0 2px rgba(144,14,176,0.12)",
                    }}
                  >
                    <AvatarImage
                      src={userProfile?.imageUrl || userProfile?.avatar}
                      alt={displayName}
                    />
                    <AvatarFallback
                      className="rounded-lg text-xs font-semibold text-white"
                      style={{ background: "var(--sidebar-brand-gradient)" }}
                    >
                      {userInitials}
                    </AvatarFallback>
                  </Avatar>
                  <div className="grid flex-1 text-left text-sm leading-tight group-data-[collapsible=icon]:hidden">
                    <span className="truncate font-semibold">
                      {displayName}
                    </span>
                    <span className="truncate text-xs text-slate-500">
                      {userProfile?.phoneNumber || currentRole}
                    </span>
                  </div>
                  <ChevronsUpDown className="ml-auto size-4 group-data-[collapsible=icon]:hidden" />
                </SidebarMenuButton>
              </DropdownMenuTrigger>
              <DropdownMenuContent
                className="w-[--radix-dropdown-menu-trigger-width] min-w-56 rounded-xl border border-slate-200/50 bg-glass-elevated backdrop-blur-xl shadow-2xl p-1.5 z-[80]"
                side={isMobile ? "bottom" : "right"}
                align="end"
                sideOffset={4}
              >
                <DropdownMenuLabel className="p-0 font-normal">
                  <div className="flex items-center gap-2 px-2.5 py-2 text-left text-sm">
                    <Avatar className="h-8 w-8 rounded-lg">
                      <AvatarImage
                        src={userProfile?.imageUrl || userProfile?.avatar}
                        alt={displayName}
                      />
                      <AvatarFallback className="rounded-lg bg-slate-100">
                        {userInitials}
                      </AvatarFallback>
                    </Avatar>
                    <div className="grid flex-1 text-left text-sm leading-tight">
                      <span className="truncate font-semibold text-slate-850">
                        {displayName}
                      </span>
                      <span className="truncate text-xs text-slate-400">
                        {userProfile?.phoneNumber || currentRole}
                      </span>
                    </div>
                  </div>
                </DropdownMenuLabel>
                {currentRole === "Subscriber" && (
                  <>
                    <DropdownMenuGroup>
                      <DropdownMenuItem
                        onSelect={() => {
                          navigate("/dashboard/subscription");
                          if (isMobile) {
                            setOpenMobile(false);
                          }
                        }}
                        className="rounded-lg cursor-pointer px-2.5 py-2 text-[13px] font-semibold font-bengali transition-all duration-150 focus:bg-[var(--sidebar-dropdown-hover-bg)] focus:text-[var(--sidebar-dropdown-hover-text)] flex items-center gap-2 w-full"
                      >
                        <SparklesIcon className="size-4 text-amber-500" />
                        প্রো-তে আপগ্রেড করুন
                      </DropdownMenuItem>
                    </DropdownMenuGroup>
                    <DropdownMenuSeparator className="bg-black/[0.04]" />
                  </>
                )}
                <DropdownMenuGroup>
                  <DropdownMenuItem
                    onSelect={() => {
                      navigate("/dashboard/profile");
                      if (isMobile) {
                        setOpenMobile(false);
                      }
                    }}
                    className="rounded-lg cursor-pointer px-2.5 py-2 text-[13px] font-semibold font-bengali transition-all duration-150 focus:bg-[var(--sidebar-dropdown-hover-bg)] focus:text-[var(--sidebar-dropdown-hover-text)] flex items-center gap-2 w-full"
                  >
                    <Users className="size-4" />
                    আমার প্রোফাইল
                  </DropdownMenuItem>

                  {userProfile?.userType === "Institution" && (
                    <DropdownMenuItem
                      onSelect={() => {
                        navigate("/dashboard/institution");
                        if (isMobile) {
                          setOpenMobile(false);
                        }
                      }}
                      className="rounded-lg cursor-pointer px-2.5 py-2 text-[13px] font-semibold font-bengali transition-all duration-150 focus:bg-[var(--sidebar-dropdown-hover-bg)] focus:text-[var(--sidebar-dropdown-hover-text)] flex items-center gap-2 w-full"
                    >
                      <BadgeCheck className="size-4" />
                      প্রতিষ্ঠানের প্রোফাইল
                    </DropdownMenuItem>
                  )}

                  <DropdownMenuItem
                    onSelect={() => {
                      navigate("/dashboard/support");
                      if (isMobile) {
                        setOpenMobile(false);
                      }
                    }}
                    className="rounded-lg cursor-pointer px-2.5 py-2 text-[13px] font-semibold font-bengali transition-all duration-150 focus:bg-[var(--sidebar-dropdown-hover-bg)] focus:text-[var(--sidebar-dropdown-hover-text)] flex items-center gap-2 w-full"
                  >
                    <Bell className="size-4" />
                    যোগাযোগ ও সাপোর্ট
                  </DropdownMenuItem>
                </DropdownMenuGroup>
                <DropdownMenuSeparator className="bg-black/[0.04]" />
                <DropdownMenuItem
                  onSelect={logout}
                  className="rounded-lg cursor-pointer px-2.5 py-2 text-[13px] font-semibold text-red-650 hover:bg-red-500/10 focus:bg-red-500/10 transition-colors font-bengali flex items-center gap-2 w-full"
                >
                  <LogOut className="size-4" />
                  লগ আউট
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  );
};
