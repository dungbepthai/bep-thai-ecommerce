import { useState, useMemo } from "react";
import { useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import { formatPrice, getSessionId, PAYMENT_METHOD_LABELS } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { ChevronLeft, CreditCard, Smartphone, Building2, Wallet, Package } from "lucide-react";
import StorefrontHeader from "@/components/StorefrontHeader";
import Footer from "@/components/Footer";

type PaymentMethod = "vnpay" | "momo" | "credit_card" | "installment" | "cod";

const PAYMENT_OPTIONS: { key: PaymentMethod; label: string; icon: React.ReactNode; desc: string }[] = [
  { key: "vnpay", label: "VNPay", icon: <img src="https://vnpay.vn/s1/statics/img/logo-icon.png" alt="VNPay" className="w-6 h-6 object-contain" onError={(e) => { (e.target as HTMLImageElement).style.display='none'; }}/>, desc: "Thanh toán qua VNPay" },
  { key: "momo", label: "MoMo", icon: <Smartphone className="w-5 h-5 text-pink-500" />, desc: "Ví điện tử MoMo" },
  { key: "credit_card", label: "Thẻ tín dụng", icon: <CreditCard className="w-5 h-5 text-blue-500" />, desc: "Visa, Mastercard, JCB" },
  { key: "installment", label: "Trả góp 0%", icon: <Building2 className="w-5 h-5 text-green-500" />, desc: "Trả góp 0% qua thẻ tín dụng" },
  { key: "cod", label: "Thanh toán khi nhận hàng", icon: <Wallet className="w-5 h-5 text-orange-500" />, desc: "Trả tiền mặt khi nhận hàng" },
];

// Helper: đọc cookie bt_ref (affiliate last-click 7 ngày)
function getAffiliateCookie(): number | undefined {
  const match = document.cookie.match(/(?:^|;\s*)bt_ref=([^;]+)/);
  const val = match ? parseInt(match[1], 10) : NaN;
  return isNaN(val) ? undefined : val;
}

export default function CheckoutPage() {
  const [, navigate] = useLocation();
  const sessionId = useMemo(() => getSessionId(), []);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("cod");
  // Quy tắc 1: Last-click wins — đọc cookie bt_ref tại thời điểm đặt hàng
  const referredByStaffId = useMemo(() => getAffiliateCookie(), []);
  const [form, setForm] = useState({
    customerName: "",
    customerPhone: "",
    customerEmail: "",
    shippingAddress: "",
    shippingCity: "Thái Nguyên",
    shippingDistrict: "",
    shippingWard: "",
    notes: "",
  });

  const { data: cartItems } = trpc.cart.get.useQuery({ sessionId });
  const clearCart = trpc.cart.clear.useMutation();
  const createOrder = trpc.orders.create.useMutation({
    onSuccess: (order) => {
      clearCart.mutate({ sessionId });
      navigate(`/dat-hang-thanh-cong/${order?.orderCode}`);
    },
    onError: (err) => toast.error(err.message || "Có lỗi xảy ra, vui lòng thử lại"),
  });

  const subtotal = cartItems?.reduce((sum, item) => sum + Number(item.product?.price ?? 0) * item.quantity, 0) ?? 0;
  const shippingFee = subtotal >= 1000000 ? 0 : 30000;
  const total = subtotal + shippingFee;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.customerName || !form.customerPhone || !form.shippingAddress) {
      toast.error("Vui lòng điền đầy đủ thông tin giao hàng");
      return;
    }
    if (!cartItems || cartItems.length === 0) {
      toast.error("Giỏ hàng trống");
      return;
    }
    createOrder.mutate({
      ...form,
      subtotal,
      shippingFee,
      discount: 0,
      total,
      paymentMethod,
      // Quy tắc 3: Affiliate > Ads — nếu có cookie affiliate thì ghi đè source
      source: referredByStaffId ? "affiliate" : "website",
      referredByStaffId,
      items: cartItems.map((item) => ({
        productId: item.productId,
        productName: item.product?.name ?? "",
        productImage: item.image ?? undefined,
        quantity: item.quantity,
        price: Number(item.product?.price ?? 0),
        originalPrice: item.product?.originalPrice ? Number(item.product.originalPrice) : undefined,
      })),
    });
  };

  const inputClass = "w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm outline-none focus:border-primary transition-colors";

  return (
    <div className="min-h-screen bg-gray-50">
      <StorefrontHeader />

      <div className="bg-white px-4 py-2 flex items-center gap-2 border-b border-gray-100">
        <button onClick={() => navigate("/gio-hang")} className="flex items-center gap-1 text-gray-500 hover:text-primary text-sm">
          <ChevronLeft className="w-4 h-4" />
          Giỏ hàng
        </button>
        <span className="text-gray-400 text-sm ml-auto font-medium">Đặt hàng</span>
      </div>

      <form onSubmit={handleSubmit}>
        <div className="container py-3 space-y-3">
          {/* Shipping Info */}
          <div className="bg-white rounded-xl p-4">
            <h2 className="font-semibold text-gray-800 mb-3">Thông tin giao hàng</h2>
            <div className="space-y-3">
              <div>
                <label className="text-xs text-gray-500 mb-1 block">Họ tên *</label>
                <input className={inputClass} placeholder="Nguyễn Văn A" value={form.customerName} onChange={(e) => setForm({ ...form, customerName: e.target.value })} required />
              </div>
              <div>
                <label className="text-xs text-gray-500 mb-1 block">Số điện thoại *</label>
                <input className={inputClass} placeholder="0966388746" type="tel" value={form.customerPhone} onChange={(e) => setForm({ ...form, customerPhone: e.target.value })} required />
              </div>
              <div>
                <label className="text-xs text-gray-500 mb-1 block">Địa chỉ giao hàng *</label>
                <input className={inputClass} placeholder="Số nhà, tên đường, phường/xã" value={form.shippingAddress} onChange={(e) => setForm({ ...form, shippingAddress: e.target.value })} required />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-xs text-gray-500 mb-1 block">Quận/Huyện</label>
                  <input className={inputClass} placeholder="Thành phố Thái Nguyên" value={form.shippingDistrict} onChange={(e) => setForm({ ...form, shippingDistrict: e.target.value })} />
                </div>
                <div>
                  <label className="text-xs text-gray-500 mb-1 block">Tỉnh/Thành</label>
                  <input className={inputClass} value={form.shippingCity} onChange={(e) => setForm({ ...form, shippingCity: e.target.value })} />
                </div>
              </div>
              <div>
                <label className="text-xs text-gray-500 mb-1 block">Ghi chú</label>
                <textarea className={inputClass} rows={2} placeholder="Ghi chú cho đơn hàng (tùy chọn)" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
              </div>
            </div>
          </div>

          {/* Payment Method */}
          <div className="bg-white rounded-xl p-4">
            <h2 className="font-semibold text-gray-800 mb-3">Phương thức thanh toán</h2>
            <div className="space-y-2">
              {PAYMENT_OPTIONS.map((opt) => (
                <button
                  key={opt.key}
                  type="button"
                  onClick={() => setPaymentMethod(opt.key)}
                  className={`payment-card w-full flex items-center gap-3 text-left ${paymentMethod === opt.key ? "selected" : ""}`}
                >
                  <div className="w-8 h-8 flex items-center justify-center flex-shrink-0">{opt.icon}</div>
                  <div className="flex-1">
                    <div className="text-sm font-medium text-gray-800">{opt.label}</div>
                    <div className="text-xs text-gray-400">{opt.desc}</div>
                  </div>
                  <div className={`w-4 h-4 rounded-full border-2 flex-shrink-0 ${paymentMethod === opt.key ? "border-primary bg-primary" : "border-gray-300"}`}>
                    {paymentMethod === opt.key && <div className="w-full h-full rounded-full bg-white scale-50" />}
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Order Summary */}
          <div className="bg-white rounded-xl p-4">
            <h2 className="font-semibold text-gray-800 mb-3">Sản phẩm ({cartItems?.length ?? 0})</h2>
            <div className="space-y-2 mb-3">
              {cartItems?.map((item) => (
                <div key={item.id} className="flex items-center gap-2">
                  <div className="w-10 h-10 rounded-lg bg-gray-100 overflow-hidden flex-shrink-0">
                    <img src={item.image ?? `https://images.unsplash.com/photo-1556911220-bff31c812dba?w=80&q=80`} alt="" className="w-full h-full object-cover" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs text-gray-700 line-clamp-1">{item.product?.name}</p>
                    <p className="text-xs text-gray-400">x{item.quantity}</p>
                  </div>
                  <span className="text-sm font-medium text-gray-800">{formatPrice(Number(item.product?.price ?? 0) * item.quantity)}</span>
                </div>
              ))}
            </div>
            <div className="border-t border-gray-100 pt-2 space-y-1.5">
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Tạm tính</span>
                <span>{formatPrice(subtotal)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Phí vận chuyển</span>
                <span className={shippingFee === 0 ? "text-green-600" : ""}>{shippingFee === 0 ? "Miễn phí" : formatPrice(shippingFee)}</span>
              </div>
              <div className="flex justify-between font-bold pt-1 border-t border-gray-100">
                <span>Tổng cộng</span>
                <span className="text-primary text-lg">{formatPrice(total)}</span>
              </div>
            </div>
          </div>
        </div>

        <Footer />
        <div className="h-20" />
        <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 z-50 px-4 py-3">
          <div className="container">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-gray-500">Tổng thanh toán:</span>
              <span className="text-lg font-bold text-primary">{formatPrice(total)}</span>
            </div>
            <Button
              type="submit"
              className="w-full bg-primary hover:bg-primary/90 text-white h-11"
              disabled={createOrder.isPending}
            >
              {createOrder.isPending ? "Đang xử lý..." : `Đặt hàng • ${PAYMENT_METHOD_LABELS[paymentMethod]}`}
            </Button>
          </div>
        </div>
      </form>
    </div>
  );
}
