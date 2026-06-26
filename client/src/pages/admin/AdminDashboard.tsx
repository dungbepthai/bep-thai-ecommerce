import { trpc } from "@/lib/trpc";
import { formatPrice, formatNumber } from "@/lib/utils";
import { Skeleton } from "@/components/ui/skeleton";
import { ShoppingBag, Users, Package, TrendingUp, BarChart2, Award, MousePointer, Trophy } from "lucide-react";
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from "recharts";

const COLORS = ["#e85d04", "#fb8500", "#023e8a", "#0077b6", "#00b4d8"];

export default function AdminDashboard() {
  const { data: stats, isLoading } = trpc.dashboard.stats.useQuery();
  const { data: affiliateAll } = trpc.affiliate.allStats.useQuery();

  if (isLoading) {
    return (
      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-3">
          {[1,2,3,4].map(i => <Skeleton key={i} className="h-24 rounded-xl" />)}
        </div>
        <Skeleton className="h-64 rounded-xl" />
      </div>
    );
  }

  const statCards = [
    { label: "Tổng đơn hàng", value: formatNumber(stats?.totalOrders ?? 0), icon: ShoppingBag, color: "bg-orange-50 text-orange-500" },
    { label: "Doanh thu", value: formatPrice(stats?.paidRevenue ?? 0), icon: TrendingUp, color: "bg-green-50 text-green-500" },
    { label: "Khách hàng", value: formatNumber(stats?.totalCustomers ?? 0), icon: Users, color: "bg-blue-50 text-blue-500" },
    { label: "Sản phẩm", value: formatNumber(stats?.totalProducts ?? 0), icon: Package, color: "bg-purple-50 text-purple-500" },
  ];

  const sourceData = (stats?.sourceStats ?? []).map((s) => ({
    name: s.source === "direct" ? "Trực tiếp" : s.source === "facebook" ? "Facebook" : s.source === "tiktok" ? "TikTok" : s.source === "zalo" ? "Zalo" : s.source ?? "Khác",
    value: Number(s.count),
  }));

  const sortedAffiliate = affiliateAll
    ? [...affiliateAll].sort((a, b) => b.totalClicks - a.totalClicks).slice(0, 10)
    : [];

  return (
    <div className="space-y-4">
      {/* Stat Cards */}
      <div className="grid grid-cols-2 gap-3">
        {statCards.map((card) => {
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

      {/* Top Products */}
      <div className="bg-white rounded-xl p-4 shadow-sm">
        <div className="flex items-center gap-2 mb-4">
          <Award className="w-4 h-4 text-primary" />
          <h2 className="font-semibold text-gray-800">Top sản phẩm bán chạy</h2>
        </div>
        {(stats?.topProducts ?? []).length === 0 ? (
          <p className="text-gray-400 text-sm text-center py-4">Chưa có dữ liệu</p>
        ) : (
          <div className="space-y-2">
            {(stats?.topProducts ?? []).slice(0, 5).map((p, i) => (
              <div key={p.id} className="flex items-center gap-3">
                <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0 ${i === 0 ? "bg-yellow-400 text-white" : i === 1 ? "bg-gray-300 text-white" : i === 2 ? "bg-orange-400 text-white" : "bg-gray-100 text-gray-500"}`}>{i + 1}</span>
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

      {/* Xếp hạng Affiliate */}
      {sortedAffiliate.length > 0 && (
        <div className="bg-white rounded-xl p-4 shadow-sm">
          <div className="flex items-center gap-2 mb-4">
            <Trophy className="w-4 h-4 text-yellow-500" />
            <h2 className="font-semibold text-gray-800">Xếp hạng Affiliate</h2>
            <span className="ml-auto text-xs text-gray-400">Tổng click</span>
          </div>
          <div className="space-y-2.5">
            {sortedAffiliate.map((s, i) => (
              <div key={s.staffId} className="flex items-center gap-3">
                <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0 ${
                  i === 0 ? "bg-yellow-400 text-white" : i === 1 ? "bg-gray-300 text-white" : i === 2 ? "bg-orange-400 text-white" : "bg-gray-100 text-gray-500"
                }`}>{i + 1}</span>
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-gray-700 truncate font-medium">{s.staffName}</p>
                  <p className="text-xs text-gray-400 font-mono">{s.affiliateCode}</p>
                </div>
                <div className="flex items-center gap-1 text-sm font-semibold text-blue-600">
                  <MousePointer className="w-3.5 h-3.5" />
                  {formatNumber(s.totalClicks)}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Nguồn traffic (affiliate clicks) */}
      {sourceData.length > 0 && (
        <div className="bg-white rounded-xl p-4 shadow-sm">
          <div className="flex items-center gap-2 mb-4">
            <BarChart2 className="w-4 h-4 text-primary" />
            <h2 className="font-semibold text-gray-800">Nguồn đơn hàng</h2>
          </div>
          <ResponsiveContainer width="100%" height={200}>
            <PieChart>
              <Pie data={sourceData} cx="50%" cy="50%" outerRadius={70} dataKey="value" label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}>
                {sourceData.map((_, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip formatter={(value) => [formatNumber(Number(value)), "Đơn hàng"]} />
            </PieChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}
