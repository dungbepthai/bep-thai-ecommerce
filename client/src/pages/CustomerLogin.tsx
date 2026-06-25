import { useState } from "react";
import { Link, useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { Phone, User, ArrowLeft, Store, ShieldCheck } from "lucide-react";

export default function CustomerLogin() {
  const [, navigate] = useLocation();
  const [phone, setPhone] = useState("");
  const [name, setName] = useState("");
  const [step, setStep] = useState<"phone" | "name">("phone");
  const [isExisting, setIsExisting] = useState(false);

  const loginMutation = trpc.customerAuth.loginOrRegister.useMutation({
    onSuccess: (data) => {
      if (data.isNew) {
        toast.success(`Chào mừng ${data.customer?.name ?? "bạn"} đến với Bếp Thái! 🎉`);
      } else {
        toast.success(`Đăng nhập thành công! Chào ${data.customer?.name ?? "bạn"} 👋`);
      }
      // Lưu thông tin khách hàng vào localStorage để dùng ở frontend
      if (data.customer) {
        localStorage.setItem("bt_customer", JSON.stringify(data.customer));
      }
      // Redirect về trang trước hoặc trang chủ
      const returnTo = new URLSearchParams(window.location.search).get("returnTo") ?? "/";
      navigate(returnTo);
    },
    onError: (err) => {
      toast.error(err.message ?? "Có lỗi xảy ra, vui lòng thử lại");
    },
  });

  const handlePhoneSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = phone.replace(/\D/g, "");
    if (cleaned.length < 9) {
      toast.error("Số điện thoại không hợp lệ");
      return;
    }
    // Kiểm tra xem số điện thoại đã tồn tại chưa (giả định cần nhập tên nếu mới)
    // Thực tế sẽ check qua API, ở đây ta luôn cho nhập tên để đảm bảo
    setStep("name");
  };

  const handleFinalSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = phone.replace(/\D/g, "");
    loginMutation.mutate({ phone: cleaned, name: name.trim() || undefined });
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* Header */}
      <header className="bg-white border-b border-gray-100 px-4 py-3 flex items-center gap-3">
        <button onClick={() => step === "name" ? setStep("phone") : navigate("/")} className="text-gray-500 hover:text-gray-700 p-1">
          <ArrowLeft className="w-5 h-5" />
        </button>
        <Link href="/" className="flex items-center gap-1.5 font-bold text-primary text-lg">
          <Store className="w-5 h-5" />
          Bếp Thái
        </Link>
      </header>

      <div className="flex-1 flex items-center justify-center px-4 py-8">
        <div className="w-full max-w-sm">
          {/* Card */}
          <div className="bg-white rounded-2xl shadow-sm p-6">
            {/* Icon */}
            <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
              {step === "phone" ? (
                <Phone className="w-7 h-7 text-primary" />
              ) : (
                <User className="w-7 h-7 text-primary" />
              )}
            </div>

            {step === "phone" ? (
              <>
                <h1 className="text-xl font-bold text-gray-800 text-center mb-1">Đăng nhập / Đăng ký</h1>
                <p className="text-gray-500 text-sm text-center mb-6">
                  Nhập số điện thoại để tiếp tục mua sắm tại Bếp Thái
                </p>
                <form onSubmit={handlePhoneSubmit} className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">
                      Số điện thoại
                    </label>
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm font-medium">+84</span>
                      <input
                        type="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="0912 345 678"
                        className="w-full border border-gray-200 rounded-xl px-4 py-3 pl-12 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all"
                        required
                        autoFocus
                        inputMode="tel"
                      />
                    </div>
                  </div>
                  <Button type="submit" className="w-full bg-primary text-white rounded-xl py-3 font-semibold">
                    Tiếp tục
                  </Button>
                </form>
              </>
            ) : (
              <>
                <h1 className="text-xl font-bold text-gray-800 text-center mb-1">Xác nhận thông tin</h1>
                <p className="text-gray-500 text-sm text-center mb-6">
                  Số điện thoại: <span className="font-medium text-gray-700">{phone}</span>
                </p>
                <form onSubmit={handleFinalSubmit} className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">
                      Họ và tên <span className="text-gray-400 font-normal">(tùy chọn)</span>
                    </label>
                    <div className="relative">
                      <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                      <input
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Nguyễn Văn A"
                        className="w-full border border-gray-200 rounded-xl px-4 py-3 pl-10 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all"
                        autoFocus
                      />
                    </div>
                  </div>
                  <Button
                    type="submit"
                    className="w-full bg-primary text-white rounded-xl py-3 font-semibold"
                    disabled={loginMutation.isPending}
                  >
                    {loginMutation.isPending ? (
                      <span className="flex items-center gap-2 justify-center">
                        <div className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                        Đang xử lý...
                      </span>
                    ) : "Đăng nhập / Đăng ký"}
                  </Button>
                </form>
              </>
            )}

            {/* Bảo mật */}
            <div className="mt-4 flex items-center gap-2 text-xs text-gray-400 justify-center">
              <ShieldCheck className="w-3.5 h-3.5 text-green-500" />
              Thông tin của bạn được bảo mật an toàn
            </div>
          </div>

          {/* Ghi chú */}
          <p className="text-center text-xs text-gray-400 mt-4 px-4">
            Bằng cách tiếp tục, bạn đồng ý với{" "}
            <span className="text-primary cursor-pointer">Điều khoản sử dụng</span> và{" "}
            <span className="text-primary cursor-pointer">Chính sách bảo mật</span> của Bếp Thái.
          </p>
        </div>
      </div>
    </div>
  );
}
