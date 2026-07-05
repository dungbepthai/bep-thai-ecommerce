import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { formatPrice, formatNumber } from "@/lib/utils";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import {
  UserCheck, Award, Plus, Pencil, Trash2, X, Eye, EyeOff, KeyRound, User, Phone, Mail, Percent, Camera, ShieldCheck,
} from "lucide-react";

type StaffRow = {
  id: number;
  name: string;
  phone: string | null;
  email: string | null;
  username: string | null;
  affiliateCode: string;
  avatarUrl?: string | null;
  commission: string | null;
  totalOrders: number;
  totalRevenue: string | null;
  isActive: boolean;
  crmRole?: "sale" | "quan_ly" | "ceo";
  crmMinThreshold?: string | null;
  crmTargetThreshold?: string | null;
};

type FormData = {
  name: string;
  phone: string;
  email: string;
  username: string;
  password: string;
  affiliateCode: string;
  commission: number;
  crmRole: "sale" | "quan_ly" | "ceo";
  crmMinThreshold: string;
  crmTargetThreshold: string;
};

const CRM_ROLE_LABELS: Record<string, string> = { sale: "Sale", quan_ly: "Quản lý", ceo: "CEO" };

const emptyForm: FormData = {
  name: "", phone: "", email: "", username: "", password: "",
  affiliateCode: "", commission: 5, crmRole: "sale", crmMinThreshold: "", crmTargetThreshold: "",
};

export default function AdminStaff() {
  const utils = trpc.useUtils();
  const { data: staffList, isLoading } = trpc.staff.list.useQuery();

  const [showModal, setShowModal] = useState(false);
  const [editTarget, setEditTarget] = useState<StaffRow | null>(null);
  const [form, setForm] = useState<FormData>(emptyForm);
  const [showPassword, setShowPassword] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState<number | null>(null);
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  const [avatarBase64, setAvatarBase64] = useState<string | null>(null);
  const [avatarMime, setAvatarMime] = useState<string>("image/jpeg");
  const [avatarFilename, setAvatarFilename] = useState<string>("avatar.jpg");

  const uploadAvatarMut = trpc.staff.uploadAvatar.useMutation({
    onSuccess: (data) => {
      setAvatarPreview(data.url);
      toast.success("Đã tải ảnh đại diện lên!");
      utils.staff.list.invalidate();
    },
    onError: (e) => toast.error(e.message),
  });

  function handleAvatarFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const dataUrl = ev.target?.result as string;
      const base64 = dataUrl.split(",")[1];
      setAvatarPreview(dataUrl);
      setAvatarBase64(base64);
      setAvatarMime(file.type);
      setAvatarFilename(file.name);
    };
    reader.readAsDataURL(file);
  }

  const createMutation = trpc.staff.create.useMutation({
    onSuccess: () => {
      toast.success("Đã thêm nhân viên mới");
      utils.staff.list.invalidate();
      closeModal();
    },
    onError: (e) => toast.error(e.message),
  });

  const updateMutation = trpc.staff.update.useMutation({
    onSuccess: () => {
      toast.success("Đã cập nhật thông tin nhân viên");
      utils.staff.list.invalidate();
      closeModal();
    },
    onError: (e) => toast.error(e.message),
  });

  const deleteMutation = trpc.staff.delete.useMutation({
    onSuccess: () => {
      toast.success("Đã xóa nhân viên");
      utils.staff.list.invalidate();
      setDeleteConfirm(null);
    },
    onError: (e) => toast.error(e.message),
  });

  function openCreate() {
    setEditTarget(null);
    setForm(emptyForm);
    setShowPassword(false);
    setShowModal(true);
  }

  function openEdit(s: StaffRow) {
    setEditTarget(s);
    setForm({
      name: s.name,
      phone: s.phone ?? "",
      email: s.email ?? "",
      username: s.username ?? "",
      password: "",
      affiliateCode: s.affiliateCode,
      commission: Number(s.commission ?? 5),
      crmRole: s.crmRole ?? "sale",
      crmMinThreshold: s.crmMinThreshold ?? "",
      crmTargetThreshold: s.crmTargetThreshold ?? "",
    });
    setAvatarPreview(s.avatarUrl ?? null);
    setAvatarBase64(null);
    setShowPassword(false);
    setShowModal(true);
  }

  function closeModal() {
    setShowModal(false);
    setEditTarget(null);
    setForm(emptyForm);
    setAvatarPreview(null);
    setAvatarBase64(null);
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.name.trim()) { toast.error("Vui lòng nhập tên nhân viên"); return; }
    if (!form.affiliateCode.trim()) { toast.error("Vui lòng nhập mã affiliate"); return; }

    if (editTarget) {
      const payload: any = {
        id: editTarget.id,
        name: form.name,
        phone: form.phone || undefined,
        email: form.email || undefined,
        username: form.username || undefined,
        commission: form.commission,
        crmRole: form.crmRole,
        crmMinThreshold: form.crmMinThreshold ? Number(form.crmMinThreshold) : undefined,
        crmTargetThreshold: form.crmTargetThreshold ? Number(form.crmTargetThreshold) : undefined,
      };
      if (form.password) payload.password = form.password;
      // Upload avatar nếu có file mới
      if (avatarBase64 && editTarget) {
        uploadAvatarMut.mutate({
          staffId: editTarget.id,
          base64: avatarBase64,
          mimeType: avatarMime,
          filename: avatarFilename,
        });
      }
      updateMutation.mutate(payload);
    } else {
      if (!form.password) { toast.error("Vui lòng đặt mật khẩu cho tài khoản mới"); return; }
      createMutation.mutate({
        name: form.name,
        phone: form.phone || undefined,
        email: form.email || undefined,
        username: form.username || undefined,
        password: form.password,
        affiliateCode: form.affiliateCode,
        commission: form.commission,
        crmRole: form.crmRole,
        crmMinThreshold: form.crmMinThreshold ? Number(form.crmMinThreshold) : undefined,
        crmTargetThreshold: form.crmTargetThreshold ? Number(form.crmTargetThreshold) : undefined,
      });
    }
  }

  const isPending = createMutation.isPending || updateMutation.isPending;

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold text-gray-800">Quản lý nhân viên</h2>
        <Button onClick={openCreate} size="sm" className="gap-1.5">
          <Plus className="w-4 h-4" /> Thêm nhân viên
        </Button>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl shadow-sm overflow-hidden">
        <div className="px-4 py-3 border-b border-gray-100 flex items-center gap-2">
          <UserCheck className="w-4 h-4 text-primary" />
          <span className="font-semibold text-gray-800">Danh sách nhân viên / Affiliate</span>
          <span className="ml-auto text-xs text-gray-400">{staffList?.length ?? 0} nhân viên</span>
        </div>
        {isLoading ? (
          <div className="p-4 space-y-3">{[1,2,3].map(i => <Skeleton key={i} className="h-16 w-full" />)}</div>
        ) : (staffList ?? []).length === 0 ? (
          <div className="text-center py-10 text-gray-400 text-sm">
            Chưa có nhân viên nào.{" "}
            <button onClick={openCreate} className="text-primary underline">Thêm ngay</button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b border-gray-100">
                <tr>
                  <th className="text-left px-4 py-3 text-xs font-medium text-gray-500">Nhân viên</th>
                  <th className="text-left px-4 py-3 text-xs font-medium text-gray-500">Tài khoản</th>
                  <th className="text-left px-4 py-3 text-xs font-medium text-gray-500">Mã Affiliate</th>
                  <th className="text-left px-4 py-3 text-xs font-medium text-gray-500">Đơn / Doanh thu</th>
                  <th className="text-left px-4 py-3 text-xs font-medium text-gray-500">Hoa hồng</th>
                  <th className="text-left px-4 py-3 text-xs font-medium text-gray-500">Vai trò CRM</th>
                  <th className="text-left px-4 py-3 text-xs font-medium text-gray-500">Trạng thái</th>
                  <th className="px-4 py-3"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {(staffList ?? []).map((s, i) => (
                  <tr key={s.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-full overflow-hidden flex-shrink-0 border border-gray-100">
                          {(s as any).avatarUrl ? (
                            <img src={(s as any).avatarUrl} alt={s.name} className="w-full h-full object-cover" />
                          ) : (
                            <div className={`w-full h-full flex items-center justify-center text-white font-bold text-sm ${i === 0 ? "bg-yellow-400" : i === 1 ? "bg-gray-400" : "bg-primary/60"}`}>
                              {i < 3 ? <Award className="w-4 h-4" /> : s.name.charAt(0)}
                            </div>
                          )}
                        </div>
                        <div>
                          <p className="font-medium text-gray-800">{s.name}</p>
                          <p className="text-xs text-gray-400">{s.phone ?? s.email ?? ""}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      {s.username ? (
                        <span className="text-xs bg-blue-50 text-blue-600 px-2 py-0.5 rounded font-mono">{s.username}</span>
                      ) : (
                        <span className="text-xs text-gray-300">—</span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <span className="font-mono text-xs bg-primary/10 text-primary px-2 py-0.5 rounded">{s.affiliateCode}</span>
                    </td>
                    <td className="px-4 py-3">
                      <p className="text-gray-800 font-medium">{formatNumber(s.totalOrders)} đơn</p>
                      <p className="text-xs text-gray-400">{formatPrice(Number(s.totalRevenue))}</p>
                    </td>
                    <td className="px-4 py-3 text-green-600 font-medium">{s.commission ?? 0}%</td>
                    <td className="px-4 py-3">
                      <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                        (s as StaffRow).crmRole === "ceo" ? "bg-purple-100 text-purple-600" :
                        (s as StaffRow).crmRole === "quan_ly" ? "bg-blue-100 text-blue-600" : "bg-gray-100 text-gray-500"
                      }`}>
                        {CRM_ROLE_LABELS[(s as StaffRow).crmRole ?? "sale"]}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`text-xs px-2 py-0.5 rounded-full ${s.isActive ? "bg-green-100 text-green-600" : "bg-gray-100 text-gray-500"}`}>
                        {s.isActive ? "Hoạt động" : "Ngừng"}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => openEdit(s as StaffRow)}
                          className="p-1.5 text-gray-400 hover:text-primary hover:bg-primary/10 rounded-lg transition-colors"
                          title="Chỉnh sửa"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => setDeleteConfirm(s.id)}
                          className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                          title="Xóa"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Create/Edit Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
              <h3 className="font-semibold text-gray-800">
                {editTarget ? "Chỉnh sửa nhân viên" : "Thêm nhân viên mới"}
              </h3>
              <button onClick={closeModal} className="p-1 text-gray-400 hover:text-gray-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-5 space-y-4">
              {/* Avatar upload */}
              <div className="flex flex-col items-center gap-2">
                <div className="relative w-20 h-20">
                  {avatarPreview ? (
                    <img src={avatarPreview} alt="Avatar" className="w-20 h-20 rounded-full object-cover border-2 border-primary/30" />
                  ) : (
                    <div className="w-20 h-20 rounded-full bg-gray-100 flex items-center justify-center border-2 border-dashed border-gray-300">
                      <User className="w-8 h-8 text-gray-400" />
                    </div>
                  )}
                  <label className="absolute bottom-0 right-0 bg-primary text-white rounded-full w-7 h-7 flex items-center justify-center cursor-pointer shadow-md hover:bg-primary/90 transition-colors">
                    <Camera className="w-3.5 h-3.5" />
                    <input type="file" accept="image/*" className="hidden" onChange={handleAvatarFile} />
                  </label>
                </div>
                <p className="text-xs text-gray-400">Ảnh đại diện hiển thị trên nút chat Zalo</p>
              </div>

              {/* Name */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Họ và tên *</label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input
                    type="text"
                    value={form.name}
                    onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                    placeholder="Nguyễn Văn A"
                    className="w-full border border-gray-200 rounded-xl px-4 py-2.5 pl-10 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary"
                    required
                  />
                </div>
              </div>

              {/* Phone */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Số điện thoại</label>
                <div className="relative">
                  <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input
                    type="tel"
                    value={form.phone}
                    onChange={e => setForm(f => ({ ...f, phone: e.target.value }))}
                    placeholder="0912 345 678"
                    className="w-full border border-gray-200 rounded-xl px-4 py-2.5 pl-10 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary"
                  />
                </div>
              </div>

              {/* Email */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input
                    type="email"
                    value={form.email}
                    onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
                    placeholder="nhanvien@bepthai.com"
                    className="w-full border border-gray-200 rounded-xl px-4 py-2.5 pl-10 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary"
                  />
                </div>
              </div>

              <div className="border-t border-gray-100 pt-4">
                <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-3">Thông tin đăng nhập</p>

                {/* Username */}
                <div className="mb-3">
                  <label className="block text-sm font-medium text-gray-700 mb-1">Tên đăng nhập</label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input
                      type="text"
                      value={form.username}
                      onChange={e => setForm(f => ({ ...f, username: e.target.value }))}
                      placeholder="nhanvien_a"
                      className="w-full border border-gray-200 rounded-xl px-4 py-2.5 pl-10 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary"
                    />
                  </div>
                </div>

                {/* Password */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Mật khẩu {editTarget ? "(để trống nếu không đổi)" : "*"}
                  </label>
                  <div className="relative">
                    <KeyRound className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input
                      type={showPassword ? "text" : "password"}
                      value={form.password}
                      onChange={e => setForm(f => ({ ...f, password: e.target.value }))}
                      placeholder={editTarget ? "Nhập mật khẩu mới để thay đổi" : "Tối thiểu 6 ký tự"}
                      className="w-full border border-gray-200 rounded-xl px-4 py-2.5 pl-10 pr-10 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary"
                      minLength={editTarget ? 0 : 6}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(v => !v)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>
              </div>

              <div className="border-t border-gray-100 pt-4">
                <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-3">Affiliate & Hoa hồng</p>

                {/* Affiliate code */}
                <div className="mb-3">
                  <label className="block text-sm font-medium text-gray-700 mb-1">Mã Affiliate *</label>
                  <div className="relative">
                    <KeyRound className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input
                      type="text"
                      value={form.affiliateCode}
                      onChange={e => setForm(f => ({ ...f, affiliateCode: e.target.value.toUpperCase() }))}
                      placeholder="DUNG-BT"
                      className="w-full border border-gray-200 rounded-xl px-4 py-2.5 pl-10 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary font-mono tracking-wider"
                      disabled={!!editTarget}
                      required
                    />
                  </div>
                  {editTarget && <p className="text-xs text-gray-400 mt-1">Mã affiliate không thể thay đổi sau khi tạo</p>}
                </div>

                {/* Commission */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Tỷ lệ hoa hồng (%)</label>
                  <div className="relative">
                    <Percent className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input
                      type="number"
                      value={form.commission}
                      onChange={e => setForm(f => ({ ...f, commission: Number(e.target.value) }))}
                      min={0}
                      max={100}
                      step={0.5}
                      className="w-full border border-gray-200 rounded-xl px-4 py-2.5 pl-10 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary"
                    />
                  </div>
                </div>
              </div>

              <div className="border-t border-gray-100 pt-4">
                <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-3">Vai trò CRM (chăm sóc khách hàng)</p>
                <div className="mb-3">
                  <label className="block text-sm font-medium text-gray-700 mb-1">Vai trò</label>
                  <div className="relative">
                    <ShieldCheck className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <select
                      value={form.crmRole}
                      onChange={e => setForm(f => ({ ...f, crmRole: e.target.value as FormData["crmRole"] }))}
                      className="w-full border border-gray-200 rounded-xl px-4 py-2.5 pl-10 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary appearance-none bg-white"
                    >
                      <option value="sale">Sale — chăm khách của mình</option>
                      <option value="quan_ly">Quản lý — xem toàn đội, chuyển khách</option>
                      <option value="ceo">CEO — dashboard tổng quan</option>
                    </select>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Doanh số tối thiểu/tháng</label>
                    <input
                      type="number"
                      value={form.crmMinThreshold}
                      onChange={e => setForm(f => ({ ...f, crmMinThreshold: e.target.value }))}
                      placeholder="VD: 50000000"
                      className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Doanh số mục tiêu/tháng</label>
                    <input
                      type="number"
                      value={form.crmTargetThreshold}
                      onChange={e => setForm(f => ({ ...f, crmTargetThreshold: e.target.value }))}
                      placeholder="VD: 100000000"
                      className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary"
                    />
                  </div>
                </div>
                <p className="text-xs text-gray-400 mt-2">Dùng để so sánh hiệu suất trong Dashboard CEO — áp dụng cho nhân viên sale</p>
              </div>

              {/* Active toggle (edit only) */}
              {editTarget && (
                <div className="flex items-center justify-between pt-2">
                  <span className="text-sm font-medium text-gray-700">Kích hoạt tài khoản</span>
                  <button
                    type="button"
                    onClick={() => updateMutation.mutate({ id: editTarget.id, isActive: !editTarget.isActive })}
                    className={`relative w-11 h-6 rounded-full transition-colors ${editTarget.isActive ? "bg-green-500" : "bg-gray-300"}`}
                  >
                    <span className={`absolute top-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform ${editTarget.isActive ? "translate-x-5" : "translate-x-0.5"}`} />
                  </button>
                </div>
              )}

              <div className="flex gap-3 pt-2">
                <Button type="button" variant="outline" className="flex-1" onClick={closeModal}>
                  Hủy
                </Button>
                <Button type="submit" className="flex-1" disabled={isPending}>
                  {isPending ? "Đang lưu..." : editTarget ? "Lưu thay đổi" : "Thêm nhân viên"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete confirm */}
      {deleteConfirm !== null && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-sm p-6">
            <h3 className="font-semibold text-gray-800 mb-2">Xác nhận xóa</h3>
            <p className="text-sm text-gray-500 mb-5">
              Bạn có chắc muốn xóa nhân viên này? Hành động này không thể hoàn tác.
            </p>
            <div className="flex gap-3">
              <Button variant="outline" className="flex-1" onClick={() => setDeleteConfirm(null)}>Hủy</Button>
              <Button
                variant="destructive"
                className="flex-1"
                disabled={deleteMutation.isPending}
                onClick={() => deleteMutation.mutate({ id: deleteConfirm })}
              >
                {deleteMutation.isPending ? "Đang xóa..." : "Xóa"}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
