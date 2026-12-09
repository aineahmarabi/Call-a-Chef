import { BarChart3, BookOpen, CalendarDays, ChefHat, Home, Image as ImageIcon, Inbox, MessageSquareQuote, Settings, Users } from "lucide-react";

export type NavItem = { href: string; label: string; icon: typeof Home; count?: "newBookings" | "unreadEnquiries" };

export const NAV_HOME: NavItem = { href: "/admin", label: "Home", icon: Home };
export const NAV_GROUPS: { label: string; items: NavItem[] }[] = [
  {
    label: "Orders",
    items: [
      { href: "/admin/bookings", label: "Bookings", icon: CalendarDays, count: "newBookings" },
      { href: "/admin/enquiries", label: "Enquiries", icon: Inbox, count: "unreadEnquiries" },
    ],
  },
  {
    label: "People",
    items: [
      { href: "/admin/customers", label: "Customers", icon: Users },
      { href: "/admin/chefs", label: "Chefs", icon: ChefHat },
    ],
  },
  {
    label: "Website",
    items: [
      { href: "/admin/dishes", label: "Dishes", icon: BookOpen },
      { href: "/admin/gallery", label: "Gallery", icon: ImageIcon },
      { href: "/admin/testimonials", label: "Testimonials", icon: MessageSquareQuote },
    ],
  },
  { label: "Insights", items: [{ href: "/admin/reports", label: "Reports", icon: BarChart3 }] },
];
export const NAV_SETTINGS: NavItem = { href: "/admin/settings", label: "Settings", icon: Settings };
export const NAV: NavItem[] = [NAV_HOME, ...NAV_GROUPS.flatMap((g) => g.items), NAV_SETTINGS];
