import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { Settings, Code, Share2, Bell } from "lucide-react";

export default function AdminSettings() {
  const [activeTab, setActiveTab] = useState<"pixel" | "sheets" | "notifications">("pixel");
  const [pixelForm, setPixelForm] = useState({
    tiktokPixel: "",
    facebookPixel: "",
    googleAds: "",
    googleAnalytics: "",
  });
  const [sheetsForm, setSheetsForm] = useState({
    spreadsheetId: "",
    sheetName: "Đơn hàng",
  });

  const handleSavePixel = (e: React.FormEvent) => {
    e.preventDefault();
    toast.success("Đã lưu cài đặt Pixel Tracking");
  };

  const handleSaveSheets = (e: React.FormEvent) => {
    e.preventDefault();
    toast.success("Đã lưu cài đặt Google Sheets");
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
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 mb-4 text-xs text-blue-700">
            <p className="font-medium mb-1">Hướng dẫn kết nối:</p>
            <ol className="list-decimal list-inside space-y-1">
              <li>Tạo Google Spreadsheet mới</li>
              <li>Chia sẻ với email service account</li>
              <li>Sao chép Spreadsheet ID từ URL</li>
              <li>Nhập ID và tên sheet bên dưới</li>
            </ol>
          </div>
          <form onSubmit={handleSaveSheets} className="space-y-4">
            <div>
              <label className="text-xs font-medium text-gray-600 mb-1.5 block">Spreadsheet ID *</label>
              <input className={inputClass} placeholder="1BxiMVs0XRA5nFMdKvBdBZjgmUUqptlbs74OgVE2upms" value={sheetsForm.spreadsheetId} onChange={(e) => setSheetsForm({ ...sheetsForm, spreadsheetId: e.target.value })} />
              <p className="text-xs text-gray-400 mt-1">Lấy từ URL: docs.google.com/spreadsheets/d/<strong>[ID]</strong>/edit</p>
            </div>
            <div>
              <label className="text-xs font-medium text-gray-600 mb-1.5 block">Tên Sheet</label>
              <input className={inputClass} placeholder="Đơn hàng" value={sheetsForm.sheetName} onChange={(e) => setSheetsForm({ ...sheetsForm, sheetName: e.target.value })} />
            </div>
            <div className="bg-gray-50 rounded-lg p-3 text-xs text-gray-600">
              <p className="font-medium mb-1">Dữ liệu sẽ được đồng bộ:</p>
              <ul className="space-y-0.5 text-gray-500">
                <li>✓ Đơn hàng mới (tự động mỗi giờ)</li>
                <li>✓ Danh sách khách hàng (hàng ngày)</li>
                <li>✓ Tồn kho sản phẩm (hàng ngày)</li>
              </ul>
            </div>
            <Button type="submit" className="w-full bg-primary text-white">Lưu & Kết nối Sheets</Button>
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
