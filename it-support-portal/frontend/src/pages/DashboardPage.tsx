interface StatCard {
  title: string;
  value: string;
  detail: string;
  percent: number;
  color: "blue" | "amber" | "green" | "red";
}

const stats: StatCard[] = [
  { title: "งานรอรับเรื่อง", value: "45 / 76", detail: "Tickets Awaiting", percent: 56, color: "blue" },
  { title: "งานกำลังดำเนินการ", value: "48 / 86", detail: "In Progress", percent: 63, color: "amber" },
  { title: "ปิดงานแล้ว", value: "16 / 20", detail: "Completed", percent: 78, color: "green" },
  { title: "งานเกิน SLA", value: "4 เคส", detail: "Overdue", percent: 46, color: "red" }
];

const colorMap = {
  blue: "bg-blue-600",
  amber: "bg-amber-500",
  green: "bg-emerald-500",
  red: "bg-red-500"
};

const recentTickets = [
  { id: "TK-26024", title: "Internet ห้องประชุม A", requester: "คุณสมชาย", status: "กำลังดำเนินการ", priority: "High", time: "10 นาทีที่แล้ว" },
  { id: "TK-26023", title: "เครื่องปริ้นเตอร์ไม่ทำงาน", requester: "แผนกบัญชี", status: "รอรับเรื่อง", priority: "Medium", time: "28 นาทีที่แล้ว" },
  { id: "TK-26022", title: "ติดตั้ง Software สำหรับ PC ใหม่", requester: "คุณวราภรณ์", status: "เสร็จสิ้น", priority: "Low", time: "1 ชั่วโมงที่แล้ว" },
  { id: "TK-26021", title: "เชื่อมต่อ VPN ไม่ได้", requester: "ทีมขายภาคกลาง", status: "เกิน SLA", priority: "Critical", time: "2 ชั่วโมงที่แล้ว" }
];

export const DashboardPage = (): JSX.Element => {
  return (
    <section>
      <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
        <div><p className="text-xs font-semibold text-slate-400">Home / Dashboard</p><h2 className="mt-1 text-2xl font-bold text-slate-900">ภาพรวมระบบ Support</h2></div>
        <button className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-bold text-slate-600 shadow-sm">24 พ.ย. 2026 <span className="ml-2 text-slate-400">⌄</span></button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((card) => (
          <article key={card.title} className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_8px_30px_rgba(15,23,42,0.04)]">
            <div className="mb-5 flex items-start justify-between">
              <div className="grid h-10 w-10 place-items-center rounded-xl bg-slate-100 text-slate-600"><svg viewBox="0 0 24 24" className="h-5 w-5 fill-none stroke-current stroke-2"><path d="M4 19V9m5 10V5m5 14v-7m5 7V3"/></svg></div>
              <span className="text-slate-300">•••</span>
            </div>
            <p className="text-xs font-semibold text-slate-400">{card.title}</p>
            <p className="mt-1 text-2xl font-bold text-slate-900">{card.value}</p>
            <div className="mt-5 flex items-center justify-between text-[11px]"><span className="text-slate-500">{card.detail}</span><span className="font-bold text-slate-700">{card.percent}%</span></div>
            <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-slate-100"><div className={`h-full rounded-full ${colorMap[card.color]}`} style={{ width: `${card.percent}%` }} /></div>
          </article>
        ))}
      </div>

      <div className="mt-5 grid gap-5 xl:grid-cols-[minmax(0,1.75fr)_minmax(280px,.75fr)]">
        <article className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-[0_8px_30px_rgba(15,23,42,0.04)]">
          <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4"><div><p className="font-bold text-slate-900">แนวโน้ม Ticket รายเดือน</p><p className="mt-1 text-[11px] text-slate-400">ข้อมูลย้อนหลัง 12 เดือน</p></div><span className="rounded-lg bg-slate-50 px-3 py-2 text-[11px] font-bold text-slate-500">รายเดือน</span></div>
          <div className="relative h-[310px] px-5 pb-5 pt-8">
            <div className="absolute inset-x-5 bottom-12 top-8 flex flex-col justify-between"><div className="border-t border-dashed border-slate-200"/><div className="border-t border-dashed border-slate-200"/><div className="border-t border-dashed border-slate-200"/><div className="border-t border-dashed border-slate-200"/></div>
            <div className="absolute bottom-10 left-5 right-5 flex h-[210px] items-end justify-between border-b border-slate-200">
              {[44,58,52,68,45,74,61,82,69,77,56,88].map((height, index) => <div key={index} className="group relative h-full w-[5.5%]"><div className="absolute bottom-0 w-full rounded-t-md bg-blue-500 transition group-hover:bg-blue-600" style={{ height: `${height}%` }}/></div>)}
            </div>
            <div className="absolute bottom-3 left-5 right-5 flex justify-between text-[9px] font-medium text-slate-400"><span>JAN</span><span>FEB</span><span>MAR</span><span>APR</span><span>MAY</span><span>JUN</span><span>JUL</span><span>AUG</span><span>SEP</span><span>OCT</span><span>NOV</span><span>DEC</span></div>
          </div>
        </article>

        <article className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-[0_8px_30px_rgba(15,23,42,0.04)]">
          <div className="bg-gradient-to-br from-blue-700 to-blue-500 p-5 text-white"><div className="flex justify-between"><div><p className="text-xs text-blue-100">Ticket ทั้งหมด</p><p className="mt-1 text-3xl font-bold">128</p></div><span className="h-fit rounded-lg bg-white/20 px-2 py-1 text-xs">+12%</span></div><svg viewBox="0 0 300 90" className="mt-4 h-[90px] w-full fill-none stroke-white/70 stroke-2"><path d="M0 66C35 12 55 78 95 45S155 78 190 32s55 38 110-12"/></svg></div>
          <div className="divide-y divide-slate-100 px-5"><div className="flex items-center justify-between py-4"><div className="flex items-center gap-3"><span className="grid h-9 w-9 place-items-center rounded-lg bg-emerald-50 text-emerald-600">✓</span><div><p className="text-xs font-bold">ปิดงานสำเร็จ</p><p className="mt-0.5 text-[10px] text-slate-400">เดือนนี้</p></div></div><p className="text-sm font-bold">86</p></div><div className="flex items-center justify-between py-4"><div className="flex items-center gap-3"><span className="grid h-9 w-9 place-items-center rounded-lg bg-amber-50 text-amber-600">◷</span><div><p className="text-xs font-bold">กำลังดำเนินการ</p><p className="mt-0.5 text-[10px] text-slate-400">งานปัจจุบัน</p></div></div><p className="text-sm font-bold">38</p></div></div>
        </article>
      </div>

      <article className="mt-5 overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-[0_8px_30px_rgba(15,23,42,0.04)]">
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4"><p className="font-bold text-slate-900">งานแจ้งซ่อมล่าสุด</p><button className="text-xs font-bold text-blue-600">ดูทั้งหมด</button></div>
        <div className="overflow-x-auto"><table className="w-full text-left"><thead className="bg-slate-50 text-[10px] uppercase text-slate-400"><tr><th className="px-5 py-3">Ticket</th><th className="px-5 py-3">รายการ</th><th className="px-5 py-3">ผู้แจ้ง</th><th className="px-5 py-3">ความเร่งด่วน</th><th className="px-5 py-3">สถานะ</th><th className="px-5 py-3">เวลา</th></tr></thead><tbody className="divide-y divide-slate-100 text-xs">{recentTickets.map((ticket) => <tr key={ticket.id} className="hover:bg-slate-50"><td className="px-5 py-4 font-bold text-blue-600">{ticket.id}</td><td className="px-5 py-4 font-semibold text-slate-800">{ticket.title}</td><td className="px-5 py-4 text-slate-500">{ticket.requester}</td><td className="px-5 py-4"><span className="rounded-md bg-slate-100 px-2 py-1 text-[10px] font-bold">{ticket.priority}</span></td><td className="px-5 py-4"><span className="rounded-md bg-blue-50 px-2 py-1 text-[10px] font-bold text-blue-700">{ticket.status}</span></td><td className="px-5 py-4 text-slate-400">{ticket.time}</td></tr>)}</tbody></table></div>
      </article>
    </section>
  );
};
