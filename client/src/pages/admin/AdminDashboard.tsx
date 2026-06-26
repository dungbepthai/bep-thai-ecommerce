import { trpc } from "@/lib/trpc";
import { formatPrice, formatNumber } from "@/lib/utils";
import { Skeleton } from "@/components/ui/skeleton";
import {
  ShoppingBag, Users, Package, TrendingUp, BarChart2,
  Award, MousePointer, Trophy, Globe, DollarSign, Share2
} from "lucide-react";

const SOURCE_LABEL: Record<string, string> = {
  facebook: "Facebook",
  tiktok: "TikTok",
  zalo: "Zalo",
  youtube: "YouTube",
  google: "Google / SEO",
  direct: "Trực tiếp",
  affiliate: "👥 Nhân viên Affiliate",
  other: "Khác",
};

const SOURCE_COLOR: Record<string, string> = {
  facebook: "#1877f2",
  tiktok: "#010101",
  zalo: "#0068ff",
  youtube: "#ff0000",
  google: "#34a853",
  direct: "#6b7280",
  affiliate: "#f97316",
  other: "#9ca3af",
};

export default function AdminDashboard() {
  const { data: stats, isLoading } = trpc.dashboard.stats.useQuery();
  const { data: affiliateAll, isLoading: rankLoading } = trpc.affiliate.allStats.useQuery();

  if (isLoading) {
    return (
      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-3">
          {[1, 2, 3, 4].map((i) => <Skeleton key={i} className="h-24 rounded-xl" />)}
        </div>
        <Skeleton className="h-64 rounded-xl" />
      </div>
    );
  }

  const sourceStats = stats?.sourceStats ?? [];
  const totalSourceOrders = sourceStats.reduce((s, r) => s + Number(r.count), 0);
  const totalAffiliateClicks = (affiliateAll ?? []).reduce((s, r) => s + r.totalClicks, 0);

  // Top nhân viên theo click
  const topByClicks = [...(affiliateAll ?? [])].sort((a, b) => b.totalClicks - a.totalClicks).slice(0, 10);
  // Top nhân viên theo doanh số
  const topByRevenue = [...(affiliateAll ?? [])].sort((a, b) => b.revenue - a.revenue).slice(0, 5);

  return (
    <div className="space-y-5">
      {/* ── Thống kê tổng quan ── */}
      <div className="grid grid-cols-2 gap-3">
        {[
          { label: "Tổng đơn hàng", value: formatNumber(stats?.totalOrders ?? 0), icon: ShoppingBag, color: "bg-orange-50 text-orange-500" },
          { label: "Doanh thu", value: formatPrice(stats?.paidRevenue ?? 0), icon: TrendingUp, color: "bg-green-50 text-green-500" },
          { label: "Khách hàng", value: formatNumber(stats?.totalCustomers ?? 0), icon: Users, color: "bg-blue-50 text-blue-500" },
          { label: "Sản phẩm", value: formatNumber(stats?.totalProducts ?? 0), icon: Package, color: "bg-purple-50 text-purple-500" },
        ].map((card) => {
          const Icon = card.icon;
          return (
            <div key={card.label} className="bg-white rounded-xl p-4 shadow-sm">
              <div className={`w-9 h-9 rounded-lg flex items-center justify-center mb-2 ${card.color}`}>
                <Icon className="w-5 h-5" />
              </div>
              <div className="text-lg font-bold text-gray-800 leading-tight">{card.value}</div>
              <div className="text-xs text-gray-400 mt-0.5">{card.label}</div>
            </div>
          );
        })}
      </div>

      {/* ── Nguồn đơn hàng ── */}
      <div className="bg-white rounded-xl p-4 shadow-sm">
        <div className="flex items-center gap-2 mb-4">
          <Globe className="w-4 h-4 text-gray-500" />
          <h2 className="font-semibold text-gray-800 text-sm">Nguồn đơn hàng</h2>
          <span className="ml-auto text-xs text-gray-400">{totalSourceOrders} tổng đơn</span>
        </div>
        {sourceStats.length === 0 ? (
          <p className="text-gray-400 text-sm text-center py-4">Chưa có dữ liệu</p>
        ) : (
          <div className="space-y-2.5">
            {sourceStats.map((s) => {
              const pct = totalSourceOrders > 0 ? Math.round((Number(s.count) / totalSourceOrders) * 100) : 0;
              const color = SOURCE_COLOR[s.source ?? "direct"] ?? "#6b7280";
              const label = SOURCE_LABEL[s.source ?? "direct"] ?? s.source ?? "Khác";
              return (
                <div key={s.source ?? "direct"}>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs text-gray-600 font-medium">{label}</span>
                    <span className="text-xs font-semibold text-gray-700">{Number(s.count)} đơn · {pct}%</span>
                  </div>
                  <div className="w-full bg-gray-100 rounded-full h-2">
                    <div className="h-2 rounded-full transition-all" style={{ width: `${pct}%`, backgroundColor: color }} />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* ── Xếp hạng nhân viên Affiliate ── */}
      <div className="bg-white rounded-xl p-4 shadow-sm">
        <div className="flex items-center gap-2 mb-1">
          <Trophy className="w-4 h-4 text-yellow-500" />
          <h2 className="font-semibold text-gray-800 text-sm">Xếp hạng nhân viên Affiliate</h2>
          <span className="ml-auto text-xs bg-primary/10 text-primary px-2 py-0.5 rounded-full font-semibold">
            {totalAffiliateClicks.toLocaleString("vi-VN")} click
          </span>
        </div>
        <p className="text-xs text-gray-400 mb-4">Xếp theo lượt xem (click) từ link affiliate</p>

        {rankLoading ? (
          <div className="space-y-2">{[...Array(5)].map((_, i) => <Skeleton key={i} className="h-12 rounded-xl" />)}</div>
        ) : topByClicks.length === 0 ? (
          <p className="text-gray-400 text-sm text-center py-6">Chưa có dữ liệu affiliate</p>
        ) : (
          <div className="overflow-x-auto -mx-1">
            <table className="w-full text-sm min-w-[400px]">
              <thead>
                <tr className="border-b border-gray-100">
                  <th className="text-left text-xs text-gray-400 font-medium py-2 px-1">#</th>
                  <th className="text-left text-xs text-gray-400 font-medium py-2 px-1">Nhân viên</th>
                  <th className="text-right text-xs text-gray-400 font-medium py-2 px-1">
                    <span className="flex items-center justify-end gap-1"><MousePointer className="w-3 h-3" />Click</span>
                  </th>
                  <th className="text-right text-xs text-gray-400 font-medium py-2 px-1">
                    <span className="flex items-center justify-end gap-1"><BarChart2 className="w-3 h-3" />Tuần</span>
                  </th>
                  <th className="text-right text-xs text-gray-400 font-medium py-2 px-1">
                    <span className="flex items-center justify-end gap-1"><ShoppingBag className="w-3 h-3" />Đơn</span>
                  </th>
                  <th className="text-right text-xs text-gray-400 font-medium py-2 px-1">
                    <span className="flex items-center justify-end gap-1"><Share2 className="w-3 h-3" />Referral</span>
                  </th>
                  <th className="text-right text-xs text-gray-400 font-medium py-2 px-1">
                    <span className="flex items-center justify-end gap-1"><DollarSign className="w-3 h-3" />Hoa hồng</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {topByClicks.map((r, i) => (
                  <tr key={r.staffId} className="border-b border-gray-50 hover:bg-gray-50 transition-colors">
                    <td className="py-2.5 px-1">
                      <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${
                        i === 0 ? "bg-yellow-400 text-white" :
                        i === 1 ? "bg-gray-300 text-white" :
                        i === 2 ? "bg-orange-400 text-white" : "bg-gray-100 text-gray-500"
                      }`}>{i + 1}</span>
                    </td>
                    <td className="py-2.5 px-1">
                      <p className="text-xs font-semibold text-gray-800">{r.staffName}</p>
                      <p className="text-xs text-gray-400 font-mono">{r.affiliateCode}</p>
                    </td>
                    <td className="py-2.5 px-1 text-right">
                      <span className="text-sm font-bold text-primary">{r.totalClicks.toLocaleString("vi-VN")}</span>
                    </td>
                    <td className="py-2.5 px-1 text-right">
                      <span className="text-xs text-gray-600">{r.weekClicks}</span>
                    </td>
                    <td className="py-2.5 px-1 text-right">
                      <span className="text-xs text-gray-600">{r.orderCount}</span>
                    </td>
                    <td className="py-2.5 px-1 text-right">
                      {(r as any).referralOrderCount > 0 ? (
                        <span className="text-xs font-semibold text-orange-500">{(r as any).referralOrderCount} đơn</span>
                      ) : (
                        <span className="text-xs text-gray-300">—</span>
                      )}
                    </td>
                    <td className="py-2.5 px-1 text-right">
                      {(r as any).referralCommission > 0 ? (
                        <span className="text-xs font-bold text-green-600">{formatPrice((r as any).referralCommission)}</span>
                      ) : (
                        <span className="text-xs text-gray-300">—</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* ── Top nhân viên theo doanh số ── */}
      {topByRevenue.some(r => r.revenue > 0) && (
        <div className="bg-white rounded-xl p-4 shadow-sm">
          <div className="flex items-center gap-2 mb-4">
            <Share2 className="w-4 h-4 text-green-500" />
            <h2 className="font-semibold text-gray-800 text-sm">Top nhân viên theo doanh số</h2>
          </div>
          <div className="space-y-2.5">
            {topByRevenue.filter(r => r.revenue > 0).map((r, i) => (
              <div key={r.staffId} className="flex items-center gap-3">
                <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0 ${
                  i === 0 ? "bg-yellow-400 text-white" :
                  i === 1 ? "bg-gray-300 text-white" :
                  i === 2 ? "bg-orange-400 text-white" : "bg-gray-100 text-gray-500"
                }`}>{i + 1}</span>
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-gray-700 truncate font-medium">{r.staffName}</p>
                  <p className="text-xs text-gray-400">{r.orderCount} đơn</p>
                </div>
                <span className="text-sm font-bold text-green-600">{formatPrice(r.revenue)}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ── Nguồn đơn từ nhân viên Affiliate ── */}
      {(() => {
        const referralStaff = [...(affiliateAll ?? [])]
          .filter((r: any) => (r.referralOrderCount ?? 0) > 0)
          .sort((a: any, b: any) => (b.referralOrderCount ?? 0) - (a.referralOrderCount ?? 0));
        if (referralStaff.length === 0) return null;
        const totalReferralOrders = referralStaff.reduce((s: number, r: any) => s + (r.referralOrderCount ?? 0), 0);
        const totalReferralRevenue = referralStaff.reduce((s: number, r: any) => s + (r.referralRevenue ?? r.revenue ?? 0), 0);
        return (
          <div className="bg-white rounded-xl p-4 shadow-sm">
            <div className="flex items-center gap-2 mb-1">
              <Share2 className="w-4 h-4 text-orange-500" />
              <h2 className="font-semibold text-gray-800 text-sm">Đơn hàng từ nhân viên Affiliate</h2>
              <span className="ml-auto text-xs bg-orange-50 text-orange-600 px-2 py-0.5 rounded-full font-semibold">
                {totalReferralOrders} đơn · {formatPrice(totalReferralRevenue)}
              </span>
            </div>
            <p className="text-xs text-gray-400 mb-3">Xếp theo số đơn hàng được dẫn về (Last-click 7 ngày, tính toàn giỏ)</p>
            <div className="overflow-x-auto -mx-1">
              <table className="w-full text-sm min-w-[380px]">
                <thead>
                  <tr className="border-b border-gray-100">
                    <th className="text-left text-xs text-gray-400 font-medium py-2 px-1">#</th>
                    <th className="text-left text-xs text-gray-400 font-medium py-2 px-1">Nhân viên</th>
                    <th className="text-right text-xs text-gray-400 font-medium py-2 px-1">Đơn</th>
                    <th className="text-right text-xs text-gray-400 font-medium py-2 px-1">Doanh số</th>
                    <th className="text-right text-xs text-gray-400 font-medium py-2 px-1">Hoa hồng</th>
                  </tr>
                </thead>
                <tbody>
                  {referralStaff.map((r: any, i: number) => (
                    <tr key={r.staffId} className="border-b border-gray-50 hover:bg-orange-50/30 transition-colors">
                      <td className="py-2.5 px-1">
                        <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${
                          i === 0 ? "bg-yellow-400 text-white" :
                          i === 1 ? "bg-gray-300 text-white" :
                          i === 2 ? "bg-orange-400 text-white" : "bg-gray-100 text-gray-500"
                        }`}>{i + 1}</span>
                      </td>
                      <td className="py-2.5 px-1">
                        <p className="text-xs font-semibold text-gray-800">{r.staffName}</p>
                        <p className="text-xs text-gray-400 font-mono">{r.affiliateCode}</p>
                      </td>
                      <td className="py-2.5 px-1 text-right">
                        <span className="text-sm font-bold text-orange-500">{r.referralOrderCount ?? 0}</span>
                      </td>
                      <td className="py-2.5 px-1 text-right">
                        <span className="text-xs font-semibold text-gray-700">{formatPrice(r.referralRevenue ?? r.revenue ?? 0)}</span>
                      </td>
                      <td className="py-2.5 px-1 text-right">
                        <span className="text-xs font-bold text-green-600">{formatPrice(r.referralCommission ?? 0)}</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        );
      })()}

      {/* ── Top sản phẩm bán chạy ── */}
      <div className="bg-white rounded-xl p-4 shadow-sm">
        <div className="flex items-center gap-2 mb-4">
          <Award className="w-4 h-4 text-primary" />
          <h2 className="font-semibold text-gray-800 text-sm">Top sản phẩm bán chạy</h2>
        </div>
        {(stats?.topProducts ?? []).length === 0 ? (
          <p className="text-gray-400 text-sm text-center py-4">Chưa có dữ liệu</p>
        ) : (
          <div className="space-y-2">
            {(stats?.topProducts ?? []).slice(0, 8).map((p, i) => (
              <div key={p.id} className="flex items-center gap-3">
                <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0 ${
                  i === 0 ? "bg-yellow-400 text-white" :
                  i === 1 ? "bg-gray-300 text-white" :
                  i === 2 ? "bg-orange-400 text-white" : "bg-gray-100 text-gray-500"
                }`}>{i + 1}</span>
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-gray-700 truncate">{p.name}</p>
                  <p className="text-xs text-gray-400">{formatPrice(Number(p.price))}</p>
                </div>
                <span className="text-sm font-medium text-gray-600">{formatNumber(p.soldCount)} bán</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
