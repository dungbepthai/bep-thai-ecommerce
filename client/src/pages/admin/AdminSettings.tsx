import { useState, useEffect } from "react";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { Settings, Code, Share2, Bell, RefreshCw, CheckCircle, AlertCircle } from "lucide-react";

export default function AdminSettings() {
  const [activeTab, setActiveTab] = useState<"pixel" | "sheets" | "notifications">("pixel");
  const [pixelForm, setPixelForm] = useState({
    tiktokPixel: "",
    facebookPixel: "",
    googleAds: "",
    googleAnalytics: "",
  });
  const { data: sheetsConfig, refetch: refetchSheets } = trpc.settings.getSheetsSync.useQuery();
  const [sheetsForm, setSheetsForm] = useState({
    sheetId: "",
    serviceAccountJson: "",
    syncOrders: true,
    syncCustomers: true,
    syncProducts: true,
    isActive: false,
  });
  const [syncingNow, setSyncingNow] = useState(false);

  useEffect(() => {
    if (sheetsConfig) {
      setSheetsForm({
        sheetId: sheetsConfig.sheetId ?? "",
        serviceAccountJson: sheetsConfig.serviceAccountJson ?? "",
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

  const handleSavePixel = (e: React.FormEvent) => {
    e.preventDefault();
    toast.success("Đã lưu cài đặt Pixel Tracking");
  };

  const handleSaveSheets = (e: React.FormEvent) => {
    e.preventDefault();
    if (!sheetsForm.sheetId.trim()) { toast.error("Vui lòng nhập Spreadsheet ID"); return; }
    if (!sheetsForm.serviceAccountJson.trim()) { toast.error("Vui lòng nhập Service Account JSON"); return; }
    updateSheetsMutation.mutate(sheetsForm);
  };

  const handleSyncNow = async () => {
    setSyncingNow(true);
    try {
      const res = await fetch("/api/scheduled/sheets-sync", { method: "POST" });
      const data = await res.json();
      if (data.ok) {
        toast.success(`Đồng bộ thành công: ${JSON.stringify(data.results ?? data.message ?? "OK")}`);
        refetchSheets();
      } else {
        toast.error(data.error ?? "Lỗi khi đồng bộ");
      }
    } catch (e: any) {
      toast.error(e.message ?? "Lỗi kết nối");
    } finally {
      setSyncingNow(false);
    }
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
          <div className="flex items-center gap-2 mb-4">
            <Code className="w-4 h-4 text-primary" />
            <h2 className="font-semibold text-gray-800">Cài đặt Pixel Tracking</h2>
          </div>
          <form onSubmit={handleSavePixel} className="space-y-4">
            <div>
              <label className="text-xs font-medium text-gray-600 mb-1.5 block">TikTok Pixel ID</label>
              <input className={inputClass} placeholder="Nhập TikTok Pixel ID..." value={pixelForm.tiktokPixel} onChange={(e) => setPixelForm({ ...pixelForm, tiktokPixel: e.target.value })} />
              <p className="text-xs text-gray-400 mt-1">Lấy từ TikTok Ads Manager → Events → Web Events</p>
            </div>
            <div>
              <label className="text-xs font-medium text-gray-600 mb-1.5 block">Facebook Pixel ID</label>
              <input className={inputClass} placeholder="Nhập Facebook Pixel ID..." value={pixelForm.facebookPixel} onChange={(e) => setPixelForm({ ...pixelForm, facebookPixel: e.target.value })} />
              <p className="text-xs text-gray-400 mt-1">Lấy từ Meta Events Manager</p>
            </div>
            <div>
              <label className="text-xs font-medium text-gray-600 mb-1.5 block">Google Ads Conversion ID</label>
              <input className={inputClass} placeholder="AW-XXXXXXXXXX" value={pixelForm.googleAds} onChange={(e) => setPixelForm({ ...pixelForm, googleAds: e.target.value })} />
            </div>
            <div>
              <label className="text-xs font-medium text-gray-600 mb-1.5 block">Google Analytics 4 Measurement ID</label>
              <input className={inputClass} placeholder="G-XXXXXXXXXX" value={pixelForm.googleAnalytics} onChange={(e) => setPixelForm({ ...pixelForm, googleAnalytics: e.target.value })} />
            </div>
            <Button type="submit" className="w-full bg-primary text-white">Lưu cài đặt Pixel</Button>
          </form>
        </div>
      )}

      {activeTab === "sheets" && (
        <div className="bg-white rounded-xl shadow-sm p-4">
          <div className="flex items-center gap-2 mb-4">
            <Share2 className="w-4 h-4 text-primary" />
            <h2 className="font-semibold text-gray-800">Đồng bộ Google Sheets</h2>
          </div>
          {/* Status */}
          {sheetsConfig?.isActive && sheetsConfig.sheetId && (
            <div className="flex items-center gap-2 bg-green-50 border border-green-200 rounded-lg p-3 mb-4 text-xs text-green-700">
              <CheckCircle className="w-4 h-4 flex-shrink-0" />
              <span>Kết nối đang hoạt động. Lần đồng bộ cuối: {sheetsConfig.lastSyncAt ? new Date(sheetsConfig.lastSyncAt).toLocaleString("vi-VN") : "Chưa có"}</span>
            </div>
          )}

          <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 mb-4 text-xs text-blue-700">
            <p className="font-medium mb-1">Hướng dẫn kết nối:</p>
            <ol className="list-decimal list-inside space-y-1">
              <li>Tạo Google Spreadsheet mới</li>
              <li>Vào Google Cloud Console → tạo Service Account → tải JSON key</li>
              <li>Chia sẻ Spreadsheet với email của Service Account (quyền Editor)</li>
              <li>Dán Spreadsheet ID và nội dung JSON key bên dưới</li>
            </ol>
          </div>

          <form onSubmit={handleSaveSheets} className="space-y-4">
            <div>
              <label className="text-xs font-medium text-gray-600 mb-1.5 block">Spreadsheet ID *</label>
              <input className={inputClass} placeholder="1BxiMVs0XRA5nFMdKvBdBZjgmUUqptlbs74OgVE2upms" value={sheetsForm.sheetId} onChange={(e) => setSheetsForm({ ...sheetsForm, sheetId: e.target.value })} />
              <p className="text-xs text-gray-400 mt-1">Lấy từ URL: docs.google.com/spreadsheets/d/<strong>[ID]</strong>/edit</p>
            </div>

            <div>
              <label className="text-xs font-medium text-gray-600 mb-1.5 block">Service Account JSON *</label>
              <textarea
                className={`${inputClass} h-32 resize-none text-xs`}
                placeholder='{"type": "service_account", "project_id": "...", "private_key": "...", ...}'
                value={sheetsForm.serviceAccountJson}
                onChange={(e) => setSheetsForm({ ...sheetsForm, serviceAccountJson: e.target.value })}
              />
              <p className="text-xs text-gray-400 mt-1">Dán toàn bộ nội dung file JSON tải từ Google Cloud Console</p>
            </div>

            <div className="space-y-2">
              <p className="text-xs font-medium text-gray-600">Dữ liệu đồng bộ:</p>
              {[
                { key: "syncOrders", label: "Đơn hàng" },
                { key: "syncCustomers", label: "Khách hàng" },
                { key: "syncProducts", label: "Sản phẩm" },
              ].map(({ key, label }) => (
                <label key={key} className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={sheetsForm[key as keyof typeof sheetsForm] as boolean}
                    onChange={(e) => setSheetsForm({ ...sheetsForm, [key]: e.target.checked })}
                    className="accent-primary"
                  />
                  <span className="text-sm text-gray-700">{label}</span>
                </label>
              ))}
            </div>

            <label className="flex items-center gap-2 cursor-pointer pt-1">
              <input
                type="checkbox"
                checked={sheetsForm.isActive}
                onChange={(e) => setSheetsForm({ ...sheetsForm, isActive: e.target.checked })}
                className="accent-primary"
              />
              <span className="text-sm font-medium text-gray-700">Bật đồng bộ tự động</span>
            </label>

            <div className="flex gap-2">
              <Button type="submit" className="flex-1 bg-primary text-white" disabled={updateSheetsMutation.isPending}>
                {updateSheetsMutation.isPending ? "Đang lưu..." : "Lưu cài đặt"}
              </Button>
              <Button
                type="button"
                variant="outline"
                className="flex items-center gap-1.5"
                onClick={handleSyncNow}
                disabled={syncingNow || !sheetsConfig?.isActive}
                title={!sheetsConfig?.isActive ? "Bật đồng bộ trước" : ""}
              >
                <RefreshCw className={`w-4 h-4 ${syncingNow ? "animate-spin" : ""}`} />
                {syncingNow ? "Đang sync..." : "Sync ngay"}
              </Button>
            </div>
          </form>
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
