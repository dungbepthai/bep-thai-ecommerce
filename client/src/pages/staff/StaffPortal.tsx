import { useState, useEffect } from "react";
import { Link, useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import { formatPrice } from "@/lib/utils";
import { toast } from "sonner";
import {
  Store, LogOut, TrendingUp, Package, DollarSign, Clock,
  Copy, Share2, ChevronRight, ArrowLeft, CheckCircle, Truck,
  XCircle, AlertCircle, RefreshCw, Link2, BarChart2, Eye, MousePointer
} from "lucide-react";
import { Button } from "@/components/ui/button";

type StaffInfo = {
  id: number;
  name: string;
  phone: string;
  affiliateCode: string;
  commission: number | string;
};

const STATUS_MAP: Record<string, { label: string; color: string; icon: React.ReactNode }> = {
  pending:    { label: "Chờ xác nhận", color: "text-amber-600 bg-amber-50",  icon: <Clock className="w-3.5 h-3.5" /> },
  confirmed:  { label: "Đã xác nhận",  color: "text-blue-600 bg-blue-50",   icon: <CheckCircle className="w-3.5 h-3.5" /> },
  processing: { label: "Đang xử lý",   color: "text-purple-600 bg-purple-50", icon: <RefreshCw className="w-3.5 h-3.5" /> },
  shipping:   { label: "Đang giao",    color: "text-indigo-600 bg-indigo-50", icon: <Truck className="w-3.5 h-3.5" /> },
  delivered:  { label: "Đã giao",      color: "text-green-600 bg-green-50",  icon: <CheckCircle className="w-3.5 h-3.5" /> },
  cancelled:  { label: "Đã hủy",       color: "text-red-600 bg-red-50",      icon: <XCircle className="w-3.5 h-3.5" /> },
  returned:   { label: "Hoàn trả",     color: "text-gray-600 bg-gray-100",   icon: <AlertCircle className="w-3.5 h-3.5" /> },
};

export default function StaffPortal() {
  const [, navigate] = useLocation();
  const [staff, setStaff] = useState<StaffInfo | null>(null);
  const [activeTab, setActiveTab] = useState<"dashboard" | "orders" | "affiliate">("dashboard");

  useEffect(() => {
    const stored = localStorage.getItem("bt_staff");
    if (!stored) { navigate("/nhan-vien/dang-nhap"); return; }
    try { setStaff(JSON.parse(stored)); } catch { navigate("/nhan-vien/dang-nhap"); }
  }, []);

  const logoutMutation = trpc.staffAuth.logout.useMutation({
    onSuccess: () => {
      localStorage.removeItem("bt_staff");
      toast.success("Đã đăng xuất");
      navigate("/nhan-vien/dang-nhap");
    },
  });

  const { data: stats, isLoading: statsLoading } = trpc.staffAuth.myStats.useQuery(
    { affiliateCode: staff?.affiliateCode ?? "" },
    { enabled: !!staff?.affiliateCode }
  );

  const { data: orders, isLoading: ordersLoading } = trpc.staffAuth.myOrders.useQuery(
    { affiliateCode: staff?.affiliateCode ?? "" },
    { enabled: !!staff?.affiliateCode && activeTab === "orders" }
  );

  const { data: affiliateStats, isLoading: affiliateLoading } = trpc.affiliate.myStats.useQuery(
    { staffId: staff?.id ?? 0 },
    { enabled: !!staff?.id && activeTab === "affiliate" }
  );

  const copyAffiliateLink = () => {
    const link = `${window.location.origin}?ref=${staff?.affiliateCode}`;
    navigator.clipboard.writeText(link).then(() => toast.success("Đã sao chép link affiliate!"));
  };

  if (!staff) return null;

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* Header */}
      <header className="bg-primary text-white px-4 py-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <button onClick={() => navigate("/")} className="p-1 opacity-80 hover:opacity-100">
              <ArrowLeft className="w-5 h-5" />
            </button>
            <Link href="/" className="flex items-center gap-1.5 font-bold text-lg">
              <Store className="w-5 h-5" />Bếp Thái
            </Link>
          </div>
          <button
            onClick={() => logoutMutation.mutate()}
            className="flex items-center gap-1.5 text-sm opacity-80 hover:opacity-100 transition-opacity"
          >
            <LogOut className="w-4 h-4" />
            <span className="hidden sm:inline">Đăng xuất</span>
          </button>
        </div>
      </header>

      {/* Staff Info Card */}
      <div className="bg-primary text-white px-4 pb-5">
        <div className="flex items-center gap-3 mt-1">
          <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center text-xl font-bold">
            {staff.name.charAt(0).toUpperCase()}
          </div>
          <div>
            <p className="font-semibold text-base">{staff.name}</p>
            <p className="text-white/70 text-xs">{staff.phone}</p>
          </div>
          <div className="ml-auto text-right">
            <p className="text-xs text-white/70">Mã nhân viên</p>
            <p className="font-mono font-bold text-sm bg-white/20 px-2 py-0.5 rounded-lg">{staff.affiliateCode}</p>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="bg-white border-b border-gray-100 sticky top-0 z-10">
        <div className="flex">
          {(["dashboard", "orders", "affiliate"] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`flex-1 py-3 text-sm font-medium transition-colors ${
                activeTab === tab ? "text-primary border-b-2 border-primary" : "text-gray-500"
              }`}
            >
              {tab === "dashboard" ? "📊 Tổng quan" : tab === "orders" ? "📦 Đơn hàng" : "🔗 Affiliate"}
            </button>
          ))}
        </div>
      </div>

      <div className="flex-1 px-4 py-4 space-y-4">
        {activeTab === "dashboard" && (
          <>
            {/* Stats Cards */}
            {statsLoading ? (
              <div className="grid grid-cols-2 gap-3">
                {[...Array(4)].map((_, i) => (
                  <div key={i} className="bg-white rounded-2xl p-4 h-24 animate-pulse bg-gray-100" />
                ))}
              </div>
            ) : stats ? (
              <>
                <div className="grid grid-cols-2 gap-3">
                  <div className="bg-white rounded-2xl p-4 shadow-sm">
                    <div className="flex items-center gap-2 mb-2">
                      <div className="w-8 h-8 bg-green-50 rounded-xl flex items-center justify-center">
                        <DollarSign className="w-4 h-4 text-green-600" />
                      </div>
                      <span className="text-xs text-gray-500">Hoa hồng tháng này</span>
                    </div>
                    <p className="text-lg font-bold text-green-600">{formatPrice(stats.monthCommission)}</p>
                    <p className="text-xs text-gray-400">{stats.commissionRate}% × doanh thu</p>
                  </div>

                  <div className="bg-white rounded-2xl p-4 shadow-sm">
                    <div className="flex items-center gap-2 mb-2">
                      <div className="w-8 h-8 bg-blue-50 rounded-xl flex items-center justify-center">
                        <TrendingUp className="w-4 h-4 text-blue-600" />
                      </div>
                      <span className="text-xs text-gray-500">Tổng hoa hồng</span>
                    </div>
                    <p className="text-lg font-bold text-blue-600">{formatPrice(stats.totalCommission)}</p>
                    <p className="text-xs text-gray-400">Từ trước đến nay</p>
                  </div>

                  <div className="bg-white rounded-2xl p-4 shadow-sm">
                    <div className="flex items-center gap-2 mb-2">
                      <div className="w-8 h-8 bg-primary/10 rounded-xl flex items-center justify-center">
                        <Package className="w-4 h-4 text-primary" />
                      </div>
                      <span className="text-xs text-gray-500">Đơn tháng này</span>
                    </div>
                    <p className="text-lg font-bold text-gray-800">{stats.monthOrders}</p>
                    <p className="text-xs text-gray-400">đơn hàng</p>
                  </div>

                  <div className="bg-white rounded-2xl p-4 shadow-sm">
                    <div className="flex items-center gap-2 mb-2">
                      <div className="w-8 h-8 bg-amber-50 rounded-xl flex items-center justify-center">
                        <Clock className="w-4 h-4 text-amber-600" />
                      </div>
                      <span className="text-xs text-gray-500">Đang xử lý</span>
                    </div>
                    <p className="text-lg font-bold text-amber-600">{stats.pendingOrders}</p>
                    <p className="text-xs text-gray-400">đơn chờ giao</p>
                  </div>
                </div>

                {/* Doanh thu tháng */}
                <div className="bg-white rounded-2xl p-4 shadow-sm">
                  <p className="text-sm font-semibold text-gray-700 mb-3">Doanh thu tháng này</p>
                  <div className="flex items-end justify-between">
                    <div>
                      <p className="text-2xl font-bold text-gray-800">{formatPrice(stats.monthRevenue)}</p>
                      <p className="text-xs text-gray-400 mt-0.5">Tổng tất cả: {formatPrice(stats.totalRevenue)}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-xs text-gray-500">Tổng đơn</p>
                      <p className="text-xl font-bold text-primary">{stats.totalOrders}</p>
                    </div>
                  </div>
                </div>
              </>
            ) : (
              <div className="bg-white rounded-2xl p-6 text-center text-gray-400 text-sm">
                Chưa có dữ liệu thống kê
              </div>
            )}

            {/* Affiliate Link */}
            <div className="bg-white rounded-2xl p-4 shadow-sm">
              <p className="text-sm font-semibold text-gray-700 mb-3">Link chia sẻ của bạn</p>
              <div className="bg-gray-50 rounded-xl p-3 flex items-center gap-2 mb-3">
                <p className="text-xs text-gray-500 flex-1 truncate font-mono">
                  {window.location.origin}?ref={staff.affiliateCode}
                </p>
              </div>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  className="flex-1 text-sm rounded-xl border-gray-200"
                  onClick={copyAffiliateLink}
                >
                  <Copy className="w-4 h-4 mr-1.5" />Sao chép link
                </Button>
                <Button
                  className="flex-1 text-sm rounded-xl bg-primary text-white"
                  onClick={() => {
                    const link = `${window.location.origin}?ref=${staff.affiliateCode}`;
                    if (navigator.share) {
                      navigator.share({ title: "Bếp Thái - Thiết Bị Bếp Cao Cấp", url: link });
                    } else copyAffiliateLink();
                  }}
                >
                  <Share2 className="w-4 h-4 mr-1.5" />Chia sẻ
                </Button>
              </div>
            </div>

            {/* Quick action */}
            <button
              onClick={() => setActiveTab("orders")}
              className="w-full bg-white rounded-2xl p-4 shadow-sm flex items-center justify-between"
            >
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 bg-primary/10 rounded-xl flex items-center justify-center">
                  <Package className="w-4 h-4 text-primary" />
                </div>
                <div className="text-left">
                  <p className="text-sm font-semibold text-gray-700">Xem đơn hàng của tôi</p>
                  <p className="text-xs text-gray-400">Tất cả đơn hàng qua link của bạn</p>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-gray-400" />
            </button>
          </>
        )}

        {activeTab === "affiliate" && (
          <div className="space-y-4">
            {affiliateLoading ? (
              <div className="space-y-3">
                {[...Array(3)].map((_, i) => <div key={i} className="bg-white rounded-2xl p-4 h-24 animate-pulse bg-gray-100" />)}
              </div>
            ) : affiliateStats ? (
              <>
                {/* Tổng quan click */}
                <div className="grid grid-cols-2 gap-3">
                  <div className="bg-white rounded-2xl p-4 shadow-sm">
                    <div className="flex items-center gap-2 mb-2">
                      <div className="w-8 h-8 bg-blue-50 rounded-xl flex items-center justify-center">
                        <MousePointer className="w-4 h-4 text-blue-600" />
                      </div>
                      <span className="text-xs text-gray-500">Tổng click</span>
                    </div>
                    <p className="text-xl font-bold text-blue-600">{affiliateStats.totalClicks}</p>
                    <p className="text-xs text-gray-400">từ link của bạn</p>
                  </div>
                  <div className="bg-white rounded-2xl p-4 shadow-sm">
                    <div className="flex items-center gap-2 mb-2">
                      <div className="w-8 h-8 bg-purple-50 rounded-xl flex items-center justify-center">
                        <Eye className="w-4 h-4 text-purple-600" />
                      </div>
                      <span className="text-xs text-gray-500">Click hôm nay</span>
                    </div>
                    <p className="text-xl font-bold text-purple-600">{affiliateStats.todayClicks}</p>
                    <p className="text-xs text-gray-400">trong 24h qua</p>
                  </div>
                  <div className="bg-white rounded-2xl p-4 shadow-sm">
                    <div className="flex items-center gap-2 mb-2">
                      <div className="w-8 h-8 bg-orange-50 rounded-xl flex items-center justify-center">
                        <Link2 className="w-4 h-4 text-orange-600" />
                      </div>
                      <span className="text-xs text-gray-500">Link đã tạo</span>
                    </div>
                    <p className="text-xl font-bold text-orange-600">{affiliateStats.totalLinks}</p>
                    <p className="text-xs text-gray-400">sản phẩm</p>
                  </div>
                  <div className="bg-white rounded-2xl p-4 shadow-sm">
                    <div className="flex items-center gap-2 mb-2">
                      <div className="w-8 h-8 bg-green-50 rounded-xl flex items-center justify-center">
                        <BarChart2 className="w-4 h-4 text-green-600" />
                      </div>
                      <span className="text-xs text-gray-500">Click tuần này</span>
                    </div>
                    <p className="text-xl font-bold text-green-600">{affiliateStats.weekClicks}</p>
                    <p className="text-xs text-gray-400">7 ngày qua</p>
                  </div>
                </div>

                {/* Nguồn traffic */}
                {affiliateStats.sourceBreakdown && affiliateStats.sourceBreakdown.length > 0 && (
                  <div className="bg-white rounded-2xl p-4 shadow-sm">
                    <p className="text-sm font-semibold text-gray-700 mb-3">Nguồn truy cập</p>
                    <div className="space-y-2">
                      {affiliateStats.sourceBreakdown.map((s: any) => (
                        <div key={s.source} className="flex items-center gap-2">
                          <span className="text-xs text-gray-500 w-20 capitalize">{s.source === "direct" ? "Trực tiếp" : s.source}</span>
                          <div className="flex-1 bg-gray-100 rounded-full h-2">
                            <div
                              className="bg-primary h-2 rounded-full transition-all"
                              style={{ width: `${affiliateStats.totalClicks > 0 ? (s.count / affiliateStats.totalClicks) * 100 : 0}%` }}
                            />
                          </div>
                          <span className="text-xs font-semibold text-gray-700 w-8 text-right">{s.count}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Biểu đồ 7 ngày */}
                {affiliateStats.byDay && affiliateStats.byDay.length > 0 && (() => {
                  // Lấy 7 ngày gần nhất
                  const today = new Date();
                  const days7 = Array.from({ length: 7 }, (_, i) => {
                    const d = new Date(today);
                    d.setDate(d.getDate() - (6 - i));
                    return d.toISOString().slice(0, 10);
                  });
                  const dayMap: Record<string, number> = {};
                  (affiliateStats.byDay as { date: string; count: number }[]).forEach(d => { dayMap[d.date] = d.count; });
                  const maxVal = Math.max(...days7.map(d => dayMap[d] ?? 0), 1);
                  return (
                    <div className="bg-white rounded-2xl p-4 shadow-sm">
                      <p className="text-sm font-semibold text-gray-700 mb-4">Click 7 ngày gần nhất</p>
                      <div className="flex items-end gap-1.5 h-24">
                        {days7.map(date => {
                          const val = dayMap[date] ?? 0;
                          const pct = Math.round((val / maxVal) * 100);
                          const label = new Date(date).toLocaleDateString("vi-VN", { day: "2-digit", month: "2-digit" });
                          const isToday = date === today.toISOString().slice(0, 10);
                          return (
                            <div key={date} className="flex-1 flex flex-col items-center gap-1">
                              {val > 0 && <span className="text-xs font-bold text-primary">{val}</span>}
                              <div className="w-full flex flex-col justify-end" style={{ height: 64 }}>
                                <div
                                  className={`w-full rounded-t-lg transition-all ${isToday ? "bg-primary" : "bg-primary/30"}`}
                                  style={{ height: `${Math.max(pct, val > 0 ? 8 : 0)}%` }}
                                />
                              </div>
                              <span className={`text-xs ${isToday ? "text-primary font-semibold" : "text-gray-400"}`}>{label.replace("/2026", "")}</span>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  );
                })()}

                {/* Top sản phẩm */}
                {affiliateStats.topProducts && affiliateStats.topProducts.length > 0 && (
                  <div className="bg-white rounded-2xl p-4 shadow-sm">
                    <p className="text-sm font-semibold text-gray-700 mb-3">Sản phẩm được click nhiều nhất</p>
                    <div className="space-y-2">
                      {affiliateStats.topProducts.map((p: any, i: number) => (
                        <div key={p.productId} className="flex items-center gap-3">
                          <span className="w-5 h-5 rounded-full bg-primary/10 text-primary text-xs flex items-center justify-center font-bold">{i + 1}</span>
                          <span className="flex-1 text-xs text-gray-700 truncate">{p.productName}</span>
                          <span className="text-xs font-semibold text-gray-800">{p.clicks} click</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </>
            ) : (
              <div className="bg-white rounded-2xl p-8 text-center">
                <Link2 className="w-10 h-10 text-gray-300 mx-auto mb-3" />
                <p className="text-gray-400 text-sm">Chưa có dữ liệu affiliate</p>
                <p className="text-gray-300 text-xs mt-1">Tạo link affiliate trên trang sản phẩm để bắt đầu</p>
              </div>
            )}
          </div>
        )}

        {activeTab === "orders" && (
          <div className="space-y-3">
            {ordersLoading ? (
              [...Array(4)].map((_, i) => (
                <div key={i} className="bg-white rounded-2xl p-4 h-20 animate-pulse bg-gray-100" />
              ))
            ) : !orders?.length ? (
              <div className="bg-white rounded-2xl p-8 text-center">
                <Package className="w-10 h-10 text-gray-300 mx-auto mb-3" />
                <p className="text-gray-400 text-sm">Chưa có đơn hàng nào qua link của bạn</p>
                <p className="text-gray-300 text-xs mt-1">Chia sẻ link affiliate để bắt đầu kiếm hoa hồng</p>
              </div>
            ) : (
              orders.map((order: any) => {
                const status = STATUS_MAP[order.orderStatus] ?? STATUS_MAP.pending;
                const commission = Number(staff.commission ?? 5);
                // Đơn referral (last-click cookie): dùng referredCommission đã tính sẵn
                const isReferral = order.referredByStaffId && order.referredByStaffId !== order.staffId;
                const earned = order.orderStatus === "delivered"
                  ? (isReferral ? Number(order.referredCommission ?? 0) : Number(order.total) * commission / 100)
                  : 0;
                return (
                  <div key={order.id} className="bg-white rounded-2xl p-4 shadow-sm">
                    <div className="flex items-start justify-between mb-2">
                      <div>
                        <div className="flex items-center gap-2">
                          <p className="font-semibold text-sm text-gray-800">{order.orderCode}</p>
                          {isReferral && (
                            <span className="text-xs bg-orange-100 text-orange-600 px-1.5 py-0.5 rounded-full font-semibold">Referral</span>
                          )}
                        </div>
                        <p className="text-xs text-gray-400">{order.customerName} · {order.customerPhone}</p>
                      </div>
                      <span className={`flex items-center gap-1 text-xs font-medium px-2 py-1 rounded-full ${status.color}`}>
                        {status.icon}{status.label}
                      </span>
                    </div>
                    <div className="flex items-center justify-between pt-2 border-t border-gray-50">
                      <p className="text-sm font-bold text-gray-800">{formatPrice(Number(order.total))}</p>
                      {earned > 0 ? (
                        <p className="text-xs font-semibold text-green-600">+{formatPrice(earned)} hoa hồng</p>
                      ) : (
                        <p className="text-xs text-gray-400">Hoa hồng khi giao thành công</p>
                      )}
                    </div>
                    <p className="text-xs text-gray-300 mt-1">
                      {new Date(order.createdAt).toLocaleDateString("vi-VN", { day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" })}
                    </p>
                  </div>
                );
              })
            )}
          </div>
        )}
      </div>
    </div>
  );
}
