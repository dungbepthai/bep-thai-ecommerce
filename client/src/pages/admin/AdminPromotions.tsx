import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { formatPrice } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "sonner";
import { Tag, Zap, Plus, Pencil, Trash2, ToggleLeft, ToggleRight } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";

type FSType = "flash_sale" | "mega_sale";

const EMPTY_FS = {
  name: "", type: "flash_sale" as FSType, discountPercent: 20,
  startDate: "", endDate: "", isActive: true, productIds: [] as number[],
};

export default function AdminPromotions() {
  const [activeTab, setActiveTab] = useState<"vouchers" | "flash">("vouchers");
  const [showCreateVoucher, setShowCreateVoucher] = useState(false);
  const [showFSDialog, setShowFSDialog] = useState(false);
  const [editingFS, setEditingFS] = useState<null | { id: number } & typeof EMPTY_FS>(null);
  const [fsForm, setFsForm] = useState<typeof EMPTY_FS>(EMPTY_FS);
  const utils = trpc.useUtils();

  const { data: vouchers, isLoading: vLoading } = trpc.vouchers.adminList.useQuery();
  const { data: flashSales, isLoading: fLoading } = trpc.flashSales.adminList.useQuery();

  // Voucher
  const createVoucher = trpc.vouchers.create.useMutation({
    onSuccess: () => { toast.success("Tạo voucher thành công"); utils.vouchers.adminList.invalidate(); setShowCreateVoucher(false); },
    onError: (e) => toast.error(e.message),
  });
  const [vForm, setVForm] = useState({ code: "", type: "discount_percent" as const, value: "", minOrderAmount: "", description: "" });

  // Flash Sale CRUD
  const createFS = trpc.flashSales.create.useMutation({
    onSuccess: () => { toast.success("Tạo thành công"); utils.flashSales.adminList.invalidate(); setShowFSDialog(false); },
    onError: (e) => toast.error(e.message),
  });
  const updateFS = trpc.flashSales.update.useMutation({
    onSuccess: () => { toast.success("Đã cập nhật"); utils.flashSales.adminList.invalidate(); setShowFSDialog(false); },
    onError: (e) => toast.error(e.message),
  });
  const deleteFS = trpc.flashSales.delete.useMutation({
    onSuccess: () => { toast.success("Đã xóa"); utils.flashSales.adminList.invalidate(); },
    onError: (e) => toast.error(e.message),
  });
  const toggleFS = trpc.flashSales.update.useMutation({
    onSuccess: () => { utils.flashSales.adminList.invalidate(); },
    onError: (e) => toast.error(e.message),
  });

  const openCreateFS = () => {
    setEditingFS(null);
    setFsForm(EMPTY_FS);
    setShowFSDialog(true);
  };

  const openEditFS = (fs: any) => {
    setEditingFS({ id: fs.id, ...fs });
    setFsForm({
      name: fs.name, type: fs.type, discountPercent: fs.discountPercent,
      startDate: new Date(fs.startDate).toISOString().slice(0, 16),
      endDate: new Date(fs.endDate).toISOString().slice(0, 16),
      isActive: fs.isActive, productIds: fs.productIds ?? [],
    });
    setShowFSDialog(true);
  };

  const handleFSSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingFS) {
      updateFS.mutate({ id: editingFS.id, ...fsForm });
    } else {
      createFS.mutate(fsForm);
    }
  };

  const handleDeleteFS = (id: number, name: string) => {
    if (!confirm(`Xóa "${name}"?`)) return;
    deleteFS.mutate({ id });
  };

  const fsLabel = (type: FSType) => type === "mega_sale" ? "Mega Sale" : "Flash Sale";
  const fsColor = (type: FSType) => type === "mega_sale"
    ? { bg: "bg-purple-100", text: "text-purple-600", icon: "text-purple-500" }
    : { bg: "bg-orange-100", text: "text-orange-600", icon: "text-orange-500" };

  return (
    <div className="space-y-4">
      {/* Tabs */}
      <div className="flex gap-2 bg-white rounded-xl p-1 shadow-sm">
        <button
          onClick={() => setActiveTab("vouchers")}
          className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg text-sm font-medium transition-all ${activeTab === "vouchers" ? "bg-primary text-white" : "text-gray-500 hover:bg-gray-100"}`}
        >
          <Tag className="w-4 h-4" /> Voucher
        </button>
        <button
          onClick={() => setActiveTab("flash")}
          className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg text-sm font-medium transition-all ${activeTab === "flash" ? "bg-primary text-white" : "text-gray-500 hover:bg-gray-100"}`}
        >
          <Zap className="w-4 h-4" /> Flash / Mega Sale
        </button>
      </div>

      {/* ── Voucher Tab ── */}
      {activeTab === "vouchers" && (
        <div className="space-y-3">
          <div className="flex justify-end">
            <Button className="bg-primary text-white gap-1.5" size="sm" onClick={() => setShowCreateVoucher(true)}>
              <Plus className="w-4 h-4" /> Tạo voucher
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

      {/* ── Flash / Mega Sale Tab ── */}
      {activeTab === "flash" && (
        <div className="space-y-3">
          <div className="flex justify-end">
            <Button className="bg-primary text-white gap-1.5" size="sm" onClick={openCreateFS}>
              <Plus className="w-4 h-4" /> Tạo chương trình
            </Button>
          </div>
          <div className="bg-white rounded-xl shadow-sm overflow-hidden">
            {fLoading ? (
              <div className="p-4 space-y-3">{[1,2].map(i => <Skeleton key={i} className="h-20 w-full" />)}</div>
            ) : (flashSales ?? []).length === 0 ? (
              <div className="text-center py-10 text-gray-400 text-sm">
                <Zap className="w-8 h-8 mx-auto mb-2 text-gray-300" />
                Chưa có chương trình nào. Nhấn <strong>+ Tạo chương trình</strong> để bắt đầu.
              </div>
            ) : (
              <div className="divide-y divide-gray-50">
                {(flashSales ?? []).map((fs) => {
                  const c = fsColor(fs.type as FSType);
                  const now = new Date();
                  const start = new Date(fs.startDate);
                  const end = new Date(fs.endDate);
                  const statusLabel = !fs.isActive ? "Tắt" : now < start ? "Sắp diễn ra" : now > end ? "Đã kết thúc" : "Đang chạy";
                  const statusColor = !fs.isActive ? "bg-gray-100 text-gray-500" : now < start ? "bg-blue-100 text-blue-600" : now > end ? "bg-gray-100 text-gray-500" : "bg-orange-100 text-orange-600";
                  return (
                    <div key={fs.id} className="px-4 py-3 flex items-center gap-3">
                      <div className={`w-10 h-10 ${c.bg} rounded-lg flex items-center justify-center flex-shrink-0`}>
                        <Zap className={`w-5 h-5 ${c.icon}`} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-semibold text-gray-800 text-sm">{fs.name}</span>
                          <span className={`text-xs px-1.5 py-0.5 rounded-full font-medium ${c.bg} ${c.text}`}>{fsLabel(fs.type as FSType)}</span>
                          <span className={`text-xs px-1.5 py-0.5 rounded-full ${statusColor}`}>{statusLabel}</span>
                        </div>
                        <p className="text-xs text-gray-500 mt-0.5">
                          Giảm {fs.discountPercent}% • {new Date(fs.startDate).toLocaleDateString("vi-VN")} → {new Date(fs.endDate).toLocaleDateString("vi-VN")}
                        </p>
                      </div>
                      <div className="flex items-center gap-1 flex-shrink-0">
                        <button
                          onClick={() => toggleFS.mutate({ id: fs.id, isActive: !fs.isActive })}
                          className="p-1.5 rounded-lg hover:bg-gray-100 transition-colors"
                          title={fs.isActive ? "Tắt" : "Bật"}
                        >
                          {fs.isActive
                            ? <ToggleRight className="w-5 h-5 text-green-500" />
                            : <ToggleLeft className="w-5 h-5 text-gray-400" />}
                        </button>
                        <button onClick={() => openEditFS(fs)} className="p-1.5 rounded-lg hover:bg-blue-50 text-blue-500 transition-colors" title="Sửa">
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button onClick={() => handleDeleteFS(fs.id, fs.name)} className="p-1.5 rounded-lg hover:bg-red-50 text-red-500 transition-colors" title="Xóa">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ── Create Voucher Dialog ── */}
      <Dialog open={showCreateVoucher} onOpenChange={setShowCreateVoucher}>
        <DialogContent className="max-w-sm">
          <DialogHeader><DialogTitle>Tạo voucher mới</DialogTitle></DialogHeader>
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

      {/* ── Create / Edit Flash Sale Dialog ── */}
      <Dialog open={showFSDialog} onOpenChange={setShowFSDialog}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>{editingFS ? "Chỉnh sửa chương trình" : "Tạo chương trình khuyến mãi"}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleFSSubmit} className="space-y-3">
            <div>
              <label className="text-xs text-gray-500 mb-1 block">Tên chương trình *</label>
              <input className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-primary" value={fsForm.name} onChange={(e) => setFsForm({ ...fsForm, name: e.target.value })} placeholder="VD: Flash Sale Cuối Tuần" required />
            </div>
            <div>
              <label className="text-xs text-gray-500 mb-1 block">Loại</label>
              <select className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-primary" value={fsForm.type} onChange={(e) => setFsForm({ ...fsForm, type: e.target.value as FSType })}>
                <option value="flash_sale">⚡ Flash Sale</option>
                <option value="mega_sale">🔥 Mega Sale</option>
              </select>
            </div>
            <div>
              <label className="text-xs text-gray-500 mb-1 block">Giảm giá (%) *</label>
              <input className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-primary" type="number" min={1} max={99} value={fsForm.discountPercent} onChange={(e) => setFsForm({ ...fsForm, discountPercent: Number(e.target.value) })} required />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="text-xs text-gray-500 mb-1 block">Ngày bắt đầu *</label>
                <input className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-primary" type="datetime-local" value={fsForm.startDate} onChange={(e) => setFsForm({ ...fsForm, startDate: e.target.value })} required />
              </div>
              <div>
                <label className="text-xs text-gray-500 mb-1 block">Ngày kết thúc *</label>
                <input className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-primary" type="datetime-local" value={fsForm.endDate} onChange={(e) => setFsForm({ ...fsForm, endDate: e.target.value })} required />
              </div>
            </div>
            <div className="flex items-center gap-2">
              <input type="checkbox" id="fs-active" checked={fsForm.isActive} onChange={(e) => setFsForm({ ...fsForm, isActive: e.target.checked })} className="w-4 h-4 accent-primary" />
              <label htmlFor="fs-active" className="text-sm text-gray-700">Kích hoạt ngay</label>
            </div>
            <Button type="submit" className="w-full bg-primary text-white" disabled={createFS.isPending || updateFS.isPending}>
              {createFS.isPending || updateFS.isPending ? "Đang lưu..." : editingFS ? "Lưu thay đổi" : "Tạo chương trình"}
            </Button>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
