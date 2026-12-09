import { query } from "./_generated/server";
import { requireAdmin } from "./helpers";

/** Sidebar counts and the notifications dropdown: new bookings and unread enquiries, newest first. Indexed by status. */
export const summary = query({
  args: {},
  handler: async (ctx) => {
    await requireAdmin(ctx);
    const [newBookings, unread] = await Promise.all([
      ctx.db.query("bookings").withIndex("by_status", (q) => q.eq("status", "new")).order("desc").take(50),
      ctx.db.query("enquiries").withIndex("by_status", (q) => q.eq("status", "unread")).order("desc").take(50),
    ]);
    const customers = await Promise.all(newBookings.slice(0, 10).map((b) => ctx.db.get(b.customerId)));
    const items = [
      ...newBookings.slice(0, 10).map((b, i) => ({ kind: "booking" as const, id: b._id as string, title: `New booking ${b.ref}`, detail: `${customers[i]?.name ?? "Customer"} · ${b.guests} guests`, at: b.createdAt, href: `/admin/bookings?b=${b._id}` })),
      ...unread.slice(0, 10).map((e) => ({ kind: "enquiry" as const, id: e._id as string, title: `Enquiry from ${e.name}`, detail: e.message.slice(0, 80), at: e.createdAt, href: "/admin/enquiries" })),
    ]
      .sort((a, b) => b.at - a.at)
      .slice(0, 10);
    return { newBookings: newBookings.length, unreadEnquiries: unread.length, items };
  },
});
