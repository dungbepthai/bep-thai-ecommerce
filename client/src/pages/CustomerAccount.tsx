import { useState, useEffect } from "react";
import { Link, useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { ArrowLeft, Store, User, Phone, Package, LogOut, ChevronRight, Clock, CheckCircle, Truck, XCircle } from "lucide-react";
import { formatPrice } from "@/lib/utils";

type CustomerInfo = { id: number; name: string; phone: string };

const ORDER_STATUS_MAP: Record<string, { label: string; color: string; icon: React.ReactNode }> = {
  pending:    { label: "Chờ xác nhận", color: "text-yellow-600 bg-yellow-50",  icon: <Clock className="w-3.5 h-3.5" /> },
  confirmed:  { label: "Đã xác nhận",  color: "text-blue-600 bg-blue-50",     icon: <CheckCircle className="w-3.5 h-3.5" /> },
  processing: { label: "Đang xử lý",   color: "text-purple-600 bg-purple-50", icon: <Package className="w-3.5 h-3.5" /> },
  shipping:   { label: "Đang giao",    color: "text-orange-600 bg-orange-50", icon: <Truck className="w-3.5 h-3.5" /> },
  delivered:  { label: "Đã giao",      color: "text-green-600 bg-green-50",   icon: <CheckCircle className="w-3.5 h-3.5" /> },
  cancelled:  { label: "Đã hủy",       color: "text-red-600 bg-red-50",       icon: <XCircle className="w-3.5 h-3.5" /> },
};

export default function CustomerAccount() {
  const [, navigate] = useLocation();
  const [customer, setCustomer] = useState<CustomerInfo | null>(null);

  useEffect(() => {
    const stored = localStorage.getItem("bt_customer");
    if (stored) {
      try { setCustomer(JSON.parse(stored)); } catch {}
    }
  }, []);

  const logoutMutation = trpc.customerAuth.logout.useMutation({
    onSuccess: () => {
      localStorage.removeItem("bt_customer");
      toast.success("Đã đăng xuất");
      navigate("/");
    },
  });

  const { data: orders, isLoading } = trpc.orders.byPhone.useQuery(
    { phone: customer?.phone ?? "" },
    { enabled: !!customer?.phone }
  );

  if (!customer) {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col">
        <header className="bg-white border-b border-gray-100 px-4 py-3 flex items-center gap-3">
          <button onClick={() => navigate("/")} className="text-gray-500 p-1"><ArrowLeft className="w-5 h-5" /></button>
          <Link href="/" className="flex items-center gap-1.5 font-bold text-primary text-lg">
            <Store className="w-5 h-5" />Bếp Thái
          </Link>
        </header>
        <div className="flex-1 flex items-center justify-center px-4">
          <div className="bg-white rounded-2xl shadow-sm p-8 text-center max-w-sm w-full">
            <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
              <User className="w-8 h-8 text-primary" />
            </div>
            <h2 className="text-xl font-bold text-gray-800 mb-2">Tài khoản của bạn</h2>
            <p className="text-gray-500 text-sm mb-6">Đăng nhập để xem lịch sử đơn hàng và thông tin tài khoản</p>
            <Button className="w-full bg-primary text-white" onClick={() => navigate("/dang-nhap")}>
              Đăng nhập / Đăng ký
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b border-gray-100 px-4 py-3 flex items-center gap-3 sticky top-0 z-40">
        <button onClick={() => navigate("/")} className="text-gray-500 p-1"><ArrowLeft className="w-5 h-5" /></button>
        <span className="font-semibold text-gray-800 flex-1">Tài khoản của tôi</span>
      </header>

      <div className="max-w-lg mx-auto px-4 py-4 space-y-4">
        {/* Thông tin tài khoản */}
        <div className="bg-white rounded-2xl p-4 flex items-center gap-4">
          <div className="w-14 h-14 bg-primary/10 rounded-full flex items-center justify-center flex-shrink-0">
            <User className="w-7 h-7 text-primary" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="font-bold text-gray-800 text-base">{customer.name}</p>
            <p className="text-sm text-gray-500 flex items-center gap-1 mt-0.5">
              <Phone className="w-3.5 h-3.5" />{customer.phone}
            </p>
          </div>
          <button
            onClick={() => logoutMutation.mutate()}
            className="flex items-center gap-1.5 text-sm text-red-500 hover:text-red-600 transition-colors px-3 py-1.5 rounded-lg hover:bg-red-50"
          >
            <LogOut className="w-4 h-4" />
            Đăng xuất
          </button>
        </div>

        {/* Đơn hàng */}
        <div className="bg-white rounded-2xl overflow-hidden">
          <div className="px-4 py-3 border-b border-gray-50 flex items-center justify-between">
            <h3 className="font-semibold text-gray-800 flex items-center gap-2">
              <Package className="w-4 h-4 text-primary" />
              Đơn hàng của tôi
            </h3>
            <Link href={`/tra-cuu-don-hang?phone=${customer.phone}`} className="text-xs text-primary hover:underline">
              Tra cứu thêm →
            </Link>
          </div>

          {isLoading ? (
            <div className="p-8 text-center">
              <div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin mx-auto" />
            </div>
          ) : !orders || orders.length === 0 ? (
            <div className="p-8 text-center text-gray-400">
              <Package className="w-10 h-10 mx-auto mb-2 opacity-30" />
              <p className="text-sm">Bạn chưa có đơn hàng nào</p>
              <Link href="/">
                <Button variant="outline" size="sm" className="mt-3 text-primary border-primary">
                  Mua sắm ngay
                </Button>
              </Link>
            </div>
          ) : (
            <div className="divide-y divide-gray-50">
              {orders.map((order: any) => {
                const status = ORDER_STATUS_MAP[order.orderStatus] ?? ORDER_STATUS_MAP.pending;
                return (
                  <div key={order.id} className="px-4 py-3">
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="text-sm font-medium text-gray-700">#{order.orderCode}</span>
                      <span className={`flex items-center gap-1 text-xs font-medium px-2 py-0.5 rounded-full ${status.color}`}>
                        {status.icon}{status.label}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-gray-400">
                        {new Date(order.createdAt).toLocaleDateString("vi-VN")}
                      </span>
                      <span className="text-sm font-bold text-primary">
                        {formatPrice(Number(order.total))}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Liên kết nhanh */}
        <div className="bg-white rounded-2xl overflow-hidden">
          {[
            { label: "Tra cứu đơn hàng", href: "/tra-cuu-don-hang", icon: <Package className="w-4 h-4 text-gray-400" /> },
            { label: "Về trang chủ", href: "/", icon: <Store className="w-4 h-4 text-gray-400" /> },
          ].map((item) => (
            <Link key={item.href} href={item.href} className="flex items-center gap-3 px-4 py-3.5 hover:bg-gray-50 transition-colors border-b border-gray-50 last:border-0">
              {item.icon}
              <span className="flex-1 text-sm text-gray-700">{item.label}</span>
              <ChevronRight className="w-4 h-4 text-gray-300" />
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
