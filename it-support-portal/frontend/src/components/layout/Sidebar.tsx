import { NavLink } from "react-router-dom";
import type { NavItem } from "../../types/navigation";

const navItems: NavItem[] = [
  { label: "ภาพรวมระบบ", path: "/", description: "Dashboard" },
  { label: "ระบบแจ้งซ่อม", path: "/tickets", description: "IT Support Tickets" },
  { label: "จัดการอุปกรณ์", path: "/assets", description: "IT Assets" }
];

const iconPaths: Record<string, JSX.Element> = {
  "/": <><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></>,
  "/tickets": <><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3h11A2.5 2.5 0 0 1 20 5.5v13A2.5 2.5 0 0 1 17.5 21h-11A2.5 2.5 0 0 1 4 18.5z"/><path d="M8 8h8M8 12h5M8 16h3"/></>,
  "/assets": <><rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/></>
};

export const Sidebar = (): JSX.Element => {
  return (
    <aside className="fixed inset-y-0 left-0 z-30 hidden w-[260px] border-r border-slate-200/80 bg-white lg:flex lg:flex-col">
      <div className="flex h-[74px] items-center border-b border-slate-100 px-6">
        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-600 text-sm font-bold text-white shadow-lg shadow-blue-200">IT</div>
        <div className="ml-3">
          <p className="text-[17px] font-bold tracking-tight text-slate-900">Support Portal</p>
          <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-400">Internal System</p>
        </div>
      </div>

      <nav className="flex-1 px-3 py-5">
        <p className="mb-3 px-3 text-[10px] font-bold uppercase tracking-[0.16em] text-slate-400">เมนูหลัก</p>
        <div className="space-y-1">
          {navItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === "/"}
              className={({ isActive }) =>
                `group flex items-center rounded-xl px-3 py-3 transition ${
                  isActive
                    ? "bg-blue-50 text-blue-700"
                    : "text-slate-600 hover:bg-slate-50 hover:text-slate-950"
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <span className={`mr-3 flex h-9 w-9 items-center justify-center rounded-lg ${isActive ? "bg-white shadow-sm" : "bg-slate-50 group-hover:bg-white"}`}>
                    <svg aria-hidden="true" viewBox="0 0 24 24" className="h-[18px] w-[18px] fill-none stroke-current stroke-[1.8]" fill="none" stroke="currentColor">{iconPaths[item.path]}</svg>
                  </span>
                  <span>
                    <span className="block text-[13px] font-bold">{item.label}</span>
                    <span className="mt-0.5 block text-[10px] text-slate-400">{item.description}</span>
                  </span>
                </>
              )}
            </NavLink>
          ))}
        </div>
      </nav>

      <div className="m-4 rounded-2xl border border-blue-100 bg-gradient-to-br from-blue-50 to-indigo-50 p-4">
        <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-lg bg-blue-600 text-white">
          <svg viewBox="0 0 24 24" className="h-5 w-5 fill-none stroke-current stroke-2"><circle cx="12" cy="12" r="9"/><path d="M12 8v4l3 2"/></svg>
        </div>
        <p className="text-xs font-bold text-slate-800">ศูนย์ช่วยเหลือ IT</p>
        <p className="mt-1 text-[11px] leading-5 text-slate-500">พร้อมช่วยเหลือวันจันทร์–ศุกร์</p>
      </div>
    </aside>
  );
};
