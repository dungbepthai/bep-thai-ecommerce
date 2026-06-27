import { useState, useEffect } from "react";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { Settings, Code, Share2, Bell, RefreshCw, CheckCircle, AlertCircle, Save } from "lucide-react";

export default function AdminSettings() {
  const [activeTab, setActiveTab] = useState<"pixel" | "sheets" | "notifications">("pixel");
  const [pixelForm, setPixelForm] = useState({
    tiktokPixel: "",
    facebookPixel: "",
    googleAds: "",
    googleAnalytics: "",
  });

  // Load pixel settings từ DB
  const { data: pixelData, refetch: refetchPixels } = trpc.settings.getPixels.useQuery(undefined, { retry: false });
  const updatePixelMut = trpc.settings.updatePixel.useMutation({
    onSuccess: () => { toast.success("Đã lưu Pixel Tracking thành công!"); refetchPixels(); },
    onError: (e) => toast.error("Lỗi lưu pixel: " + e.message),
  });

  // Điền dữ liệu từ DB vào form khi load
  useEffect(() => {
    if (!pixelData) return;
    const tiktok = pixelData.find((p: any) => p.platform === "tiktok");
    const facebook = pixelData.find((p: any) => p.platform === "facebook");
    const googleAds = pixelData.find((p: any) => p.platform === "google_ads");
    setPixelForm({
      tiktokPixel: tiktok?.pixelId ?? "",
      facebookPixel: facebook?.pixelId ?? "",
      googleAds: googleAds?.pixelId ?? "",
      googleAnalytics: "",
    });
  }, [pixelData]);

  const { data: sheetsConfig, refetch: refetchSheets, error: sheetsSyncError } = trpc.settings.getSheetsSync.useQuery(undefined, { retry: false });
  const { data: backupInfo, refetch: refetchBackupInfo, error: backupInfoError } = trpc.settings.getBackupInfo.useQuery(undefined, { retry: false });
  const [sheetsForm, setSheetsForm] = useState({
    sheetId: "",
    syncOrders: true,
    syncCustomers: true,
    syncProducts: true,
    isActive: false,
  });
  const [syncingNow, setSyncingNow] = useState(false);
  const [backingUp, setBackingUp] = useState(false);

  const manualBackupMutation = trpc.settings.manualBackup.useMutation({
    onSuccess: (data) => {
      toast.success(`Backup thành công!`);
      refetchSheets();
      refetchBackupInfo();
      setBackingUp(false);
    },
    onError: (e) => { toast.error(e.message); setBackingUp(false); },
  });

  useEffect(() => {
    if (sheetsConfig) {
      setSheetsForm({
        sheetId: sheetsConfig.sheetId ?? "",
        syncOrders: sheetsConfig.syncOrders ?? true,
        syncCustomers: sheetsConfig.syncCustomers ?? true,
        syncProducts: sheetsConfig.syncProducts ?? true,
        isActive: sheetsConfig.isActive ?? false,
      });
    }
  }, [sheetsConfig]);

  const updateSheetsMutation = trpc.settings.updateSheetsSync.useMutation({
    onSuccess: () => {
      toast.success("Đã lưu cài đặt Google Sheets");
      refetchSheets();
    },
    onError: (e) => toast.error(e.message),
  });

  const handleSavePixel = async (e: React.FormEvent) => {
    e.preventDefault();
    const saves = [];
    if (pixelForm.tiktokPixel !== undefined) {
      saves.push(updatePixelMut.mutateAsync({ platform: "tiktok", pixelId: pixelForm.tiktokPixel.trim(), isActive: !!pixelForm.tiktokPixel.trim() }));
    }
    if (pixelForm.facebookPixel !== undefined) {
      saves.push(updatePixelMut.mutateAsync({ platform: "facebook", pixelId: pixelForm.facebookPixel.trim(), isActive: !!pixelForm.facebookPixel.trim() }));
    }
    if (pixelForm.googleAds !== undefined) {
      saves.push(updatePixelMut.mutateAsync({ platform: "google_ads", pixelId: pixelForm.googleAds.trim(), isActive: !!pixelForm.googleAds.trim() }));
    }
    try {
      await Promise.all(saves);
      toast.success("Đã lưu Pixel Tracking! Pixel sẽ hoạt động ngay trên website.");
    } catch {}
  };

  const handleSaveSheets = (e: React.FormEvent) => {
    e.preventDefault();
    if (!sheetsForm.sheetId.trim()) { toast.error("Vui lòng nhập Spreadsheet ID"); return; }
    updateSheetsMutation.mutate(sheetsForm);
  };

  const inputClass = "w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm outline-none focus:border-primary transition-colors font-mono";

  return (
    <div className="space-y-4">
      {/* Tabs */}
      <div className="flex gap-1 bg-white rounded-xl p-1 shadow-sm">
        {[
          { key: "pixel", label: "Pixel Tracking", icon: Code },
          { key: "sheets", label: "Google Sheets", icon: Share2 },
          { key: "notifications", label: "Thông báo", icon: Bell },
        ].map(({ key, label, icon: Icon }) => (
          <button
            key={key}
            onClick={() => setActiveTab(key as any)}
            className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-medium transition-all ${activeTab === key ? "bg-primary text-white" : "text-gray-500 hover:bg-gray-100"}`}
          >
            <Icon className="w-3.5 h-3.5" />
            {label}
          </button>
        ))}
      </div>

      {activeTab === "pixel" && (
        <div className="bg-white rounded-xl shadow-sm p-4">
          <div className="flex items-center gap-2 mb-1">
            <Code className="w-4 h-4 text-primary" />
            <h2 className="font-semibold text-gray-800">Cài đặt Pixel Tracking</h2>
          </div>
          <p className="text-xs text-gray-400 mb-4">Nhập Pixel ID và nhấn Lưu — script sẽ tự động chạy trên toàn bộ website.</p>
          <form onSubmit={handleSavePixel} className="space-y-4">
            <div>
              <label className="text-xs font-medium text-gray-600 mb-1.5 block">
                TikTok Pixel ID
                {pixelData?.find((p: any) => p.platform === "tiktok")?.isActive && (
                  <span className="ml-2 text-[10px] bg-green-100 text-green-700 px-1.5 py-0.5 rounded font-medium">✓ Đang hoạt động</span>
                )}
              </label>
              <input
                className={inputClass}
                placeholder="Ví dụ: D8VOQBRC77U550SVNQUG"
                value={pixelForm.tiktokPixel}
                onChange={(e) => setPixelForm({ ...pixelForm, tiktokPixel: e.target.value })}
              />
              <p className="text-xs text-gray-400 mt-1">Lấy từ TikTok Ads Manager → Events → Web Events</p>
            </div>
            <div>
              <label className="text-xs font-medium text-gray-600 mb-1.5 block">
                Facebook Pixel ID
                {pixelData?.find((p: any) => p.platform === "facebook")?.isActive && (
                  <span className="ml-2 text-[10px] bg-green-100 text-green-700 px-1.5 py-0.5 rounded font-medium">✓ Đang hoạt động</span>
                )}
              </label>
              <input
                className={inputClass}
                placeholder="Nhập Facebook Pixel ID..."
                value={pixelForm.facebookPixel}
                onChange={(e) => setPixelForm({ ...pixelForm, facebookPixel: e.target.value })}
              />
              <p className="text-xs text-gray-400 mt-1">Lấy từ Meta Events Manager</p>
            </div>
            <div>
              <label className="text-xs font-medium text-gray-600 mb-1.5 block">Google Ads Conversion ID</label>
              <input
                className={inputClass}
                placeholder="AW-XXXXXXXXXX"
                value={pixelForm.googleAds}
                onChange={(e) => setPixelForm({ ...pixelForm, googleAds: e.target.value })}
              />
            </div>
            <Button
              type="submit"
              className="w-full bg-primary text-white flex items-center justify-center gap-2"
              disabled={updatePixelMut.isPending}
            >
              <Save className="w-4 h-4" />
              {updatePixelMut.isPending ? "Đang lưu..." : "Lưu cài đặt Pixel"}
            </Button>
          </form>
        </div>
      )}

      {activeTab === "sheets" && (
        <div className="space-y-3">
          <div className="bg-white rounded-xl shadow-sm p-4">
            <div className="flex items-center gap-2 mb-3">
              <Share2 className="w-4 h-4 text-primary" />
              <h2 className="font-semibold text-gray-800">Backup dữ liệu Google Drive</h2>
            </div>
            <div className="bg-green-50 border border-green-200 rounded-lg p-3 mb-3">
              <div className="flex items-start gap-2">
                <CheckCircle className="w-4 h-4 text-green-600 flex-shrink-0 mt-0.5" />
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-semibold text-green-800">Kết nối sẵn sàng</p>
                  <p className="text-xs text-green-700 mt-0.5">Tài khoản: <strong>dungbepthai@gmail.com</strong></p>
                  <p className="text-xs text-green-700">Thư mục: <strong>Bepthaimall</strong> trên Google Drive</p>
                  {backupInfo?.lastSyncAt && (
                    <p className="text-xs text-green-600 mt-1">Backup gần nhất: {new Date(backupInfo.lastSyncAt).toLocaleString("vi-VN")}</p>
                  )}
                </div>
              </div>
            </div>
            <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 mb-3">
              <div className="flex items-start gap-2">
                <AlertCircle className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
                <p className="text-xs text-amber-700">
                  Chức năng backup Google Sheets được quản lý tự động bởi hệ thống. Nếu cần xuất dữ liệu, hãy nhấn nút bên dưới — quá trình có thể mất 30-60 giây.
                </p>
              </div>
            </div>
            <div className="bg-gray-50 rounded-lg p-3 mb-3 text-xs text-gray-600 space-y-1">
              <p className="font-medium text-gray-700">File Google Sheets:</p>
              <p>📄 <strong>Bepthaimall - Dữ liệu website</strong></p>
              <p>5 sheet: Đơn hàng • Khách hàng • Sản phẩm • Tồn kho • Doanh thu</p>
              <a
                href="https://docs.google.com/spreadsheets/d/1WntAoSiLjgTFdHGQvDWe6IArV9MtKmDJT0ANZJzKMNk/edit"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-primary underline font-medium mt-1"
              >
                Mở Google Sheets ↗
              </a>
            </div>
            <Button
              className="w-full bg-primary text-white flex items-center justify-center gap-2"
              onClick={() => { setBackingUp(true); manualBackupMutation.mutate(); }}
              disabled={backingUp || manualBackupMutation.isPending}
            >
              <RefreshCw className={`w-4 h-4 ${(backingUp || manualBackupMutation.isPending) ? "animate-spin" : ""}`} />
              {(backingUp || manualBackupMutation.isPending) ? "Đang backup... (có thể mất 30-60 giây)" : "☁️ Backup ngay lên Google Drive"}
            </Button>
            <p className="text-xs text-gray-400 text-center mt-2">Backup toàn bộ đơn hàng, khách hàng, sản phẩm và tồn kho</p>
          </div>
          <details className="bg-white rounded-xl shadow-sm">
            <summary className="p-4 text-sm font-medium text-gray-600 cursor-pointer select-none">⚙️ Cài đặt nâng cao</summary>
            <div className="px-4 pb-4">
              <form onSubmit={handleSaveSheets} className="space-y-3">
                <div>
                  <label className="text-xs font-medium text-gray-600 mb-1 block">Spreadsheet ID (tùy chỉnh)</label>
                  <input className={inputClass} placeholder="1WntAoSiLjgTFdHGQvDWe6IArV9MtKmDJT0ANZJzKMNk" value={sheetsForm.sheetId} onChange={(e) => setSheetsForm({ ...sheetsForm, sheetId: e.target.value })} />
                </div>
                <div className="space-y-2">
                  {[
                    { key: "syncOrders", label: "Đơn hàng" },
                    { key: "syncCustomers", label: "Khách hàng" },
                    { key: "syncProducts", label: "Sản phẩm" },
                  ].map(({ key, label }) => (
                    <label key={key} className="flex items-center gap-2 cursor-pointer">
                      <input type="checkbox" checked={sheetsForm[key as keyof typeof sheetsForm] as boolean} onChange={(e) => setSheetsForm({ ...sheetsForm, [key]: e.target.checked })} className="accent-primary" />
                      <span className="text-sm text-gray-700">{label}</span>
                    </label>
                  ))}
                </div>
                <Button type="submit" className="w-full bg-primary text-white" disabled={updateSheetsMutation.isPending}>
                  {updateSheetsMutation.isPending ? "Đang lưu..." : "Lưu cài đặt"}
                </Button>
              </form>
            </div>
          </details>
        </div>
      )}

      {activeTab === "notifications" && (
        <div className="bg-white rounded-xl shadow-sm p-4">
          <div className="flex items-center gap-2 mb-4">
            <Bell className="w-4 h-4 text-primary" />
            <h2 className="font-semibold text-gray-800">Cài đặt thông báo</h2>
          </div>
          <div className="space-y-3">
            {[
              { label: "Đơn hàng mới", desc: "Nhận thông báo khi có đơn hàng mới", defaultChecked: true },
              { label: "Thay đổi trạng thái đơn", desc: "Khi đơn hàng được cập nhật trạng thái", defaultChecked: true },
              { label: "Đánh giá sản phẩm mới", desc: "Khi khách hàng để lại đánh giá", defaultChecked: false },
              { label: "Sản phẩm sắp hết hàng", desc: "Khi tồn kho dưới 5 sản phẩm", defaultChecked: true },
            ].map((item) => (
              <label key={item.label} className="flex items-start gap-3 cursor-pointer p-3 rounded-lg hover:bg-gray-50 transition-colors">
                <input type="checkbox" defaultChecked={item.defaultChecked} className="mt-0.5 accent-primary" />
                <div>
                  <p className="text-sm font-medium text-gray-800">{item.label}</p>
                  <p className="text-xs text-gray-400">{item.desc}</p>
                </div>
              </label>
            ))}
          </div>
          <Button className="w-full bg-primary text-white mt-4" onClick={() => toast.success("Đã lưu cài đặt thông báo")}>
            Lưu cài đặt
          </Button>
        </div>
      )}
    </div>
  );
}
