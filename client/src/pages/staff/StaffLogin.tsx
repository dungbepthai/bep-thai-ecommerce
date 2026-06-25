import { useState } from "react";
import { Link, useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { Phone, KeyRound, ArrowLeft, Store, ShieldCheck, UserCheck, User, Lock } from "lucide-react";

type LoginTab = "phone" | "password";

export default function StaffLogin() {
  const [, navigate] = useLocation();
  const [tab, setTab] = useState<LoginTab>("password");

  // Tab: username/password
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");

  // Tab: phone/affiliate
  const [phone, setPhone] = useState("");
  const [code, setCode] = useState("");

  const loginWithPasswordMutation = trpc.staffAuth.loginWithPassword.useMutation({
    onSuccess: (data) => {
      localStorage.setItem("bt_staff", JSON.stringify(data.staff));
      toast.success(`Chào mừng ${data.staff.name}! 👋`);
      navigate("/nhan-vien/portal");
    },
    onError: (err) => {
      toast.error(err.message ?? "Tên đăng nhập hoặc mật khẩu không đúng");
    },
  });

  const loginMutation = trpc.staffAuth.login.useMutation({
    onSuccess: (data) => {
      localStorage.setItem("bt_staff", JSON.stringify(data.staff));
      toast.success(`Chào mừng ${data.staff.name}! 👋`);
      navigate("/nhan-vien/portal");
    },
    onError: (err) => {
      toast.error(err.message ?? "Thông tin đăng nhập không đúng");
    },
  });

  const handlePasswordSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim()) { toast.error("Vui lòng nhập tên đăng nhập"); return; }
    if (!password) { toast.error("Vui lòng nhập mật khẩu"); return; }
    loginWithPasswordMutation.mutate({ username: username.trim(), password });
  };

  const handlePhoneSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = phone.replace(/\D/g, "");
    if (cleaned.length < 9) { toast.error("Số điện thoại không hợp lệ"); return; }
    if (!code.trim()) { toast.error("Vui lòng nhập mã nhân viên"); return; }
    loginMutation.mutate({ phone: cleaned, affiliateCode: code.trim() });
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <header className="bg-white border-b border-gray-100 px-4 py-3 flex items-center gap-3">
        <button onClick={() => navigate("/")} className="text-gray-500 p-1">
          <ArrowLeft className="w-5 h-5" />
        </button>
        <Link href="/" className="flex items-center gap-1.5 font-bold text-primary text-lg">
          <Store className="w-5 h-5" />Bếp Thái
        </Link>
      </header>

      <div className="flex-1 flex items-center justify-center px-4 py-8">
        <div className="w-full max-w-sm">
          <div className="bg-white rounded-2xl shadow-sm p-6">
            <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
              <UserCheck className="w-7 h-7 text-primary" />
            </div>
            <h1 className="text-xl font-bold text-gray-800 text-center mb-1">Cổng nhân viên</h1>
            <p className="text-gray-500 text-sm text-center mb-5">
              Đăng nhập để xem đơn hàng và hoa hồng của bạn
            </p>

            {/* Tab switcher */}
            <div className="flex rounded-xl bg-gray-100 p-1 mb-5">
              <button
                type="button"
                onClick={() => setTab("password")}
                className={`flex-1 py-2 text-sm font-medium rounded-lg transition-all ${
                  tab === "password"
                    ? "bg-white text-primary shadow-sm"
                    : "text-gray-500 hover:text-gray-700"
                }`}
              >
                Tài khoản & Mật khẩu
              </button>
              <button
                type="button"
                onClick={() => setTab("phone")}
                className={`flex-1 py-2 text-sm font-medium rounded-lg transition-all ${
                  tab === "phone"
                    ? "bg-white text-primary shadow-sm"
                    : "text-gray-500 hover:text-gray-700"
                }`}
              >
                SĐT & Mã NV
              </button>
            </div>

            {/* Form: username/password */}
            {tab === "password" && (
              <form onSubmit={handlePasswordSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Tên đăng nhập</label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input
                      type="text"
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      placeholder="Nhập tên đăng nhập"
                      className="w-full border border-gray-200 rounded-xl px-4 py-3 pl-10 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all"
                      autoComplete="username"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Mật khẩu</label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input
                      type="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Nhập mật khẩu"
                      className="w-full border border-gray-200 rounded-xl px-4 py-3 pl-10 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all"
                      autoComplete="current-password"
                      required
                    />
                  </div>
                </div>

                <Button
                  type="submit"
                  className="w-full bg-primary text-white rounded-xl py-3 font-semibold"
                  disabled={loginWithPasswordMutation.isPending}
                >
                  {loginWithPasswordMutation.isPending ? (
                    <span className="flex items-center gap-2 justify-center">
                      <div className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                      Đang xác thực...
                    </span>
                  ) : "Đăng nhập"}
                </Button>
              </form>
            )}

            {/* Form: phone/affiliate */}
            {tab === "phone" && (
              <form onSubmit={handlePhoneSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Số điện thoại</label>
                  <div className="relative">
                    <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="0912 345 678"
                      className="w-full border border-gray-200 rounded-xl px-4 py-3 pl-10 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all"
                      required
                      inputMode="tel"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Mã nhân viên</label>
                  <div className="relative">
                    <KeyRound className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input
                      type="text"
                      value={code}
                      onChange={(e) => setCode(e.target.value.toUpperCase())}
                      placeholder="VD: DUNG-BT"
                      className="w-full border border-gray-200 rounded-xl px-4 py-3 pl-10 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all font-mono tracking-wider"
                      required
                    />
                  </div>
                  <p className="text-xs text-gray-400 mt-1">Mã nhân viên do quản lý cung cấp khi onboarding</p>
                </div>

                <Button
                  type="submit"
                  className="w-full bg-primary text-white rounded-xl py-3 font-semibold"
                  disabled={loginMutation.isPending}
                >
                  {loginMutation.isPending ? (
                    <span className="flex items-center gap-2 justify-center">
                      <div className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                      Đang xác thực...
                    </span>
                  ) : "Đăng nhập"}
                </Button>
              </form>
            )}

            <div className="mt-4 flex items-center gap-2 text-xs text-gray-400 justify-center">
              <ShieldCheck className="w-3.5 h-3.5 text-green-500" />
              Dữ liệu được bảo mật và mã hóa
            </div>
          </div>

          <p className="text-center text-xs text-gray-400 mt-4">
            Quên mật khẩu? Liên hệ quản lý shop để được hỗ trợ.
          </p>
        </div>
      </div>
    </div>
  );
}
