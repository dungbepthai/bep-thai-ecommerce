import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { formatPrice } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "sonner";
import { Tag, Zap, Plus } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";

export default function AdminPromotions() {
  const [activeTab, setActiveTab] = useState<"vouchers" | "flash">("vouchers");
  const [showCreate, setShowCreate] = useState(false);
  const utils = trpc.useUtils();

  const { data: vouchers, isLoading: vLoading } = trpc.vouchers.adminList.useQuery();
  const { data: flashSales, isLoading: fLoading } = trpc.flashSales.adminList.useQuery();

  const createVoucher = trpc.vouchers.create.useMutation({
    onSuccess: () => { toast.success("Tạo voucher thành công"); utils.vouchers.adminList.invalidate(); setShowCreate(false); },
    onError: (e) => toast.error(e.message),
  });

  const [vForm, setVForm] = useState({ code: "", type: "discount_percent" as const, value: "", minOrderAmount: "", description: "" });

  return (
    <div className="space-y-4">
      {/* Tabs */}
      <div className="flex gap-2 bg-white rounded-xl p-1 shadow-sm">
        <button
          onClick={() => setActiveTab("vouchers")}
          className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg text-sm font-medium transition-all ${activeTab === "vouchers" ? "bg-primary text-white" : "text-gray-500 hover:bg-gray-100"}`}
        >
          <Tag className="w-4 h-4" />
          Voucher
        </button>
        <button
          onClick={() => setActiveTab("flash")}
          className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg text-sm font-medium transition-all ${activeTab === "flash" ? "bg-primary text-white" : "text-gray-500 hover:bg-gray-100"}`}
        >
          <Zap className="w-4 h-4" />
          Flash Sale
        </button>
      </div>

      {activeTab === "vouchers" && (
        <div className="space-y-3">
          <div className="flex justify-end">
            <Button className="bg-primary text-white gap-1.5" size="sm" onClick={() => setShowCreate(true)}>
              <Plus className="w-4 h-4" />
              Tạo voucher
            </Button>
          </div>
          <div className="bg-white rounded-xl shadow-sm overflow-hidden">
            {vLoading ? (
              <div className="p-4 space-y-3">{[1,2,3].map(i => <Skeleton key={i} className="h-16 w-full" />)}</div>
            ) : (vouchers ?? []).length === 0 ? (
              <div className="text-center py-10 text-gray-400 text-sm">Chưa có voucher nào</div>
            ) : (
              <div className="divide-y divide-gray-50">
                {(vouchers ?? []).map((v) => (
                  <div key={v.id} className="px-4 py-3 flex items-center gap-3">
                    <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center flex-shrink-0">
                      <Tag className="w-5 h-5 text-primary" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-bold text-primary text-sm">{v.code}</span>
                        <span className={`text-xs px-1.5 py-0.5 rounded ${v.isActive ? "bg-green-100 text-green-600" : "bg-gray-100 text-gray-500"}`}>
                          {v.isActive ? "Hoạt động" : "Hết hạn"}
                        </span>
                      </div>
                      <p className="text-xs text-gray-500 mt-0.5">
                        {v.type === "discount_percent" ? `Giảm ${v.value}%` : v.type === "discount_amount" ? `Giảm ${formatPrice(Number(v.value))}` : "Freeship"}
                        {v.minOrderAmount ? ` • Đơn từ ${formatPrice(Number(v.minOrderAmount))}` : ""}
                      </p>
                      {v.description && <p className="text-xs text-gray-400">{v.description}</p>}
                    </div>
                    <div className="text-right text-xs text-gray-400">
                      <div>Đã dùng: {v.usedCount}</div>
                      {v.usageLimit && <div>Giới hạn: {v.usageLimit}</div>}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {activeTab === "flash" && (
        <div className="bg-white rounded-xl shadow-sm overflow-hidden">
          {fLoading ? (
            <div className="p-4 space-y-3">{[1,2].map(i => <Skeleton key={i} className="h-20 w-full" />)}</div>
          ) : (flashSales ?? []).length === 0 ? (
            <div className="text-center py-10 text-gray-400 text-sm">Chưa có flash sale nào</div>
          ) : (
            <div className="divide-y divide-gray-50">
              {(flashSales ?? []).map((fs) => (
                <div key={fs.id} className="px-4 py-3 flex items-center gap-3">
                  <div className="w-10 h-10 bg-orange-100 rounded-lg flex items-center justify-center flex-shrink-0">
                    <Zap className="w-5 h-5 text-orange-500" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-gray-800 text-sm">{fs.name}</span>
                      <span className={`text-xs px-1.5 py-0.5 rounded ${fs.isActive ? "bg-orange-100 text-orange-600" : "bg-gray-100 text-gray-500"}`}>
                        {fs.isActive ? "Đang chạy" : "Đã kết thúc"}
                      </span>
                    </div>
                    <p className="text-xs text-gray-500 mt-0.5">
                      Giảm {fs.discountPercent}% • {new Date(fs.startDate).toLocaleDateString("vi-VN")} → {new Date(fs.endDate).toLocaleDateString("vi-VN")}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Create Voucher Dialog */}
      <Dialog open={showCreate} onOpenChange={setShowCreate}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>Tạo voucher mới</DialogTitle>
          </DialogHeader>
          <form onSubmit={(e) => { e.preventDefault(); createVoucher.mutate({ ...vForm, value: Number(vForm.value), minOrderAmount: vForm.minOrderAmount ? Number(vForm.minOrderAmount) : undefined }); }} className="space-y-3">
            <div>
              <label className="text-xs text-gray-500 mb-1 block">Mã voucher *</label>
              <input className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-primary uppercase" value={vForm.code} onChange={(e) => setVForm({ ...vForm, code: e.target.value.toUpperCase() })} required />
            </div>
            <div>
              <label className="text-xs text-gray-500 mb-1 block">Loại giảm giá</label>
              <select className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-primary" value={vForm.type} onChange={(e) => setVForm({ ...vForm, type: e.target.value as any })}>
                <option value="discount_percent">Giảm theo %</option>
                <option value="discount_amount">Giảm theo số tiền</option>
                <option value="free_shipping">Freeship</option>
              </select>
            </div>
            <div>
              <label className="text-xs text-gray-500 mb-1 block">Giá trị *</label>
              <input className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-primary" type="number" value={vForm.value} onChange={(e) => setVForm({ ...vForm, value: e.target.value })} required />
            </div>
            <div>
              <label className="text-xs text-gray-500 mb-1 block">Đơn hàng tối thiểu</label>
              <input className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-primary" type="number" value={vForm.minOrderAmount} onChange={(e) => setVForm({ ...vForm, minOrderAmount: e.target.value })} />
            </div>
            <div>
              <label className="text-xs text-gray-500 mb-1 block">Mô tả</label>
              <input className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-primary" value={vForm.description} onChange={(e) => setVForm({ ...vForm, description: e.target.value })} />
            </div>
            <Button type="submit" className="w-full bg-primary text-white" disabled={createVoucher.isPending}>
              {createVoucher.isPending ? "Đang tạo..." : "Tạo voucher"}
            </Button>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
