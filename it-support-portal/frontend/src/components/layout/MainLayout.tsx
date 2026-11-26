import { Outlet } from "react-router-dom";
import { Sidebar } from "./Sidebar";

export const MainLayout = (): JSX.Element => {
  return (
    <div className="min-h-screen bg-[#f4f7fb] text-slate-800">
      <Sidebar />
      <div className="lg:pl-[260px]">
        <header className="sticky top-0 z-20 flex h-[74px] items-center justify-between border-b border-slate-200/80 bg-white/95 px-4 backdrop-blur md:px-7">
          <div>
            <p className="text-[11px] font-semibold text-slate-400">
              ศูนย์บริการเทคโนโลยีสารสนเทศ
            </p>
            <h1 className="text-lg font-bold text-slate-900">
              IT Support Portal
            </h1>
          </div>
          <div className="flex items-center gap-2">
            <button
              className="grid h-10 w-10 place-items-center rounded-xl border border-slate-200 bg-white text-slate-500 hover:bg-slate-50"
              aria-label="ค้นหา"
            >
              <svg
                viewBox="0 0 24 24"
                className="h-5 w-5 fill-none stroke-current stroke-2"
              >
                <circle cx="11" cy="11" r="7" />
                <path d="m20 20-4-4" />
              </svg>
            </button>
            <button
              className="relative grid h-10 w-10 place-items-center rounded-xl border border-slate-200 bg-white text-slate-500 hover:bg-slate-50"
              aria-label="แจ้งเตือน"
            >
              <svg
                viewBox="0 0 24 24"
                className="h-5 w-5 fill-none stroke-current stroke-2"
              >
                <path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9" />
                <path d="M10 21h4" />
              </svg>
              <span className="absolute right-2 top-2 h-2 w-2 rounded-full border-2 border-white bg-red-500" />
            </button>
            <div className="ml-1 flex h-11 items-center rounded-xl border border-slate-200 bg-white px-2">
              <div className="grid h-8 w-8 place-items-center rounded-lg bg-slate-900 text-xs font-bold text-white">
                AD
              </div>
              <div className="ml-2 hidden pr-1 sm:block">
                <p className="text-xs font-bold text-slate-800">Admin IT</p>
                <p className="text-[10px] text-slate-400">ผู้ดูแลระบบ</p>
              </div>
            </div>
          </div>
        </header>

        <main className="p-4 md:p-6 xl:p-7">
          <Outlet />
        </main>
      </div>
    </div>
  );
};
