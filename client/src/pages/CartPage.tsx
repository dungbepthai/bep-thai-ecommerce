import { useState, useMemo } from "react";
import { Link, useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import { formatPrice, getSessionId } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "sonner";
import { ShoppingCart, Trash2, ChevronLeft, Tag, Plus, Minus } from "lucide-react";
import StorefrontHeader from "@/components/StorefrontHeader";
import Footer from "@/components/Footer";

export default function CartPage() {
  const [, navigate] = useLocation();
  const [voucherCode, setVoucherCode] = useState("");
  const sessionId = useMemo(() => getSessionId(), []);
  const utils = trpc.useUtils();

  const { data: cartItems, isLoading } = trpc.cart.get.useQuery({ sessionId });
  const { data: voucher, refetch: checkVoucher } = trpc.vouchers.check.useQuery(
    { code: voucherCode },
    { enabled: false }
  );

  const upsertMutation = trpc.cart.upsert.useMutation({
    onSuccess: () => utils.cart.get.invalidate(),
  });

  const removeMutation = trpc.cart.remove.useMutation({
    onSuccess: () => utils.cart.get.invalidate(),
  });

  const subtotal = cartItems?.reduce((sum, item) => sum + Number(item.product?.price ?? 0) * item.quantity, 0) ?? 0;
  const shippingFee = subtotal >= 1000000 ? 0 : 30000;
  let discount = 0;
  if (voucher) {
    if (voucher.type === "discount_percent") discount = Math.round(subtotal * Number(voucher.value) / 100);
    else if (voucher.type === "discount_amount") discount = Number(voucher.value);
    else if (voucher.type === "free_shipping") discount = shippingFee;
  }
  const total = Math.max(0, subtotal + shippingFee - discount);

  const handleApplyVoucher = async () => {
    if (!voucherCode.trim()) return;
    const result = await checkVoucher();
    if (result.data) toast.success(`Áp dụng voucher thành công! Giảm ${result.data.type === "discount_percent" ? result.data.value + "%" : formatPrice(Number(result.data.value))}`);
    else toast.error("Mã voucher không hợp lệ hoặc đã hết hạn");
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <StorefrontHeader />
        <div className="container py-4 space-y-3">
          {[1,2,3].map(i => <Skeleton key={i} className="h-24 w-full rounded-xl" />)}
        </div>
      </div>
    );
  }

  if (!cartItems || cartItems.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50">
        <StorefrontHeader />
        <div className="flex flex-col items-center justify-center py-20 px-4 text-center">
          <ShoppingCart className="w-16 h-16 text-gray-200 mb-4" />
          <h2 className="text-lg font-semibold text-gray-700 mb-2">Giỏ hàng trống</h2>
          <p className="text-gray-400 text-sm mb-6">Hãy thêm sản phẩm vào giỏ hàng của bạn</p>
          <Button onClick={() => navigate("/")} className="bg-primary text-white">
            Tiếp tục mua sắm
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <StorefrontHeader />

      <div className="bg-white px-4 py-2 flex items-center gap-2 border-b border-gray-100">
        <button onClick={() => navigate("/")} className="flex items-center gap-1 text-gray-500 hover:text-primary text-sm">
          <ChevronLeft className="w-4 h-4" />
          Tiếp tục mua
        </button>
        <span className="text-gray-400 text-sm ml-auto">Giỏ hàng ({cartItems.length} sản phẩm)</span>
      </div>

      <div className="container py-3 space-y-2.5">
        {/* Cart Items */}
        {cartItems.map((item) => (
          <div key={item.id} className="bg-white rounded-xl p-3 flex gap-3">
            <div className="w-20 h-20 rounded-lg overflow-hidden bg-gray-100 flex-shrink-0">
              <img
                src={item.image ?? `https://images.unsplash.com/photo-1556911220-bff31c812dba?w=200&q=80`}
                alt={item.product?.name}
                className="w-full h-full object-cover"
              />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-gray-800 line-clamp-2 leading-snug">{item.product?.name}</p>
              <p className="text-primary font-bold mt-1">{formatPrice(Number(item.product?.price ?? 0))}</p>
              <div className="flex items-center justify-between mt-2">
                <div className="flex items-center border border-gray-200 rounded-lg overflow-hidden">
                  <button
                    onClick={() => upsertMutation.mutate({ sessionId, productId: item.productId, quantity: Math.max(0, item.quantity - 1) })}
                    className="w-7 h-7 flex items-center justify-center text-gray-500 hover:bg-gray-100"
                  >
                    <Minus className="w-3 h-3" />
                  </button>
                  <span className="w-8 text-center text-sm font-medium">{item.quantity}</span>
                  <button
                    onClick={() => upsertMutation.mutate({ sessionId, productId: item.productId, quantity: item.quantity + 1 })}
                    className="w-7 h-7 flex items-center justify-center text-gray-500 hover:bg-gray-100"
                  >
                    <Plus className="w-3 h-3" />
                  </button>
                </div>
                <button
                  onClick={() => removeMutation.mutate({ sessionId, productId: item.productId })}
                  className="text-red-400 hover:text-red-600 p-1"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        ))}

        {/* Voucher */}
        <div className="bg-white rounded-xl p-3">
          <div className="flex items-center gap-2 mb-2">
            <Tag className="w-4 h-4 text-primary" />
            <span className="text-sm font-medium">Mã giảm giá</span>
          </div>
          <div className="flex gap-2">
            <input
              type="text"
              value={voucherCode}
              onChange={(e) => setVoucherCode(e.target.value.toUpperCase())}
              placeholder="Nhập mã voucher..."
              className="flex-1 border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-primary transition-colors"
            />
            <Button size="sm" variant="outline" className="border-primary text-primary" onClick={handleApplyVoucher}>
              Áp dụng
            </Button>
          </div>
          {voucher && (
            <p className="text-green-600 text-xs mt-1.5">✓ {voucher.description ?? "Voucher đã được áp dụng"}</p>
          )}
        </div>

        {/* Order Summary */}
        <div className="bg-white rounded-xl p-3 space-y-2">
          <h3 className="font-semibold text-gray-800 mb-3">Tóm tắt đơn hàng</h3>
          <div className="flex justify-between text-sm">
            <span className="text-gray-500">Tạm tính</span>
            <span>{formatPrice(subtotal)}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-gray-500">Phí vận chuyển</span>
            <span className={shippingFee === 0 ? "text-green-600 font-medium" : ""}>{shippingFee === 0 ? "Miễn phí" : formatPrice(shippingFee)}</span>
          </div>
          {discount > 0 && (
            <div className="flex justify-between text-sm">
              <span className="text-gray-500">Giảm giá</span>
              <span className="text-green-600">-{formatPrice(discount)}</span>
            </div>
          )}
          <div className="border-t border-gray-100 pt-2 flex justify-between font-bold">
            <span>Tổng cộng</span>
            <span className="text-primary text-lg">{formatPrice(total)}</span>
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
            className="w-full bg-primary hover:bg-primary/90 text-white h-11"
            onClick={() => navigate("/thanh-toan")}
          >
            Đặt hàng ({cartItems.length} sản phẩm)
          </Button>
        </div>
      </div>
    </div>
  );
}
