"use client";

import { StoredImage } from "@/components/common/stored-image";
import { currentPersonName } from "@/lib/format/person-name";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Award,
  BarChart3,
  Bell,
  BookOpen,
  BookText,
  CreditCard,
  GraduationCap,
  LogOut,
  Users,
  LayoutGrid,
  CalendarDays,
  MessageSquare,
  Settings,
  Sparkles,
  UserRound,
} from "lucide-react";
import { toast } from "sonner";

import { SidebarProvider } from "@/components/ui/sidebar.ui";
import { useAuthStore } from "@/zustand/auth.store";
import { useCurrentUserRole, type UserRole } from "@/hooks/useCurrentUserRole";
import { useAuth } from "@/components/providers/auth.provider";
import { useAuthActions } from "@/lib/services/auth.service";
import { useNotificationActions } from "@/lib/services/notification.service";
import { useAppShellCopy } from "@/hooks/useAppShellCopy.hook";
import type { AppShellDictionary } from "@/lib/i18n/app-shell.dictionary";
import MenuPopover from "@/components/ui/menu-popover.ui";
import { CHAT_AVAILABLE } from "@/lib/chat/availability";
import { useMobileNavStore } from "@/zustand/mobile-nav.store";

type NavItem = {
  key: keyof AppShellDictionary["nav"];
  url: string;
  icon: React.ElementType;
  badge?: number;
};

/** Registry of every navigation destination, referenced by role menus below. */
const NAV = {
  overview: { key: "overview", url: "/", icon: LayoutGrid },
  schedule: { key: "schedule", url: "/schedule", icon: CalendarDays },
  notifications: {
    key: "notifications",
    url: "/notifications",
    icon: Bell,
  },
  classes: { key: "classes", url: "/classes", icon: BookOpen },
  curriculum: { key: "curriculum", url: "/curriculum", icon: BookText },
  grades: { key: "grades", url: "/grades", icon: Award },
  tutors: { key: "tutors", url: "/tutors", icon: GraduationCap },
  parents: { key: "parents", url: "/parents", icon: UserRound },
  allClasses: { key: "allClasses", url: "/classes", icon: BookOpen },
  students: { key: "students", url: "/students", icon: Users },
  fees: { key: "fees", url: "/fees", icon: CreditCard },
  discussions: { key: "discussions", url: "/discussions", icon: MessageSquare },
  aiChat: { key: "aiChat", url: "/ai-chat", icon: Sparkles },
  reports: { key: "reports", url: "/reports", icon: BarChart3 },
} satisfies Record<string, NavItem>;

/**
 * Menu items per role. Ordering here is the display order.
 * Visibility follows the RBAC table (❌ = hidden, 👀 = view-only but still shown).
 */
const roleNav: Record<UserRole, NavItem[]> = {
  // Tutor — full access to every item (Students = học sinh do gia sư quản lý).
  TUTOR: [
    NAV.overview,
    NAV.schedule,
    NAV.notifications,
    NAV.classes,
    NAV.students,
    NAV.curriculum,
    NAV.grades,
    NAV.fees, // 👀 view-only for Tutor
    NAV.discussions,
    NAV.aiChat,
  ],
  // Admin — Overview, Tutors, Parents, Students, Classes, Reports.
  // (Settings is appended for every role via `navSettings`.)
  ADMIN: [
    NAV.overview,
    NAV.tutors,
    NAV.parents,
    NAV.students,
    NAV.allClasses,
    NAV.reports,
    NAV.notifications,
  ],
  // Student — no "Students"; "Tuition" is view-only.
  STUDENT: [
    NAV.overview,
    NAV.schedule,
    NAV.notifications,
    NAV.classes,
    NAV.grades,
    NAV.discussions,
    NAV.aiChat,
  ],
  // Parent — không có Chương trình (chỉ gia sư tạo); xem lớp/điểm của con.
  PARENT: [
    NAV.overview,
    NAV.schedule,
    NAV.notifications,
    NAV.classes,
    { ...NAV.grades, key: "gradesOfChild" },
    NAV.fees,
    NAV.discussions,
    NAV.aiChat,
  ],
};

const navSettings: NavItem[] = [
  { key: "settings", url: "/settings", icon: Settings },
];

const isItemActive = (url: string, pathname: string) =>
  url === "/"
    ? pathname === "/"
    : pathname === url || pathname.startsWith(`${url}/`);

function getInitials(
  firstName?: string | null,
  lastName?: string | null,
): string {
  const f = firstName?.charAt(0) ?? "";
  const l = lastName?.charAt(0) ?? "";
  return (f + l).toUpperCase() || "U";
}

function getDisplayName(
  firstName?: string | null,
  lastName?: string | null,
  fallback?: string,
): string {
  return currentPersonName(firstName, lastName) || fallback || "";
}

const AVATAR_GRADIENTS = [
  "from-[#ffb877] to-[#ff7a45]",
  "from-[#12b3a0] to-[#0e9f8e]",
  "from-[#a78bfa] to-[#7c3aed]",
  "from-[#60a5fa] to-[#2563eb]",
  "from-[#f472b6] to-[#ec4899]",
];

function stringToHash(str: string): number {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = str.charCodeAt(i) + ((hash << 5) - hash);
  }
  return Math.abs(hash);
}

const AppSidebar = () => {
  const pathname = usePathname();
  const user = useAuthStore((s) => s.user);
  const mobileNavOpen = useMobileNavStore((s) => s.open);
  const setMobileNavOpen = useMobileNavStore((s) => s.setOpen);
  const closeMobileNav = () => setMobileNavOpen(false);
  const role = useCurrentUserRole();
  const { brand, nav, roleLabels, userMenu, header } = useAppShellCopy();

  /* Tin nhắn ẩn khi chat chưa khả dụng (gateway chưa proxy /chat). */
  const mainItems: NavItem[] = roleNav[role].filter(
    (item) => CHAT_AVAILABLE || item.key !== "discussions",
  );
  /* Badge thông báo = số thông báo chưa đọc của người dùng hiện tại. */
  const unreadCount = useNotificationActions().unreadCount.data ?? 0;

  // Trang chấm bài nằm dưới /classes/... nhưng thuộc mục "Bài tập về nhà" (BT-2):
  // chỉ sáng mục bài tập, không sáng "Lớp học".
  const isGradingPage = /\/classes\/[^/]+\/sessions\/[^/]+\/submissions\/[^/]+/.test(pathname);
  const renderNavItem = (item: NavItem) => {
    const active = isGradingPage
      ? item.key === "grades"
      : isItemActive(item.url, pathname);
    const badgeCount = item.key === "notifications" ? unreadCount : (item.badge ?? 0);
    return (
      <Link
        key={item.url}
        href={item.url}
        onClick={closeMobileNav}
        aria-current={active ? "page" : undefined}
        className={`flex h-10 w-full items-center gap-3 rounded-lg px-3.25 text-sm font-medium transition-colors ${
          active
            ? "bg-sidebar-primary text-sidebar-primary-foreground font-semibold"
            : "text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
        }`}
      >
        <item.icon className="size-4.5 shrink-0" strokeWidth={1.8} />
        {nav[item.key]}
        {badgeCount > 0 ? (
          <span className="ml-auto rounded-[9px] bg-[#ff7a45] px-1.75 py-px text-[11px] font-bold text-white">
            {badgeCount > 99 ? "99+" : badgeCount}
          </span>
        ) : null}
      </Link>
    );
  };

  const initials = getInitials(user?.firstName, user?.lastName);
  const displayName = getDisplayName(
    user?.firstName,
    user?.lastName,
    userMenu.defaultName,
  );
  const gradientIndex = stringToHash(displayName) % AVATAR_GRADIENTS.length;
  const gradientClass = AVATAR_GRADIENTS[gradientIndex];
  const router = useRouter();
  const { clearSession } = useAuth();
  const { logout } = useAuthActions();

  /**
   * Chỉ xóa state local khi server đã thu hồi session. Logout lỗi thì refresh cookie vẫn còn,
   * nên giữ phiên và báo lỗi để người dùng thử lại (tránh tưởng đã đăng xuất trên máy dùng chung).
   */
  const signOut = () => {
    if (logout.isPending) return;
    closeMobileNav();
    logout.mutate(undefined, {
      onSuccess: () => {
        clearSession();
        router.push("/login");
      },
      onError: () => toast.error(userMenu.signOutFailed),
    });
  };

  return (
    <SidebarProvider
      open={mobileNavOpen}
      onClose={closeMobileNav}
      closeLabel={header.closeMenu}
    >
      {/* Header */}
      <div className="flex items-center gap-2.75 px-6 pt-6 pb-4">
        <div className="flex size-9.5 shrink-0 items-center justify-center rounded-[11px] bg-linear-to-br from-primary to-primary-hover text-[18px] font-extrabold text-primary-foreground">
          G
        </div>
        <div>
          <div
            className="mt-0.5 font-sans text-base font-bold leading-none text-foreground"
            style={{ letterSpacing: "0.264px" }}
          >
            {brand.name}
          </div>
          <div className="mt-0.5 text-[11px] text-muted-foreground">
            {brand.tagline}
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex flex-1 flex-col gap-0.75 overflow-y-auto px-4 pt-3">
        {mainItems.map(renderNavItem)}
        {navSettings.map(renderNavItem)}
      </nav>

      {/* User profile with popover */}
      <div className="px-4 pb-6 pt-4">
        <MenuPopover
          trigger={
            <button
              type="button"
              aria-haspopup="menu"
              className="flex w-full cursor-pointer items-center gap-2.75 rounded-[14px] bg-muted/50 p-3 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              {user?.avatar ? (
                <StoredImage
                  width={40}
                  height={40}
                  src={user.avatar}
                  alt={displayName}
                  className="size-9 shrink-0 rounded-full object-cover"
                />
              ) : (
                <div
                  className={`flex size-9 shrink-0 items-center justify-center rounded-full bg-linear-to-br ${gradientClass} text-sm font-bold text-white`}
                >
                  {initials}
                </div>
              )}
              <div className="min-w-0 leading-[1.2]">
                <div className="truncate text-[13px] font-bold text-foreground">
                  {displayName}
                </div>
                <div className="truncate text-[11px] text-muted-foreground">
                  {(role === "TUTOR" && user?.subjects) || roleLabels[role]}
                </div>
              </div>
            </button>
          }
          align="start"
          side="top"
          fullWidth
        >
          <Link
            href="/settings"
            onClick={closeMobileNav}
            className="flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-sm font-medium text-foreground hover:bg-muted"
          >
            <Settings className="size-4" />
            {userMenu.settings}
          </Link>
          <button
            type="button"
            onClick={signOut}
            className="flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-sm font-medium text-foreground hover:bg-muted"
          >
            <LogOut className="size-4" />
            {userMenu.signOut}
          </button>
        </MenuPopover>
      </div>
    </SidebarProvider>
  );
};

export default AppSidebar;
