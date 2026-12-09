"use client";

import { useCallback, useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useConvexAuth, useQuery } from "convex/react";
import { useAuthActions } from "@convex-dev/auth/react";
import * as Dialog from "@radix-ui/react-dialog";
import * as Menu from "@radix-ui/react-dropdown-menu";
import { Bell, CircleHelp, LogOut, Menu as MenuIcon, Moon, PanelLeftClose, PanelLeftOpen, Search, Sun } from "lucide-react";
import { api } from "@/convex/_generated/api";
import { cx } from "@/lib/cx";
import { BellMark } from "@/components/brand/logo";
import { NAV_GROUPS, NAV_HOME, NAV_SETTINGS, type NavItem } from "./nav";
import { SignIn, NotAuthorised } from "./sign-in";
import { CommandPalette } from "./command-palette";
import { ShortcutsDialog, useShortcuts } from "./shortcuts";
import { useAdminTheme } from "./theme";
import { Avatar, Skeleton, Tip } from "./kit";

type Counts = { newBookings: number; unreadEnquiries: number } | undefined;

function NavLink({ n, collapsed, counts, onNavigate }: { n: NavItem; collapsed: boolean; counts: Counts; onNavigate?: () => void }) {
  const path = usePathname();
  const active = n.href === "/admin" ? path === "/admin" : path.startsWith(n.href);
  const count = n.count && counts ? counts[n.count] : 0;
  const link = (
    <Link
      href={n.href}
      onClick={onNavigate}
      aria-current={active ? "page" : undefined}
      className={cx(
        "flex h-9 items-center gap-3 rounded-lg px-2.5 text-[0.8125rem] transition-colors duration-150 max-md:h-11",
        active ? "bg-card font-semibold shadow-[0_1px_0_rgb(0_0_0/0.07),0_0_0_1px_rgb(0_0_0/0.06)] dark:shadow-[0_0_0_1px_rgb(255_255_255/0.08)]" : "text-foreground/85 hover:bg-foreground/5",
        collapsed && "justify-center px-0",
      )}
    >
      <n.icon aria-hidden className="size-[1.125rem] shrink-0" />
      {!collapsed && <span className="flex-1">{n.label}</span>}
      {count > 0 && (
        <span className={cx("tnum rounded-full bg-foreground/10 px-1.5 text-xs font-medium", collapsed && "sr-only")}>{count}</span>
      )}
    </Link>
  );
  return <li>{collapsed ? <Tip label={n.label}>{link}</Tip> : link}</li>;
}

function SidebarNav({ collapsed, counts, onNavigate }: { collapsed: boolean; counts: Counts; onNavigate?: () => void }) {
  return (
    <nav aria-label="Admin" className="flex h-full flex-col">
      <ul>
        <NavLink n={NAV_HOME} collapsed={collapsed} counts={counts} onNavigate={onNavigate} />
      </ul>
      {NAV_GROUPS.map((g) => (
        <div key={g.label} role="group" aria-label={g.label}>
          {collapsed ? <hr className="mx-2 my-3 border-border" /> : <p className="mb-1 mt-5 px-2.5 text-[0.6875rem] font-semibold uppercase tracking-wider text-muted-foreground">{g.label}</p>}
          <ul className="space-y-0.5">
            {g.items.map((n) => <NavLink key={n.href} n={n} collapsed={collapsed} counts={counts} onNavigate={onNavigate} />)}
          </ul>
        </div>
      ))}
      <ul className="mt-auto space-y-0.5">
        <NavLink n={NAV_SETTINGS} collapsed={collapsed} counts={counts} onNavigate={onNavigate} />
      </ul>
    </nav>
  );
}

const menuItem = "flex cursor-pointer items-center gap-2 rounded-md px-2 py-1.5 text-[0.8125rem] outline-none data-[highlighted]:bg-accent";
const menuPanel = "admin a-card z-[70] min-w-52 bg-card p-1 text-foreground";

function Notifications() {
  const data = useQuery(api.notifications.summary);
  const total = data ? data.newBookings + data.unreadEnquiries : 0;
  return (
    <Menu.Root>
      <Menu.Trigger aria-label={total ? `Notifications, ${total} new` : "Notifications"} className="relative grid size-9 cursor-pointer place-items-center rounded-lg text-white/85 hover:bg-white/10">
        <Bell aria-hidden className="size-[1.125rem]" />
        {total > 0 && <span aria-hidden className="absolute right-2 top-2 size-2 rounded-full bg-saffron ring-2 ring-topbar" />}
      </Menu.Trigger>
      <Menu.Portal>
        <Menu.Content align="end" sideOffset={8} className={cx(menuPanel, "w-80 max-w-[92vw]")}>
          <Menu.Label className="px-2 py-1.5 text-xs font-semibold text-muted-foreground">Notifications</Menu.Label>
          {!data || data.items.length === 0 ? (
            <p className="px-2 py-6 text-center text-muted-foreground">Nothing new.</p>
          ) : (
            data.items.map((i) => (
              <Menu.Item key={i.id} asChild>
                <Link href={i.href} className={cx(menuItem, "flex-col items-start gap-0")}>
                  <span className="font-medium">{i.title}</span>
                  <span className="line-clamp-1 text-xs text-muted-foreground">{i.detail}</span>
                </Link>
              </Menu.Item>
            ))
          )}
        </Menu.Content>
      </Menu.Portal>
    </Menu.Root>
  );
}

function ThemeButton() {
  const { pref, setPref } = useAdminTheme();
  const dark = pref === "dark" || (pref === "system" && window.matchMedia("(prefers-color-scheme: dark)").matches);
  return (
    <button type="button" onClick={() => setPref(dark ? "light" : "dark")} aria-label={dark ? "Switch to light mode" : "Switch to dark mode"} className="grid size-9 cursor-pointer place-items-center rounded-lg text-white/85 hover:bg-white/10">
      {dark ? <Sun aria-hidden className="size-[1.125rem]" /> : <Moon aria-hidden className="size-[1.125rem]" />}
    </button>
  );
}

function AccountMenu({ name, email }: { name: string; email: string }) {
  const { signOut } = useAuthActions();
  return (
    <Menu.Root>
      <Menu.Trigger aria-label="Account menu" className="grid size-9 cursor-pointer place-items-center rounded-lg hover:bg-white/10">
        <Avatar name={name} className="bg-white/15 text-white" />
      </Menu.Trigger>
      <Menu.Portal>
        <Menu.Content align="end" sideOffset={8} className={menuPanel}>
          <div className="px-2 py-1.5">
            <p className="font-semibold">{name}</p>
            {email !== name && <p className="text-xs text-muted-foreground">{email}</p>}
          </div>
          <Menu.Separator className="my-1 h-px bg-border" />
          <Menu.Item onSelect={() => void signOut()} className={menuItem}>
            <LogOut aria-hidden className="size-4" /> Sign out
          </Menu.Item>
        </Menu.Content>
      </Menu.Portal>
    </Menu.Root>
  );
}

function ShellSkeleton() {
  return (
    <div className="admin min-h-dvh bg-background">
      <div className="h-14 bg-topbar" />
      <div className="mx-auto max-w-6xl space-y-4 p-6">
        <Skeleton className="h-8 w-64" />
        <Skeleton className="h-64 w-full" />
      </div>
    </div>
  );
}

export function AdminShell({ children }: { children: ReactNode }) {
  const { isLoading, isAuthenticated } = useConvexAuth();
  const me = useQuery(api.settings.me, isAuthenticated ? {} : "skip");
  const counts = useQuery(api.notifications.summary, isAuthenticated && me ? {} : "skip");
  const [collapsed, setCollapsed] = useState(false);
  const [mobileNav, setMobileNav] = useState(false);
  const [palette, setPalette] = useState(false);
  const openPalette = useCallback(() => setPalette(true), []);
  const { help, setHelp } = useShortcuts({ openPalette });
  useAdminTheme();

  if (isLoading) return <ShellSkeleton />;
  if (!isAuthenticated) return <SignIn />;
  if (me === undefined) return <ShellSkeleton />;
  if (me === null) return <NotAuthorised />;
  const name = me.name || me.email;

  return (
    <div className="admin min-h-dvh bg-background text-foreground">
      <a href="#admin-main" className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-[90] focus:rounded-lg focus:bg-card focus:px-3 focus:py-2">
        Skip to content
      </a>
      <header className="fixed inset-x-0 top-0 z-40 flex h-14 items-center gap-2 bg-topbar px-3 text-white">
        <button type="button" onClick={() => setMobileNav(true)} aria-label="Open menu" className="grid size-10 cursor-pointer place-items-center rounded-lg hover:bg-white/10 md:hidden">
          <MenuIcon aria-hidden className="size-5" />
        </button>
        <Link href="/admin" className="flex items-center gap-2 rounded-lg px-1.5 py-1 text-[0.9375rem] font-semibold">
          <BellMark className="size-5" mono />
          <span className="max-sm:hidden">Call a Chef</span>
        </Link>
        <button
          type="button"
          onClick={openPalette}
          className="mx-auto flex h-9 w-full max-w-[30rem] cursor-pointer items-center gap-2 rounded-lg bg-white/10 px-3 text-left text-[0.8125rem] text-white/70 hover:bg-white/15 max-md:hidden"
        >
          <Search aria-hidden className="size-4" />
          <span className="flex-1">Search</span>
          <kbd className="rounded bg-white/10 px-1.5 font-mono text-xs">⌘K</kbd>
        </button>
        <div className="ml-auto flex items-center gap-2 md:ml-0 md:gap-3">
          <button type="button" onClick={openPalette} aria-label="Search" className="grid size-10 cursor-pointer place-items-center rounded-lg text-white/85 hover:bg-white/10 md:hidden">
            <Search aria-hidden className="size-[1.125rem]" />
          </button>
          <Tip label="Keyboard shortcuts (?)">
            <button type="button" onClick={() => setHelp(true)} aria-label="Keyboard shortcuts" className="grid size-9 cursor-pointer place-items-center rounded-lg text-white/85 hover:bg-white/10 max-md:hidden">
              <CircleHelp aria-hidden className="size-[1.125rem]" />
            </button>
          </Tip>
          <ThemeButton />
          <Notifications />
          <AccountMenu name={name} email={me.email} />
        </div>
      </header>

      <aside className={cx("fixed bottom-0 left-0 top-14 z-30 hidden flex-col bg-sidebar p-3 transition-[width] duration-200 md:flex", collapsed ? "w-16" : "w-60")}>
        <div className="min-h-0 flex-1">
          <SidebarNav collapsed={collapsed} counts={counts} />
        </div>
        <button
          type="button"
          onClick={() => setCollapsed(!collapsed)}
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          className="mt-2 flex h-9 cursor-pointer items-center gap-3 rounded-lg px-2.5 text-muted-foreground hover:bg-foreground/5"
        >
          {collapsed ? <PanelLeftOpen aria-hidden className="mx-auto size-[1.125rem]" /> : <><PanelLeftClose aria-hidden className="size-[1.125rem]" /> Collapse</>}
        </button>
      </aside>

      <main id="admin-main" className={cx("min-h-dvh pt-14 transition-[padding] duration-200", collapsed ? "md:pl-16" : "md:pl-60")}>
        <div className="mx-auto max-w-[75rem] px-4 py-6 sm:px-6">{children}</div>
      </main>

      <Dialog.Root open={mobileNav} onOpenChange={setMobileNav}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-50 bg-black/40" />
          <Dialog.Content aria-describedby={undefined} className="admin fixed inset-y-0 left-0 z-50 w-72 max-w-[85vw] bg-sidebar p-3 text-foreground">
            <Dialog.Title className="sr-only">Menu</Dialog.Title>
            <div className="mb-3 flex h-10 items-center gap-2 px-2 font-semibold"><BellMark className="size-5" /> Call a Chef</div>
            <div className="h-[calc(100%-3.25rem)]"><SidebarNav collapsed={false} counts={counts} onNavigate={() => setMobileNav(false)} /></div>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
      <CommandPalette open={palette} onOpenChange={setPalette} />
      <ShortcutsDialog open={help} onOpenChange={setHelp} />
    </div>
  );
}
