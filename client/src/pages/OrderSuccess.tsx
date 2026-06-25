import { useParams, useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import { formatPrice, ORDER_STATUS_LABELS, PAYMENT_METHOD_LABELS } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { CheckCircle, Package, Phone, Home } from "lucide-react";

export default function OrderSuccess() {
  const { code } = useParams<{ code: string }>();
  const [, navigate] = useLocation();
  const { data, isLoading } = trpc.orders.byCode.useQuery({ code: code ?? "" }, { enabled: !!code });

  if (isLoading) return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center">
      <div className="animate-spin w-8 h-8 border-2 border-primary border-t-transparent rounded-full" />
    </div>
  );

  const order = data?.order;
  const items = data?.items ?? [];

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container py-8">
        {/* Success Icon */}
        <div className="text-center mb-6">
          <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <CheckCircle className="w-10 h-10 text-green-500" />
          </div>
          <h1 className="text-xl font-bold text-gray-800 mb-1">Đặt hàng thành công!</h1>
          <p className="text-gray-500 text-sm">Chúng tôi sẽ liên hệ xác nhận đơn hàng sớm nhất</p>
        </div>

        {order && (
          <div className="space-y-3">
            {/* Order Info */}
            <div className="bg-white rounded-xl p-4">
              <div className="flex items-center gap-2 mb-3">
                <Package className="w-4 h-4 text-primary" />
                <span className="font-semibold text-gray-800">Thông tin đơn hàng</span>
              </div>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-500">Mã đơn hàng</span>
                  <span className="font-mono font-bold text-primary">{order.orderCode}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Trạng thái</span>
                  <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${ORDER_STATUS_LABELS[order.orderStatus]?.color ?? ""}`}>
                    {ORDER_STATUS_LABELS[order.orderStatus]?.label ?? order.orderStatus}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Thanh toán</span>
                  <span>{PAYMENT_METHOD_LABELS[order.paymentMethod] ?? order.paymentMethod}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Giao đến</span>
                  <span className="text-right max-w-[60%]">{order.shippingAddress}</span>
                </div>
              </div>
            </div>

            {/* Items */}
            <div className="bg-white rounded-xl p-4">
              <h3 className="font-semibold text-gray-800 mb-3">Sản phẩm đã đặt</h3>
              <div className="space-y-2">
                {items.map((item) => (
                  <div key={item.id} className="flex items-center gap-2">
                    <div className="w-10 h-10 rounded-lg bg-gray-100 overflow-hidden flex-shrink-0">
                      <img src={item.productImage ?? `https://images.unsplash.com/photo-1556911220-bff31c812dba?w=80&q=80`} alt="" className="w-full h-full object-cover" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs text-gray-700 line-clamp-1">{item.productName}</p>
                      <p className="text-xs text-gray-400">x{item.quantity}</p>
                    </div>
                    <span className="text-sm font-medium">{formatPrice(Number(item.price) * item.quantity)}</span>
                  </div>
                ))}
              </div>
              <div className="border-t border-gray-100 mt-3 pt-2 flex justify-between font-bold">
                <span>Tổng cộng</span>
                <span className="text-primary">{formatPrice(Number(order.total))}</span>
              </div>
            </div>

            {/* Contact */}
            <div className="bg-primary/5 border border-primary/20 rounded-xl p-4 text-center">
              <p className="text-sm text-gray-600 mb-2">Cần hỗ trợ? Liên hệ ngay:</p>
              <a href="tel:0966388746" className="flex items-center justify-center gap-2 text-primary font-bold text-lg">
                <Phone className="w-5 h-5" />
                0966.388.746
              </a>
            </div>
          </div>
        )}

        <div className="mt-6 flex gap-3">
          <Button variant="outline" className="flex-1 border-primary text-primary" onClick={() => navigate("/")}>
            <Home className="w-4 h-4 mr-1.5" />
            Về trang chủ
          </Button>
          <Button className="flex-1 bg-primary text-white" onClick={() => navigate("/san-pham")}>
            Tiếp tục mua
          </Button>
        </div>
      </div>
    </div>
  );
}
