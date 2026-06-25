import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { formatPrice, ORDER_STATUS_LABELS, PAYMENT_STATUS_LABELS, PAYMENT_METHOD_LABELS } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "sonner";
import { Search, ShoppingBag, Package, User, Phone, MapPin, CreditCard, Clock, X } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";

const ORDER_STATUSES = ["pending", "confirmed", "processing", "shipping", "delivered", "cancelled", "returned"];
const PAYMENT_STATUSES = ["pending", "paid", "failed", "refunded"];

// ── Order Detail Popup ────────────────────────────────────────────────────────
function OrderDetailDialog({ orderId, onClose }: { orderId: number; onClose: () => void }) {
  const { data, isLoading } = trpc.orders.detail.useQuery({ id: orderId });
  const utils = trpc.useUtils();
  const updateStatus = trpc.orders.updateStatus.useMutation({
    onSuccess: () => { toast.success("Cập nhật thành công"); utils.orders.detail.invalidate({ id: orderId }); utils.orders.adminList.invalidate(); },
    onError: () => toast.error("Có lỗi xảy ra"),
  });

  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent className="max-w-sm max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Package className="w-4 h-4 text-primary" />
            {isLoading ? "Đang tải..." : `Chi tiết ${data?.order.orderCode}`}
          </DialogTitle>
        </DialogHeader>

        {isLoading ? (
          <div className="space-y-3">{[1,2,3,4].map(i => <Skeleton key={i} className="h-10 w-full" />)}</div>
        ) : !data ? (
          <p className="text-center text-gray-400 py-6">Không tìm thấy đơn hàng</p>
        ) : (
          <div className="space-y-4 text-sm">
            {/* Trạng thái */}
            <div className="flex items-center gap-2 flex-wrap">
              <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${ORDER_STATUS_LABELS[data.order.orderStatus]?.color ?? "bg-gray-100 text-gray-600"}`}>
                {ORDER_STATUS_LABELS[data.order.orderStatus]?.label ?? data.order.orderStatus}
              </span>
              <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${PAYMENT_STATUS_LABELS[data.order.paymentStatus]?.color ?? "bg-gray-100 text-gray-600"}`}>
                {PAYMENT_STATUS_LABELS[data.order.paymentStatus]?.label ?? data.order.paymentStatus}
              </span>
              <span className="text-xs text-gray-400 ml-auto">
                {new Date(data.order.createdAt).toLocaleString("vi-VN")}
              </span>
            </div>

            {/* Thông tin khách */}
            <div className="bg-gray-50 rounded-xl p-3 space-y-1.5">
              <div className="flex items-center gap-2 text-gray-700">
                <User className="w-3.5 h-3.5 text-gray-400 flex-shrink-0" />
                <span className="font-medium">{data.order.customerName}</span>
              </div>
              <div className="flex items-center gap-2 text-gray-600">
                <Phone className="w-3.5 h-3.5 text-gray-400 flex-shrink-0" />
                <span>{data.order.customerPhone}</span>
              </div>
              <div className="flex items-start gap-2 text-gray-600">
                <MapPin className="w-3.5 h-3.5 text-gray-400 flex-shrink-0 mt-0.5" />
                <span>{data.order.shippingAddress}{data.order.shippingDistrict ? `, ${data.order.shippingDistrict}` : ""}{data.order.shippingCity ? `, ${data.order.shippingCity}` : ""}</span>
              </div>
              <div className="flex items-center gap-2 text-gray-600">
                <CreditCard className="w-3.5 h-3.5 text-gray-400 flex-shrink-0" />
                <span>{PAYMENT_METHOD_LABELS[data.order.paymentMethod] ?? data.order.paymentMethod}</span>
              </div>
            </div>

            {/* Sản phẩm */}
            <div>
              <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">Sản phẩm ({data.items.length})</p>
              <div className="space-y-2">
                {data.items.map((item: any) => (
                  <div key={item.id} className="flex items-center gap-2">
                    {item.productImage ? (
                      <img src={item.productImage} alt={item.productName} className="w-10 h-10 rounded-lg object-cover flex-shrink-0 border border-gray-100" />
                    ) : (
                      <div className="w-10 h-10 rounded-lg bg-gray-100 flex items-center justify-center flex-shrink-0">
                        <Package className="w-4 h-4 text-gray-400" />
                      </div>
                    )}
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-medium text-gray-800 truncate">{item.productName}</p>
                      <p className="text-xs text-gray-400">x{item.quantity} × {formatPrice(Number(item.price))}</p>
                    </div>
                    <span className="text-xs font-semibold text-gray-700 flex-shrink-0">
                      {formatPrice(Number(item.price) * item.quantity)}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Tổng tiền */}
            <div className="border-t pt-3 space-y-1">
              <div className="flex justify-between text-gray-500 text-xs">
                <span>Tạm tính</span><span>{formatPrice(Number(data.order.subtotal))}</span>
              </div>
              <div className="flex justify-between text-gray-500 text-xs">
                <span>Phí ship</span><span>{formatPrice(Number(data.order.shippingFee))}</span>
              </div>
              {Number(data.order.discount) > 0 && (
                <div className="flex justify-between text-green-600 text-xs">
                  <span>Giảm giá{data.order.voucherCode ? ` (${data.order.voucherCode})` : ""}</span>
                  <span>-{formatPrice(Number(data.order.discount))}</span>
                </div>
              )}
              <div className="flex justify-between font-bold text-sm pt-1 border-t">
                <span>Tổng cộng</span>
                <span className="text-primary">{formatPrice(Number(data.order.total))}</span>
              </div>
            </div>

            {data.order.notes && (
              <div className="bg-amber-50 border border-amber-200 rounded-lg p-2 text-xs text-amber-700">
                <span className="font-medium">Ghi chú:</span> {data.order.notes}
              </div>
            )}

            {/* Cập nhật trạng thái */}
            <div className="grid grid-cols-2 gap-2 pt-1">
              <div>
                <label className="text-xs text-gray-500 block mb-1">Trạng thái đơn</label>
                <select
                  value={data.order.orderStatus}
                  onChange={(e) => updateStatus.mutate({ id: data.order.id, status: e.target.value as any })}
                  className="w-full border border-gray-200 rounded-lg px-2 py-1.5 text-xs outline-none focus:border-primary"
                >
                  {ORDER_STATUSES.map((s) => <option key={s} value={s}>{ORDER_STATUS_LABELS[s]?.label ?? s}</option>)}
                </select>
              </div>
              <div>
                <label className="text-xs text-gray-500 block mb-1">Thanh toán</label>
                <select
                  value={data.order.paymentStatus}
                  onChange={(e) => updateStatus.mutate({ id: data.order.id, status: data.order.orderStatus as any, paymentStatus: e.target.value as any })}
                  className="w-full border border-gray-200 rounded-lg px-2 py-1.5 text-xs outline-none focus:border-primary"
                >
                  {PAYMENT_STATUSES.map((s) => <option key={s} value={s}>{PAYMENT_STATUS_LABELS[s]?.label ?? s}</option>)}
                </select>
              </div>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}

// ── Customer Detail Popup ─────────────────────────────────────────────────────
function CustomerDetailDialog({ phone, name, onClose }: { phone: string; name: string; onClose: () => void }) {
  const { data: history, isLoading } = trpc.customers.orderHistory.useQuery({ phone });

  const totalSpent = history?.reduce((sum: number, o: any) => sum + Number(o.total), 0) ?? 0;
  const paidOrders = history?.filter((o: any) => o.paymentStatus === "paid").length ?? 0;

  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent className="max-w-sm max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <User className="w-4 h-4 text-primary" />
            {name}
          </DialogTitle>
        </DialogHeader>

        {isLoading ? (
          <div className="space-y-3">{[1,2,3].map(i => <Skeleton key={i} className="h-12 w-full" />)}</div>
        ) : (
          <div className="space-y-4 text-sm">
            {/* Thống kê */}
            <div className="grid grid-cols-3 gap-2">
              <div className="bg-primary/5 rounded-xl p-2.5 text-center">
                <p className="text-lg font-bold text-primary">{history?.length ?? 0}</p>
                <p className="text-xs text-gray-500">Đơn hàng</p>
              </div>
              <div className="bg-green-50 rounded-xl p-2.5 text-center">
                <p className="text-lg font-bold text-green-600">{paidOrders}</p>
                <p className="text-xs text-gray-500">Đã thanh toán</p>
              </div>
              <div className="bg-orange-50 rounded-xl p-2.5 text-center">
                <p className="text-xs font-bold text-orange-600">{formatPrice(totalSpent)}</p>
                <p className="text-xs text-gray-500">Tổng chi</p>
              </div>
            </div>

            {/* Thông tin liên hệ */}
            <div className="bg-gray-50 rounded-xl p-3 space-y-1.5">
              <div className="flex items-center gap-2 text-gray-700">
                <Phone className="w-3.5 h-3.5 text-gray-400" />
                <span className="font-medium">{phone}</span>
              </div>
            </div>

            {/* Lịch sử đơn hàng */}
            <div>
              <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">Lịch sử đơn hàng</p>
              {!history || history.length === 0 ? (
                <p className="text-center text-gray-400 text-xs py-4">Chưa có đơn hàng</p>
              ) : (
                <div className="space-y-2">
                  {history.map((o: any) => (
                    <div key={o.id} className="flex items-center gap-2 p-2 rounded-lg border border-gray-100 hover:bg-gray-50">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span className="font-mono text-xs font-bold text-primary">{o.orderCode}</span>
                          <span className={`text-xs px-1.5 py-0.5 rounded-full ${ORDER_STATUS_LABELS[o.orderStatus]?.color ?? "bg-gray-100 text-gray-600"}`}>
                            {ORDER_STATUS_LABELS[o.orderStatus]?.label ?? o.orderStatus}
                          </span>
                        </div>
                        <p className="text-xs text-gray-400 mt-0.5">{new Date(o.createdAt).toLocaleDateString("vi-VN")}</p>
                      </div>
                      <div className="text-right flex-shrink-0">
                        <p className="text-xs font-semibold text-gray-700">{formatPrice(Number(o.total))}</p>
                        <span className={`text-xs ${PAYMENT_STATUS_LABELS[o.paymentStatus]?.color ?? "bg-gray-100 text-gray-600"} px-1 py-0.5 rounded`}>
                          {PAYMENT_STATUS_LABELS[o.paymentStatus]?.label ?? o.paymentStatus}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}

// ── Main Component ────────────────────────────────────────────────────────────
export default function AdminOrders() {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("");
  const [page, setPage] = useState(0);
  const [viewOrderId, setViewOrderId] = useState<number | null>(null);
  const [viewCustomer, setViewCustomer] = useState<{ phone: string; name: string } | null>(null);
  const utils = trpc.useUtils();
  const limit = 15;

  const { data, isLoading } = trpc.orders.adminList.useQuery({
    search: search || undefined,
    status: statusFilter || undefined,
    limit,
    offset: page * limit,
  });

  const updateStatus = trpc.orders.updateStatus.useMutation({
    onSuccess: () => { toast.success("Cập nhật trạng thái thành công"); utils.orders.adminList.invalidate(); },
    onError: () => toast.error("Có lỗi xảy ra"),
  });

  const orders = data?.items ?? [];
  const total = data?.total ?? 0;

  return (
    <div className="space-y-4">
      {/* Filters */}
      <div className="flex gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            placeholder="Tìm theo tên khách hàng..."
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(0); }}
            className="w-full pl-9 pr-4 py-2 border border-gray-200 rounded-lg text-sm outline-none focus:border-primary"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => { setStatusFilter(e.target.value); setPage(0); }}
          className="border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-primary bg-white"
        >
          <option value="">Tất cả</option>
          {ORDER_STATUSES.map((s) => <option key={s} value={s}>{ORDER_STATUS_LABELS[s]?.label ?? s}</option>)}
        </select>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl shadow-sm overflow-hidden">
        {isLoading ? (
          <div className="p-4 space-y-3">{[1,2,3,4,5].map(i => <Skeleton key={i} className="h-14 w-full" />)}</div>
        ) : orders.length === 0 ? (
          <div className="text-center py-12 text-gray-400">
            <ShoppingBag className="w-10 h-10 mx-auto mb-2 opacity-40" />
            <p className="text-sm">Không có đơn hàng nào</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b border-gray-100">
                <tr>
                  <th className="text-left px-4 py-3 text-xs font-medium text-gray-500">Mã đơn</th>
                  <th className="text-left px-4 py-3 text-xs font-medium text-gray-500">Khách hàng</th>
                  <th className="text-left px-4 py-3 text-xs font-medium text-gray-500">Tổng tiền</th>
                  <th className="text-left px-4 py-3 text-xs font-medium text-gray-500">Trạng thái</th>
                  <th className="text-left px-4 py-3 text-xs font-medium text-gray-500">Thanh toán</th>
                  <th className="text-right px-4 py-3 text-xs font-medium text-gray-500">Cập nhật</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {orders.map((order) => (
                  <tr key={order.id} className="hover:bg-gray-50 transition-colors">
                    {/* Mã đơn — click để xem chi tiết */}
                    <td className="px-4 py-3">
                      <button
                        onClick={() => setViewOrderId(order.id)}
                        className="font-mono text-xs font-bold text-primary hover:underline hover:text-primary/80 transition-colors text-left"
                        title="Xem chi tiết đơn hàng"
                      >
                        {order.orderCode}
                      </button>
                    </td>
                    {/* Tên khách — click để xem thông tin khách */}
                    <td className="px-4 py-3">
                      <button
                        onClick={() => setViewCustomer({ phone: order.customerPhone, name: order.customerName })}
                        className="text-left hover:text-primary transition-colors group"
                        title="Xem thông tin khách hàng"
                      >
                        <p className="font-medium text-gray-800 group-hover:text-primary group-hover:underline">{order.customerName}</p>
                        <p className="text-xs text-gray-400">{order.customerPhone}</p>
                      </button>
                    </td>
                    <td className="px-4 py-3 font-medium text-gray-800">{formatPrice(Number(order.total))}</td>
                    <td className="px-4 py-3">
                      <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${ORDER_STATUS_LABELS[order.orderStatus]?.color ?? "bg-gray-100 text-gray-600"}`}>
                        {ORDER_STATUS_LABELS[order.orderStatus]?.label ?? order.orderStatus}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${PAYMENT_STATUS_LABELS[order.paymentStatus]?.color ?? "bg-gray-100 text-gray-600"}`}>
                        {PAYMENT_STATUS_LABELS[order.paymentStatus]?.label ?? order.paymentStatus}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end">
                        <select
                          value={order.orderStatus}
                          onChange={(e) => updateStatus.mutate({ id: order.id, status: e.target.value as any })}
                          className="text-xs border border-gray-200 rounded-lg px-2 py-1 outline-none focus:border-primary bg-white"
                        >
                          {ORDER_STATUSES.map((s) => <option key={s} value={s}>{ORDER_STATUS_LABELS[s]?.label ?? s}</option>)}
                        </select>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        {total > limit && (
          <div className="flex items-center justify-between px-4 py-3 border-t border-gray-100">
            <span className="text-xs text-gray-400">{total} đơn hàng</span>
            <div className="flex gap-2">
              <Button size="sm" variant="outline" disabled={page === 0} onClick={() => setPage(page - 1)}>Trước</Button>
              <Button size="sm" variant="outline" disabled={(page + 1) * limit >= total} onClick={() => setPage(page + 1)}>Sau</Button>
            </div>
          </div>
        )}
      </div>

      {/* Popups */}
      {viewOrderId !== null && (
        <OrderDetailDialog orderId={viewOrderId} onClose={() => setViewOrderId(null)} />
      )}
      {viewCustomer && (
        <CustomerDetailDialog phone={viewCustomer.phone} name={viewCustomer.name} onClose={() => setViewCustomer(null)} />
      )}
    </div>
  );
}
