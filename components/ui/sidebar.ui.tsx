import Link from "next/link";

const SidebarHeader = ({ children }: { children: React.ReactNode }) => {
  return (
    <div className="flex items-center justify-start h-[54px] gap-2 w-64 py-[6px] px-3">
      {children}
    </div>
  );
};

const SidebarContent = ({ children }: { children: React.ReactNode }) => {
  return <div className="flex flex-col gap-1 px-2">{children}</div>;
};

const SidebarItem = ({
  children,
  href,
  isActive = false,
}: {
  children: React.ReactNode;
  href: string;
  isActive?: boolean;
}) => {
  return (
    <Link
      className={`flex h-9 w-full items-center gap-2 rounded-lg px-2 text-[13px] transition-colors ${
        isActive
          ? "bg-sidebar-accent text-sidebar-accent-foreground font-semibold"
          : "text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground font-normal"
      }`}
      href={href}
    >
      {children}
    </Link>
  );
};

const SidebarSubItem = ({
  children,
  href,
}: {
  children: React.ReactNode;
  href: string;
}) => {
  return <Link href={href}>{children}</Link>;
};

/**
 * Từ `lg` trở lên: cột cố định bên trái. Dưới `lg`: ngăn kéo trượt từ trái, mở bằng nút menu ở
 * header (`open`), đóng khi bấm nền mờ hoặc Escape (`onClose`).
 */
const SidebarProvider = ({
  children,
  open = false,
  onClose,
  closeLabel = "Close menu",
}: {
  children: React.ReactNode;
  open?: boolean;
  onClose?: () => void;
  closeLabel?: string;
}) => {
  return (
    <>
      {open && (
        <button
          type="button"
          aria-label={closeLabel}
          onClick={onClose}
          className="fixed inset-0 z-40 bg-black/40 lg:hidden"
        />
      )}
      <aside
        id="app-sidebar"
        onKeyDown={(e) => {
          if (e.key === "Escape") onClose?.();
        }}
        className={`fixed inset-y-0 left-0 z-50 flex h-dvh w-64 shrink-0 flex-col overflow-hidden bg-sidebar transition-transform lg:static lg:z-auto lg:translate-x-0 lg:transition-none ${
          open ? "translate-x-0 shadow-xl" : "-translate-x-full"
        }`}
      >
        {children}
      </aside>
    </>
  );
};

export {
  SidebarHeader,
  SidebarContent,
  SidebarItem,
  SidebarSubItem,
  SidebarProvider,
};
