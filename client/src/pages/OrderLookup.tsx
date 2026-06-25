import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Search, Package, ArrowLeft, MapPin, Phone, CreditCard } from "lucide-react";
import { formatPrice, ORDER_STATUS_LABELS, PAYMENT_STATUS_LABELS, PAYMENT_METHOD_LABELS } from "@/lib/utils";

export default function OrderLookup() {
  const [code, setCode] = useState("");
  const [searchCode, setSearchCode] = useState<string | null>(null);

  const { data, isLoading, error } = trpc.orders.byCode.useQuery(
    { code: searchCode! },
    { enabled: !!searchCode }
  );

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (code.trim()) setSearchCode(code.trim().toUpperCase());
  };

  const statusInfo = data ? ORDER_STATUS_LABELS[(data.order as any).orderStatus ?? (data.order as any).status] : null;
  const paymentInfo = data ? PAYMENT_STATUS_LABELS[(data.order as any).paymentStatus] : null;

  const STEPS = [
    { key: "pending", label: "Chờ xác nhận" },
    { key: "confirmed", label: "Đã xác nhận" },
    { key: "processing", label: "Đang xử lý" },
    { key: "shipping", label: "Đang giao" },
    { key: "delivered", label: "Đã giao" },
  ];
  const currentStep = data ? STEPS.findIndex((s) => s.key === ((data.order as any).orderStatus ?? (data.order as any).status)) : -1;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-lg mx-auto px-4 py-3 flex items-center gap-3">
          <Link href="/">
            <button className="text-gray-500 hover:text-gray-700">
              <ArrowLeft className="w-5 h-5" />
            </button>
          </Link>
          <h1 className="font-semibold text-gray-800">Tra cứu đơn hàng</h1>
        </div>
      </div>

      <div className="max-w-lg mx-auto px-4 py-6 space-y-4">
        {/* Search form */}
        <div className="bg-white rounded-2xl p-5 shadow-sm">
          <p className="text-sm text-gray-500 mb-3">Nhập mã đơn hàng để kiểm tra trạng thái</p>
          <form onSubmit={handleSearch} className="flex gap-2">
            <Input
              placeholder="VD: BT-2024-001"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              className="flex-1 rounded-xl border-gray-200 focus:border-primary focus:ring-primary"
            />
            <Button type="submit" className="bg-primary text-white rounded-xl px-4" disabled={isLoading}>
              <Search className="w-4 h-4" />
            </Button>
          </form>
        </div>

        {/* Loading */}
        {isLoading && (
          <div className="bg-white rounded-2xl p-8 shadow-sm text-center">
            <div className="animate-spin w-8 h-8 border-2 border-primary border-t-transparent rounded-full mx-auto mb-3" />
            <p className="text-sm text-gray-500">Đang tìm kiếm...</p>
          </div>
        )}

        {/* Error */}
        {error && (
          <div className="bg-white rounded-2xl p-6 shadow-sm text-center">
            <Package className="w-12 h-12 text-gray-300 mx-auto mb-3" />
            <p className="font-medium text-gray-700">Không tìm thấy đơn hàng</p>
            <p className="text-sm text-gray-500 mt-1">Mã đơn hàng "{searchCode}" không tồn tại</p>
          </div>
        )}

        {/* Result */}
        {data && (
          <div className="space-y-3">
            {/* Order info */}
            <div className="bg-white rounded-2xl p-5 shadow-sm">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <p className="font-bold text-gray-800 text-lg">{data.order.orderCode}</p>
                  <p className="text-xs text-gray-400 mt-0.5">
                    {new Date(data.order.createdAt).toLocaleDateString("vi-VN", {
                      day: "2-digit", month: "2-digit", year: "numeric",
                      hour: "2-digit", minute: "2-digit"
                    })}
                  </p>
                </div>
                <div className="text-right">
                  <span className={`inline-block text-xs px-2.5 py-1 rounded-full font-medium ${statusInfo?.color}`}>
                    {statusInfo?.label}
                  </span>
                  <div className="mt-1">
                    <span className={`inline-block text-xs px-2.5 py-1 rounded-full font-medium ${paymentInfo?.color}`}>
                      {paymentInfo?.label}
                    </span>
                  </div>
                </div>
              </div>

              {/* Progress steps */}
              {!["cancelled", "returned"].includes((data.order as any).orderStatus ?? (data.order as any).status) && (
                <div className="mb-4">
                  <div className="flex items-center justify-between relative">
                    <div className="absolute left-0 right-0 top-3 h-0.5 bg-gray-200 z-0" />
                    <div
                      className="absolute left-0 top-3 h-0.5 bg-primary z-0 transition-all"
                      style={{ width: currentStep >= 0 ? `${(currentStep / (STEPS.length - 1)) * 100}%` : "0%" }}
                    />
                    {STEPS.map((step, idx) => (
                      <div key={step.key} className="flex flex-col items-center z-10 flex-1">
                        <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center text-xs font-bold transition-all ${
                          idx <= currentStep ? "bg-primary border-primary text-white" : "bg-white border-gray-300 text-gray-400"
                        }`}>
                          {idx < currentStep ? "✓" : idx + 1}
                        </div>
                        <p className={`text-[9px] mt-1 text-center leading-tight ${idx <= currentStep ? "text-primary font-medium" : "text-gray-400"}`}>
                          {step.label}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Customer info */}
              <div className="border-t border-gray-100 pt-3 space-y-2">
                <div className="flex items-center gap-2 text-sm">
                  <Phone className="w-3.5 h-3.5 text-gray-400 flex-shrink-0" />
                  <span className="text-gray-600">{data.order.customerName} — {data.order.customerPhone}</span>
                </div>
                <div className="flex items-start gap-2 text-sm">
                  <MapPin className="w-3.5 h-3.5 text-gray-400 flex-shrink-0 mt-0.5" />
                  <span className="text-gray-600">{data.order.shippingAddress}</span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <CreditCard className="w-3.5 h-3.5 text-gray-400 flex-shrink-0" />
                  <span className="text-gray-600">{PAYMENT_METHOD_LABELS[data.order.paymentMethod] ?? data.order.paymentMethod}</span>
                </div>
              </div>
            </div>

            {/* Items */}
            <div className="bg-white rounded-2xl p-5 shadow-sm">
              <h3 className="font-semibold text-gray-800 mb-3 text-sm">Sản phẩm đã đặt</h3>
              <div className="space-y-3">
                {data.items.map((item: any) => (
                  <div key={item.id} className="flex gap-3">
                    {item.productImage && (
                      <img src={item.productImage} alt={item.productName} className="w-14 h-14 rounded-lg object-cover flex-shrink-0" />
                    )}
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-800 line-clamp-2">{item.productName}</p>
                      <p className="text-xs text-gray-500 mt-0.5">x{item.quantity}</p>
                    </div>
                    <p className="text-sm font-semibold text-primary flex-shrink-0">{formatPrice(item.price * item.quantity)}</p>
                  </div>
                ))}
              </div>

              {/* Totals */}
              <div className="border-t border-gray-100 mt-3 pt-3 space-y-1.5">
                <div className="flex justify-between text-sm text-gray-600">
                  <span>Tạm tính</span>
                  <span>{formatPrice(Number(data.order.subtotal))}</span>
                </div>
                {Number(data.order.shippingFee) > 0 && (
                  <div className="flex justify-between text-sm text-gray-600">
                    <span>Phí vận chuyển</span>
                    <span>{formatPrice(Number(data.order.shippingFee))}</span>
                  </div>
                )}
                {Number(data.order.discount) > 0 && (
                  <div className="flex justify-between text-sm text-green-600">
                    <span>Giảm giá</span>
                    <span>-{formatPrice(Number(data.order.discount))}</span>
                  </div>
                )}
                <div className="flex justify-between font-bold text-gray-800 pt-1 border-t border-gray-100">
                  <span>Tổng cộng</span>
                  <span className="text-primary text-lg">{formatPrice(Number(data.order.total))}</span>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
