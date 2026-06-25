import { useState, useMemo } from "react";
import { trpc } from "@/lib/trpc";
import { formatPrice } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "sonner";
import { Tag, Zap, Plus, Pencil, Trash2, ToggleLeft, ToggleRight, Search, Package, X, CheckSquare, Square } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";

type FSType = "flash_sale" | "mega_sale";

const EMPTY_FS = {
  name: "", type: "flash_sale" as FSType, discountPercent: 20,
  startDate: "", endDate: "", isActive: true, productIds: [] as number[],
};

// ── Product Picker Component ─────────────────────────────────────────────────
function ProductPicker({
  selectedIds,
  onChange,
}: {
  selectedIds: number[];
  onChange: (ids: number[]) => void;
}) {
  const [search, setSearch] = useState("");
  const { data: productsData } = trpc.products.list.useQuery({ limit: 100, offset: 0 });
  const products = productsData?.items ?? [];

  const filtered = useMemo(() => {
    if (!search.trim()) return products;
    const q = search.toLowerCase();
    return products.filter((p) => p.name.toLowerCase().includes(q) || p.sku?.toLowerCase().includes(q));
  }, [products, search]);

  const toggle = (id: number) => {
    if (selectedIds.includes(id)) {
      onChange(selectedIds.filter((x) => x !== id));
    } else {
      onChange([...selectedIds, id]);
    }
  };

  const selectAll = () => onChange(filtered.map((p) => p.id));
  const clearAll = () => onChange([]);

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <label className="text-xs text-gray-500 font-medium">Sản phẩm tham gia</label>
        <div className="flex gap-2 text-xs">
          <button type="button" onClick={selectAll} className="text-primary hover:underline">Chọn tất cả</button>
          <span className="text-gray-300">|</span>
          <button type="button" onClick={clearAll} className="text-gray-400 hover:underline">Bỏ chọn</button>
        </div>
      </div>

      {/* Selected badges */}
      {selectedIds.length > 0 && (
        <div className="flex flex-wrap gap-1 p-2 bg-primary/5 rounded-lg border border-primary/20">
          {selectedIds.length <= 5 ? (
            selectedIds.map((id) => {
              const p = products.find((x) => x.id === id);
              return p ? (
                <span key={id} className="flex items-center gap-1 bg-primary/10 text-primary text-xs px-2 py-0.5 rounded-full">
                  {p.name.length > 20 ? p.name.slice(0, 20) + "…" : p.name}
                  <button type="button" onClick={() => toggle(id)}><X className="w-3 h-3" /></button>
                </span>
              ) : null;
            })
          ) : (
            <span className="text-xs text-primary font-medium">Đã chọn {selectedIds.length} sản phẩm</span>
          )}
        </div>
      )}

      {selectedIds.length === 0 && (
        <div className="text-xs text-amber-600 bg-amber-50 px-3 py-2 rounded-lg border border-amber-200">
          ⚠️ Chưa chọn sản phẩm — chương trình sẽ không áp dụng cho sản phẩm nào
        </div>
      )}

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400" />
        <input
          className="w-full border border-gray-200 rounded-lg pl-8 pr-3 py-1.5 text-xs outline-none focus:border-primary"
          placeholder="Tìm sản phẩm..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {/* Product list */}
      <div className="max-h-48 overflow-y-auto border border-gray-100 rounded-lg divide-y divide-gray-50">
        {filtered.length === 0 ? (
          <div className="text-center py-4 text-xs text-gray-400">Không tìm thấy sản phẩm</div>
        ) : (
          filtered.map((p) => {
            const selected = selectedIds.includes(p.id);
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => toggle(p.id)}
                className={`w-full flex items-center gap-2 px-3 py-2 text-left hover:bg-gray-50 transition-colors ${selected ? "bg-primary/5" : ""}`}
              >
                {selected
                  ? <CheckSquare className="w-4 h-4 text-primary flex-shrink-0" />
                  : <Square className="w-4 h-4 text-gray-300 flex-shrink-0" />}
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-medium text-gray-800 truncate">{p.name}</p>
                  {p.sku && <p className="text-xs text-gray-400">{p.sku}</p>}
                </div>
                <span className="text-xs text-gray-500 flex-shrink-0">{formatPrice(Number(p.price))}</span>
              </button>
            );
          })
        )}
      </div>
    </div>
  );
}

// ── Main Component ────────────────────────────────────────────────────────────
export default function AdminPromotions() {
  const [activeTab, setActiveTab] = useState<"vouchers" | "flash">("vouchers");
  const [showVoucherDialog, setShowVoucherDialog] = useState(false);
  const [editingVoucher, setEditingVoucher] = useState<any>(null);
  const [showFSDialog, setShowFSDialog] = useState(false);
  const [editingFS, setEditingFS] = useState<null | { id: number } & typeof EMPTY_FS>(null);
  const [fsForm, setFsForm] = useState<typeof EMPTY_FS>(EMPTY_FS);
  const utils = trpc.useUtils();

  const { data: vouchers, isLoading: vLoading } = trpc.vouchers.adminList.useQuery();
  const { data: flashSales, isLoading: fLoading } = trpc.flashSales.adminList.useQuery();

  // ── Voucher state ──
  const EMPTY_V = { code: "", type: "discount_percent" as const, value: "", minOrderAmount: "", description: "", productIds: [] as number[] };
  const [vForm, setVForm] = useState(EMPTY_V);

  const createVoucher = trpc.vouchers.create.useMutation({
    onSuccess: () => { toast.success("Tạo voucher thành công"); utils.vouchers.adminList.invalidate(); setShowVoucherDialog(false); setVForm(EMPTY_V); },
    onError: (e) => toast.error(e.message),
  });
  const updateVoucher = trpc.vouchers.update.useMutation({
    onSuccess: () => { toast.success("Đã cập nhật voucher"); utils.vouchers.adminList.invalidate(); setShowVoucherDialog(false); },
    onError: (e) => toast.error(e.message),
  });
  const deleteVoucher = trpc.vouchers.delete.useMutation({
    onSuccess: () => { toast.success("Đã xóa voucher"); utils.vouchers.adminList.invalidate(); },
    onError: (e) => toast.error(e.message),
  });
  const toggleVoucher = trpc.vouchers.toggleActive.useMutation({
    onSuccess: () => utils.vouchers.adminList.invalidate(),
    onError: (e) => toast.error(e.message),
  });

  const openCreateVoucher = () => { setEditingVoucher(null); setVForm(EMPTY_V); setShowVoucherDialog(true); };
  const openEditVoucher = (v: any) => {
    setEditingVoucher(v);
    setVForm({ code: v.code, type: v.type, value: String(v.value), minOrderAmount: v.minOrderAmount ? String(v.minOrderAmount) : "", description: v.description ?? "", productIds: v.productIds ?? [] });
    setShowVoucherDialog(true);
  };
  const handleVoucherSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const payload = { ...vForm, value: Number(vForm.value), minOrderAmount: vForm.minOrderAmount ? Number(vForm.minOrderAmount) : undefined };
    if (editingVoucher) {
      updateVoucher.mutate({ id: editingVoucher.id, ...payload });
    } else {
      createVoucher.mutate(payload);
    }
  };

  // ── Flash Sale CRUD ──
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
    onSuccess: () => utils.flashSales.adminList.invalidate(),
    onError: (e) => toast.error(e.message),
  });

  const openCreateFS = () => { setEditingFS(null); setFsForm(EMPTY_FS); setShowFSDialog(true); };
  const openEditFS = (fs: any) => {
    setEditingFS({ id: fs.id, ...fs });
    setFsForm({ name: fs.name, type: fs.type, discountPercent: fs.discountPercent, startDate: new Date(fs.startDate).toISOString().slice(0, 16), endDate: new Date(fs.endDate).toISOString().slice(0, 16), isActive: fs.isActive, productIds: fs.productIds ?? [] });
    setShowFSDialog(true);
  };
  const handleFSSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingFS) { updateFS.mutate({ id: editingFS.id, ...fsForm }); }
    else { createFS.mutate(fsForm); }
  };

  const fsLabel = (type: FSType) => type === "mega_sale" ? "Mega Sale" : "Flash Sale";
  const fsColor = (type: FSType) => type === "mega_sale"
    ? { bg: "bg-purple-100", text: "text-purple-600", icon: "text-purple-500" }
    : { bg: "bg-orange-100", text: "text-orange-600", icon: "text-orange-500" };

  return (
    <div className="space-y-4">
      {/* Tabs */}
      <div className="flex gap-2 bg-white rounded-xl p-1 shadow-sm">
        <button onClick={() => setActiveTab("vouchers")} className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg text-sm font-medium transition-all ${activeTab === "vouchers" ? "bg-primary text-white" : "text-gray-500 hover:bg-gray-100"}`}>
          <Tag className="w-4 h-4" /> Voucher
        </button>
        <button onClick={() => setActiveTab("flash")} className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg text-sm font-medium transition-all ${activeTab === "flash" ? "bg-primary text-white" : "text-gray-500 hover:bg-gray-100"}`}>
          <Zap className="w-4 h-4" /> Flash / Mega Sale
        </button>
      </div>

      {/* ── Voucher Tab ── */}
      {activeTab === "vouchers" && (
        <div className="space-y-3">
          <div className="flex justify-end">
            <Button className="bg-primary text-white gap-1.5" size="sm" onClick={openCreateVoucher}>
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
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-mono font-bold text-primary text-sm">{v.code}</span>
                        <span className={`text-xs px-1.5 py-0.5 rounded ${v.isActive ? "bg-green-100 text-green-600" : "bg-gray-100 text-gray-500"}`}>
                          {v.isActive ? "Hoạt động" : "Hết hạn"}
                        </span>
                        {(v as any).productIds?.length > 0 && (
                          <span className="text-xs px-1.5 py-0.5 rounded bg-blue-50 text-blue-500 flex items-center gap-1">
                            <Package className="w-3 h-3" />{(v as any).productIds.length} SP
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-gray-500 mt-0.5">
                        {v.type === "discount_percent" ? `Giảm ${v.value}%` : v.type === "discount_amount" ? `Giảm ${formatPrice(Number(v.value))}` : "Freeship"}
                        {v.minOrderAmount ? ` • Đơn từ ${formatPrice(Number(v.minOrderAmount))}` : ""}
                      </p>
                      {v.description && <p className="text-xs text-gray-400">{v.description}</p>}
                    </div>
                    <div className="flex flex-col items-end gap-1">
                      <div className="text-right text-xs text-gray-400">
                        <div>Đã dùng: {v.usedCount}</div>
                        {v.usageLimit && <div>Giới hạn: {v.usageLimit}</div>}
                      </div>
                      <div className="flex items-center gap-1">
                        <button onClick={() => toggleVoucher.mutate({ id: v.id, isActive: !v.isActive })} className="p-1 rounded hover:bg-gray-100" title={v.isActive ? "Tắt" : "Bật"}>
                          {v.isActive ? <ToggleRight className="w-4 h-4 text-green-500" /> : <ToggleLeft className="w-4 h-4 text-gray-400" />}
                        </button>
                        <button onClick={() => openEditVoucher(v)} className="p-1 rounded hover:bg-blue-50 text-blue-500" title="Sửa">
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        <button onClick={() => { if (confirm(`Xóa voucher "${v.code}"?`)) deleteVoucher.mutate({ id: v.id }); }} className="p-1 rounded hover:bg-red-50 text-red-500" title="Xóa">
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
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
                  const pCount = (fs as any).productIds?.length ?? 0;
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
                        {pCount > 0 ? (
                          <p className="text-xs text-blue-500 flex items-center gap-1 mt-0.5"><Package className="w-3 h-3" />{pCount} sản phẩm tham gia</p>
                        ) : (
                          <p className="text-xs text-amber-500 mt-0.5">⚠️ Chưa có sản phẩm</p>
                        )}
                      </div>
                      <div className="flex items-center gap-1 flex-shrink-0">
                        <button onClick={() => toggleFS.mutate({ id: fs.id, isActive: !fs.isActive })} className="p-1.5 rounded-lg hover:bg-gray-100 transition-colors" title={fs.isActive ? "Tắt" : "Bật"}>
                          {fs.isActive ? <ToggleRight className="w-5 h-5 text-green-500" /> : <ToggleLeft className="w-5 h-5 text-gray-400" />}
                        </button>
                        <button onClick={() => openEditFS(fs)} className="p-1.5 rounded-lg hover:bg-blue-50 text-blue-500 transition-colors" title="Sửa">
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button onClick={() => { if (confirm(`Xóa "${fs.name}"?`)) deleteFS.mutate({ id: fs.id }); }} className="p-1.5 rounded-lg hover:bg-red-50 text-red-500 transition-colors" title="Xóa">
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

      {/* ── Voucher Dialog ── */}
      <Dialog open={showVoucherDialog} onOpenChange={setShowVoucherDialog}>
        <DialogContent className="max-w-sm max-h-[90vh] overflow-y-auto">
          <DialogHeader><DialogTitle>{editingVoucher ? "Chỉnh sửa voucher" : "Tạo voucher mới"}</DialogTitle></DialogHeader>
          <form onSubmit={handleVoucherSubmit} className="space-y-3">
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
            {/* Product picker */}
            <ProductPicker selectedIds={vForm.productIds} onChange={(ids) => setVForm({ ...vForm, productIds: ids })} />
            <Button type="submit" className="w-full bg-primary text-white" disabled={createVoucher.isPending || updateVoucher.isPending}>
              {createVoucher.isPending || updateVoucher.isPending ? "Đang lưu..." : editingVoucher ? "Lưu thay đổi" : "Tạo voucher"}
            </Button>
          </form>
        </DialogContent>
      </Dialog>

      {/* ── Flash Sale Dialog ── */}
      <Dialog open={showFSDialog} onOpenChange={setShowFSDialog}>
        <DialogContent className="max-w-sm max-h-[90vh] overflow-y-auto">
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
            {/* Product picker */}
            <ProductPicker selectedIds={fsForm.productIds} onChange={(ids) => setFsForm({ ...fsForm, productIds: ids })} />
            <Button type="submit" className="w-full bg-primary text-white" disabled={createFS.isPending || updateFS.isPending}>
              {createFS.isPending || updateFS.isPending ? "Đang lưu..." : editingFS ? "Lưu thay đổi" : "Tạo chương trình"}
            </Button>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
