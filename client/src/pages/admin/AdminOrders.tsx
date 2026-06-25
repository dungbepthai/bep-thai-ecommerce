import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { formatPrice, ORDER_STATUS_LABELS, PAYMENT_STATUS_LABELS, PAYMENT_METHOD_LABELS } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "sonner";
import { Search, ShoppingBag, Eye } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

const ORDER_STATUSES = ["pending", "confirmed", "processing", "shipping", "delivered", "cancelled", "returned"];
const PAYMENT_STATUSES = ["pending", "paid", "failed", "refunded"];

export default function AdminOrders() {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("");
  const [page, setPage] = useState(0);
  const [viewOrder, setViewOrder] = useState<any>(null);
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
                  <th className="text-right px-4 py-3 text-xs font-medium text-gray-500">Hành động</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {orders.map((order) => (
                  <tr key={order.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-4 py-3">
                      <span className="font-mono text-xs font-bold text-primary">{order.orderCode}</span>
                    </td>
                    <td className="px-4 py-3">
                      <div>
                        <p className="font-medium text-gray-800">{order.customerName}</p>
                        <p className="text-xs text-gray-400">{order.customerPhone}</p>
                      </div>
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
                      <div className="flex items-center justify-end gap-1">
                        <button onClick={() => setViewOrder(order)} className="p-1.5 text-gray-400 hover:text-primary rounded-lg hover:bg-primary/5 transition-colors">
                          <Eye className="w-4 h-4" />
                        </button>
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

      {/* View Order Dialog */}
      {viewOrder && (
        <Dialog open={!!viewOrder} onOpenChange={() => setViewOrder(null)}>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>Chi tiết đơn hàng {viewOrder.orderCode}</DialogTitle>
            </DialogHeader>
            <div className="space-y-3 text-sm max-h-96 overflow-y-auto">
              <div className="grid grid-cols-2 gap-2">
                <div><span className="text-gray-500">Khách hàng:</span><p className="font-medium">{viewOrder.customerName}</p></div>
                <div><span className="text-gray-500">Điện thoại:</span><p className="font-medium">{viewOrder.customerPhone}</p></div>
                <div className="col-span-2"><span className="text-gray-500">Địa chỉ:</span><p className="font-medium">{viewOrder.shippingAddress}</p></div>
                <div><span className="text-gray-500">Thanh toán:</span><p className="font-medium">{PAYMENT_METHOD_LABELS[viewOrder.paymentMethod] ?? viewOrder.paymentMethod}</p></div>
                <div><span className="text-gray-500">Nguồn:</span><p className="font-medium">{viewOrder.source ?? "Website"}</p></div>
              </div>
              <div className="border-t pt-2">
                <div className="flex justify-between"><span className="text-gray-500">Tạm tính:</span><span>{formatPrice(Number(viewOrder.subtotal))}</span></div>
                <div className="flex justify-between"><span className="text-gray-500">Phí ship:</span><span>{formatPrice(Number(viewOrder.shippingFee))}</span></div>
                {Number(viewOrder.discount) > 0 && <div className="flex justify-between text-green-600"><span>Giảm giá:</span><span>-{formatPrice(Number(viewOrder.discount))}</span></div>}
                <div className="flex justify-between font-bold pt-1 border-t"><span>Tổng cộng:</span><span className="text-primary">{formatPrice(Number(viewOrder.total))}</span></div>
              </div>
              {viewOrder.notes && <div className="bg-gray-50 rounded-lg p-2"><span className="text-gray-500 text-xs">Ghi chú:</span><p className="text-sm">{viewOrder.notes}</p></div>}
              <div className="flex gap-2">
                <div className="flex-1">
                  <label className="text-xs text-gray-500 block mb-1">Trạng thái đơn</label>
                  <select
                    value={viewOrder.orderStatus}
                    onChange={(e) => { updateStatus.mutate({ id: viewOrder.id, status: e.target.value as any }); setViewOrder({ ...viewOrder, orderStatus: e.target.value }); }}
                    className="w-full border border-gray-200 rounded-lg px-2 py-1.5 text-sm outline-none focus:border-primary"
                  >
                    {ORDER_STATUSES.map((s) => <option key={s} value={s}>{ORDER_STATUS_LABELS[s]?.label ?? s}</option>)}
                  </select>
                </div>
                <div className="flex-1">
                  <label className="text-xs text-gray-500 block mb-1">Thanh toán</label>
                  <select
                    value={viewOrder.paymentStatus}
                    onChange={(e) => { updateStatus.mutate({ id: viewOrder.id, status: viewOrder.orderStatus, paymentStatus: e.target.value as any }); setViewOrder({ ...viewOrder, paymentStatus: e.target.value }); }}
                    className="w-full border border-gray-200 rounded-lg px-2 py-1.5 text-sm outline-none focus:border-primary"
                  >
                    {PAYMENT_STATUSES.map((s) => <option key={s} value={s}>{PAYMENT_STATUS_LABELS[s]?.label ?? s}</option>)}
                  </select>
                </div>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}
