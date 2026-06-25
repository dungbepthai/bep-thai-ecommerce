import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
import { Phone, Lock, Eye, EyeOff, ArrowLeft, ShieldCheck, Users, User } from "lucide-react";

export default function UnifiedLoginPage() {
  const [, navigate] = useLocation();
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  // Nếu đã đăng nhập rồi thì redirect
  useEffect(() => {
    const adminCookie = (() => {
      try {
        const c = document.cookie.split('; ').find(r => r.startsWith('bt_admin='));
        return c ? JSON.parse(decodeURIComponent(c.split('=')[1])) : null;
      } catch { return null; }
    })();
    if (adminCookie?.role === 'admin') { navigate('/admin'); return; }

    const staffCookie = (() => {
      try {
        const c = document.cookie.split('; ').find(r => r.startsWith('bt_staff='));
        return c ? JSON.parse(decodeURIComponent(c.split('=')[1])) : null;
      } catch { return null; }
    })();
    if (staffCookie?.id) { navigate('/nhan-vien/portal'); return; }

    const customerStored = localStorage.getItem('bt_customer');
    if (customerStored) { navigate('/'); return; }
  }, [navigate]);

  const loginMutation = trpc.unifiedAuth.login.useMutation({
    onSuccess: (data) => {
      setIsLoading(false);
      toast.success(`Chào mừng ${data.name}! 👋`);
      if (data.role === 'customer') {
        // Lưu vào localStorage cho khách hàng
        const customerCookie = (() => {
          try {
            const c = document.cookie.split('; ').find(r => r.startsWith('bt_customer='));
            return c ? JSON.parse(decodeURIComponent(c.split('=')[1])) : null;
          } catch { return null; }
        })();
        if (customerCookie) {
          localStorage.setItem('bt_customer', JSON.stringify(customerCookie));
        }
      } else if (data.role === 'staff') {
        // Lưu vào localStorage cho nhân viên
        const staffCookie = (() => {
          try {
            const c = document.cookie.split('; ').find(r => r.startsWith('bt_staff='));
            return c ? JSON.parse(decodeURIComponent(c.split('=')[1])) : null;
          } catch { return null; }
        })();
        if (staffCookie) {
          localStorage.setItem('bt_staff', JSON.stringify(staffCookie));
        }
      }
      setTimeout(() => navigate(data.redirectTo), 100);
    },
    onError: (err) => {
      setIsLoading(false);
      toast.error(err.message ?? "Số điện thoại hoặc mật khẩu không đúng");
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!phone.trim()) { toast.error("Vui lòng nhập số điện thoại hoặc tên đăng nhập"); return; }
    if (!password) { toast.error("Vui lòng nhập mật khẩu"); return; }
    setIsLoading(true);
    loginMutation.mutate({ phone: phone.trim(), password });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-white to-red-50 flex flex-col">
      {/* Header */}
      <div className="flex items-center gap-3 px-4 py-3 bg-white border-b border-gray-100">
        <button
          onClick={() => navigate("/")}
          className="p-1.5 rounded-full hover:bg-gray-100 transition-colors text-gray-500"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <span className="font-semibold text-gray-800">Đăng nhập</span>
      </div>

      <div className="flex-1 flex flex-col items-center justify-center px-5 py-8">
        {/* Logo & Title */}
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-gradient-to-br from-orange-400 to-red-500 rounded-2xl flex items-center justify-center mx-auto mb-3 shadow-lg shadow-orange-200">
            <span className="text-3xl">🍳</span>
          </div>
          <h1 className="text-2xl font-bold text-gray-900">Bếp Thái</h1>
          <p className="text-sm text-gray-500 mt-1">Đăng nhập để tiếp tục</p>
        </div>

        {/* Form */}
        <div className="w-full max-w-sm">
          <form onSubmit={handleSubmit} className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 space-y-4">
            {/* Phone / Username */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                Số điện thoại / Tên đăng nhập
              </label>
              <div className="relative">
                <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type="text"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="0966388746 hoặc admin"
                  className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-orange-300 focus:border-orange-400 transition-all"
                  autoComplete="username"
                  inputMode="tel"
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                Mật khẩu
              </label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Nhập mật khẩu"
                  className="w-full pl-10 pr-10 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-orange-300 focus:border-orange-400 transition-all"
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-3 bg-gradient-to-r from-orange-500 to-red-500 text-white font-semibold rounded-xl hover:from-orange-600 hover:to-red-600 active:scale-[0.98] transition-all duration-150 disabled:opacity-60 disabled:cursor-not-allowed shadow-md shadow-orange-200"
            >
              {isLoading ? (
                <span className="flex items-center justify-center gap-2">
                  <span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                  Đang đăng nhập...
                </span>
              ) : "Đăng nhập"}
            </button>
          </form>

          {/* Roles info */}
          <div className="mt-5 space-y-2">
            <p className="text-xs text-center text-gray-400 mb-3">Hệ thống tự nhận diện vai trò của bạn</p>
            <div className="grid grid-cols-3 gap-2">
              <div className="bg-white rounded-xl border border-gray-100 p-3 text-center">
                <ShieldCheck className="w-5 h-5 text-red-500 mx-auto mb-1" />
                <p className="text-xs font-medium text-gray-700">Admin</p>
                <p className="text-[10px] text-gray-400">Trang quản trị</p>
              </div>
              <div className="bg-white rounded-xl border border-gray-100 p-3 text-center">
                <Users className="w-5 h-5 text-blue-500 mx-auto mb-1" />
                <p className="text-xs font-medium text-gray-700">Nhân viên</p>
                <p className="text-[10px] text-gray-400">Portal NV</p>
              </div>
              <div className="bg-white rounded-xl border border-gray-100 p-3 text-center">
                <User className="w-5 h-5 text-green-500 mx-auto mb-1" />
                <p className="text-xs font-medium text-gray-700">Khách hàng</p>
                <p className="text-[10px] text-gray-400">Cửa hàng</p>
              </div>
            </div>
          </div>

          {/* Register hint for customers */}
          <p className="text-center text-sm text-gray-500 mt-5">
            Khách hàng chưa có tài khoản?{" "}
            <button
              onClick={() => {
                toast.info("Tính năng đăng ký sẽ sớm ra mắt!");
              }}
              className="text-orange-500 font-medium hover:underline"
            >
              Đăng ký ngay
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}
