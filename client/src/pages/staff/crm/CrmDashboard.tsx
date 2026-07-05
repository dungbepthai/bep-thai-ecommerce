import { useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import { formatPrice } from "@/lib/utils";
import { ArrowLeft, AlertTriangle, TrendingUp, Target, XCircle, Users } from "lucide-react";
import { useStaffSession, CRM_SOURCE_LABELS } from "./crmShared";

export default function CrmDashboard() {
  const [, navigate] = useLocation();
  const staff = useStaffSession();

  const { data: myInfo, isLoading: myInfoLoading } = trpc.staff.getById.useQuery({ id: staff?.id ?? 0 }, { enabled: !!staff?.id });
  const isCeo = myInfo?.crmRole === "ceo";

  const { data, isLoading } = trpc.crm.ceoDashboard.useQuery({ staffId: staff?.id ?? 0 }, { enabled: !!staff?.id && isCeo });

  if (staff === undefined || myInfoLoading) return null;
  if (!staff) return null;

  if (!isCeo) {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center px-6 text-center">
        <AlertTriangle className="w-10 h-10 text-amber-400 mb-3" />
        <p className="text-gray-600 font-medium">Bạn không có quyền truy cập trang này</p>
        <button onClick={() => navigate("/nhan-vien/khach-hang")} className="mt-4 text-primary text-sm font-medium">
          ← Về trang khách hàng của tôi
        </button>
      </div>
    );
  }

  const last14Days = (() => {
    const today = new Date();
    return Array.from({ length: 14 }, (_, i) => {
      const d = new Date(today);
      d.setDate(d.getDate() - (13 - i));
      return d.toISOString().slice(0, 10);
    });
  })();
  const revenueMap = new Map((data?.revenueByDay ?? []).map((r: any) => [r.day, Number(r.revenue ?? 0)]));
  const maxRevenue = Math.max(...last14Days.map((d) => revenueMap.get(d) ?? 0), 1);

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <header className="bg-primary text-white px-4 py-3 sticky top-0 z-20">
        <div className="flex items-center gap-2">
          <button onClick={() => navigate("/nhan-vien/khach-hang")} className="p-1 opacity-80 hover:opacity-100">
            <ArrowLeft className="w-5 h-5" />
          </button>
          <p className="font-bold text-base">Dashboard tổng quan</p>
        </div>
      </header>

      {isLoading || !data ? (
        <div className="p-4 space-y-3">
          {[...Array(3)].map((_, i) => <div key={i} className="bg-white rounded-2xl h-28 animate-pulse bg-gray-100" />)}
        </div>
      ) : (
        <div className="flex-1 px-4 py-4 space-y-4 pb-8">
          {/* Stat tiles */}
          <div className="grid grid-cols-2 gap-3">
            <StatTile icon={<TrendingUp className="w-4 h-4 text-green-600" />} bg="bg-green-50" label="Doanh số đã chốt" value={formatPrice(data.closedRevenue)} />
            <StatTile icon={<Target className="w-4 h-4 text-primary" />} bg="bg-primary/10" label="Tỉ lệ chốt" value={`${(data.closeRate * 100).toFixed(1)}%`} sub={`${data.closedCount}/${data.totalLeads} khách`} />
            <StatTile icon={<Users className="w-4 h-4 text-blue-600" />} bg="bg-blue-50" label="Tổng khách đang có" value={String(data.totalLeads)} />
            <StatTile icon={<XCircle className="w-4 h-4 text-red-500" />} bg="bg-red-50" label="Không chốt" value={String(data.lostCount)} />
          </div>

          {/* Revenue by day */}
          <div className="bg-white rounded-2xl p-4 shadow-sm">
            <p className="text-sm font-semibold text-gray-700 mb-4">Doanh số chốt đơn 14 ngày gần nhất</p>
            <div className="flex items-end gap-1 h-28">
              {last14Days.map((day) => {
                const val = revenueMap.get(day) ?? 0;
                const pct = Math.round((val / maxRevenue) * 100);
                const label = new Date(day).toLocaleDateString("vi-VN", { day: "2-digit", month: "2-digit" });
                return (
                  <div key={day} className="flex-1 flex flex-col items-center gap-1">
                    <div className="w-full flex flex-col justify-end" style={{ height: 80 }}>
                      <div className={`w-full rounded-t-md ${val > 0 ? "bg-primary" : "bg-gray-100"}`} style={{ height: `${Math.max(pct, val > 0 ? 6 : 2)}%` }} />
                    </div>
                    <span className="text-[9px] text-gray-400">{label.slice(0, 2)}</span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* By source */}
          <div className="bg-white rounded-2xl p-4 shadow-sm">
            <p className="text-sm font-semibold text-gray-700 mb-3">Tỉ lệ chốt theo nguồn</p>
            <div className="space-y-3">
              {(data.bySource ?? []).map((s: any) => {
                const rate = s.total ? (Number(s.closed) / Number(s.total)) * 100 : 0;
                return (
                  <div key={s.source}>
                    <div className="flex items-center justify-between text-xs mb-1">
                      <span className="text-gray-600 font-medium">{CRM_SOURCE_LABELS[s.source] ?? s.source}</span>
                      <span className="text-gray-400">{s.closed}/{s.total} · {formatPrice(Number(s.revenue ?? 0))}</span>
                    </div>
                    <div className="bg-gray-100 rounded-full h-2">
                      <div className="bg-primary h-2 rounded-full" style={{ width: `${rate}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* By staff */}
          <div className="bg-white rounded-2xl p-4 shadow-sm">
            <p className="text-sm font-semibold text-gray-700 mb-3">Hiệu suất theo nhân viên</p>
            <div className="space-y-3">
              {(data.byStaff ?? []).filter((s: any) => s.staffId).map((s: any) => {
                const revenue = Number(s.revenue ?? 0);
                const target = s.targetThreshold ? Number(s.targetThreshold) : null;
                const min = s.minThreshold ? Number(s.minThreshold) : null;
                const pct = target ? Math.min(100, (revenue / target) * 100) : 0;
                const belowMin = min !== null && revenue < min;
                return (
                  <div key={s.staffId} className="border border-gray-50 rounded-xl p-3">
                    <div className="flex items-center justify-between text-xs mb-1.5">
                      <span className="font-semibold text-gray-700">{s.staffName ?? "—"}</span>
                      <span className={`font-medium ${belowMin ? "text-red-500" : "text-gray-500"}`}>
                        {s.closed}/{s.total} chốt · {formatPrice(revenue)}
                      </span>
                    </div>
                    {target ? (
                      <div className="bg-gray-100 rounded-full h-2">
                        <div className={`h-2 rounded-full ${belowMin ? "bg-red-400" : "bg-green-500"}`} style={{ width: `${pct}%` }} />
                      </div>
                    ) : (
                      <p className="text-[10px] text-gray-300">Chưa đặt ngưỡng doanh số mục tiêu</p>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function StatTile({ icon, bg, label, value, sub }: { icon: React.ReactNode; bg: string; label: string; value: string; sub?: string }) {
  return (
    <div className="bg-white rounded-2xl p-4 shadow-sm">
      <div className="flex items-center gap-2 mb-2">
        <div className={`w-8 h-8 rounded-xl flex items-center justify-center ${bg}`}>{icon}</div>
        <span className="text-xs text-gray-500">{label}</span>
      </div>
      <p className="text-lg font-bold text-gray-800">{value}</p>
      {sub && <p className="text-xs text-gray-400">{sub}</p>}
    </div>
  );
}
