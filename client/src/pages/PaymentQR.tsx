import { useEffect, useState } from "react";
import { useParams, useLocation, Link } from "wouter";
import { trpc } from "@/lib/trpc";
import { CheckCircle, Copy, Phone, MessageCircle, Clock, ChevronLeft, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

const COD_DEPOSIT_UNDER_10M = 500_000;
const COD_DEPOSIT_OVER_10M = 1_000_000;
const THRESHOLD_10M = 10_000_000;

function formatVND(n: number) {
  return n.toLocaleString("vi-VN") + "đ";
}

function buildVietQRUrl(bankBin: string, accountNumber: string, accountName: string, amount: number, description: string) {
  const encodedDesc = encodeURIComponent(description);
  const encodedName = encodeURIComponent(accountName);
  return `https://img.vietqr.io/image/${bankBin}-${accountNumber}-compact2.png?amount=${amount}&addInfo=${encodedDesc}&accountName=${encodedName}`;
}

export default function PaymentQR() {
  const { orderId } = useParams<{ orderId: string }>();
  const [, navigate] = useLocation();
  const [copied, setCopied] = useState(false);
  const [confirmed, setConfirmed] = useState(false);

  const { data: orderData, isLoading: orderLoading } = trpc.orders.getById.useQuery(
    { id: Number(orderId) },
    { enabled: !!orderId && !isNaN(Number(orderId)) }
  );
  const { data: bankInfo, isLoading: bankLoading } = trpc.settings.getBankInfo.useQuery();

  const order = orderData?.order;
  const paymentMethod = order?.paymentMethod ?? "bank_transfer";
  const totalAmount = order ? Number(order.total) : 0;

  // Tính số tiền cần QR
  const isCOD = paymentMethod === "cod";
  const depositAmount = isCOD
    ? totalAmount >= THRESHOLD_10M ? COD_DEPOSIT_OVER_10M : COD_DEPOSIT_UNDER_10M
    : totalAmount;

  const description = isCOD
    ? `DAT COC DH${orderId}`
    : `THANH TOAN DH${orderId}`;

  const qrUrl = bankInfo
    ? buildVietQRUrl(bankInfo.bankBin, bankInfo.accountNumber, bankInfo.accountName, depositAmount, description)
    : null;

  const copyText = (text: string, label: string) => {
    navigator.clipboard.writeText(text).then(() => {
      setCopied(true);
      toast.success(`Đã sao chép ${label}`);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  if (orderLoading || bankLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-10 h-10 border-4 border-red-500 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
          <p className="text-gray-500 text-sm">Đang tải thông tin...</p>
        </div>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
        <div className="text-center">
          <AlertCircle className="w-12 h-12 text-red-400 mx-auto mb-3" />
          <p className="text-gray-600 mb-4">Không tìm thấy đơn hàng</p>
          <Button onClick={() => navigate("/")} variant="outline">Về trang chủ</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b sticky top-0 z-10">
        <div className="max-w-lg mx-auto px-4 py-3 flex items-center gap-3">
          <Link href="/">
            <button className="p-1 -ml-1 text-gray-500 hover:text-gray-800">
              <ChevronLeft className="w-5 h-5" />
            </button>
          </Link>
          <h1 className="font-semibold text-gray-900 text-base">
            {isCOD ? "Đặt cọc xác nhận đơn" : "Thanh toán chuyển khoản"}
          </h1>
        </div>
      </div>

      <div className="max-w-lg mx-auto px-4 py-4 space-y-4">

        {/* Thông tin đơn hàng */}
        <div className="bg-white rounded-xl p-4 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <span className="text-sm text-gray-500">Mã đơn hàng</span>
            <span className="font-semibold text-gray-900">#{orderId}</span>
          </div>
          <div className="flex items-center justify-between mb-3">
            <span className="text-sm text-gray-500">Tổng đơn hàng</span>
            <span className="font-semibold text-gray-900">{formatVND(totalAmount)}</span>
          </div>
          {isCOD && (
            <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 mt-2">
              <div className="flex items-start gap-2">
                <AlertCircle className="w-4 h-4 text-amber-600 mt-0.5 shrink-0" />
                <div className="text-xs text-amber-800">
                  <p className="font-semibold mb-1">Thanh toán khi nhận hàng — Cần đặt cọc trước</p>
                  <p>
                    Đơn hàng {totalAmount >= THRESHOLD_10M ? "trên 10 triệu" : "dưới 10 triệu"} cần đặt cọc{" "}
                    <strong>{formatVND(depositAmount)}</strong> để xác nhận đơn. Số tiền còn lại thanh toán khi nhận hàng.
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* QR Code */}
        <div className="bg-white rounded-xl p-5 shadow-sm text-center">
          <div className="mb-3">
            <span className="inline-flex items-center gap-1.5 bg-red-50 text-red-700 text-xs font-semibold px-3 py-1 rounded-full">
              <Clock className="w-3.5 h-3.5" />
              Quét QR để {isCOD ? "đặt cọc" : "thanh toán"}
            </span>
          </div>

          {qrUrl ? (
            <div className="flex justify-center mb-4">
              <div className="p-2 border-2 border-gray-200 rounded-xl inline-block">
                <img
                  src={qrUrl}
                  alt="QR thanh toán"
                  className="w-52 h-52 object-contain"
                  onError={(e) => {
                    (e.target as HTMLImageElement).style.display = "none";
                  }}
                />
              </div>
            </div>
          ) : (
            <div className="w-52 h-52 bg-gray-100 rounded-xl mx-auto mb-4 flex items-center justify-center">
              <p className="text-gray-400 text-sm">Đang tải QR...</p>
            </div>
          )}

          {/* Số tiền nổi bật */}
          <div className="text-3xl font-bold text-red-600 mb-1">
            {formatVND(depositAmount)}
          </div>
          <p className="text-xs text-gray-500 mb-4">
            {isCOD ? "Số tiền đặt cọc" : "Số tiền thanh toán"}
          </p>

          {/* Thông tin tài khoản */}
          {bankInfo && (
            <div className="bg-gray-50 rounded-xl p-4 text-left space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-gray-500">Ngân hàng</p>
                  <p className="font-semibold text-gray-900 text-sm">MB Bank (Quân đội)</p>
                </div>
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-gray-500">Số tài khoản</p>
                  <p className="font-semibold text-gray-900 text-base tracking-wider">{bankInfo.accountNumber}</p>
                </div>
                <button
                  onClick={() => copyText(bankInfo.accountNumber, "số tài khoản")}
                  className="flex items-center gap-1 text-xs text-red-600 font-medium bg-red-50 px-2.5 py-1.5 rounded-lg hover:bg-red-100 transition-colors"
                >
                  <Copy className="w-3.5 h-3.5" />
                  {copied ? "Đã sao chép" : "Sao chép"}
                </button>
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-gray-500">Chủ tài khoản</p>
                  <p className="font-semibold text-gray-900 text-sm">{bankInfo.accountName}</p>
                </div>
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-gray-500">Nội dung chuyển khoản</p>
                  <p className="font-semibold text-red-700 text-sm">{description}</p>
                </div>
                <button
                  onClick={() => copyText(description, "nội dung")}
                  className="flex items-center gap-1 text-xs text-red-600 font-medium bg-red-50 px-2.5 py-1.5 rounded-lg hover:bg-red-100 transition-colors"
                >
                  <Copy className="w-3.5 h-3.5" />
                  Sao chép
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Hướng dẫn */}
        <div className="bg-white rounded-xl p-4 shadow-sm">
          <h3 className="font-semibold text-gray-900 text-sm mb-3">Hướng dẫn thanh toán</h3>
          <ol className="space-y-2 text-sm text-gray-600">
            <li className="flex gap-2">
              <span className="w-5 h-5 bg-red-100 text-red-700 rounded-full flex items-center justify-center text-xs font-bold shrink-0 mt-0.5">1</span>
              <span>Mở ứng dụng ngân hàng hoặc ví điện tử, chọn <strong>Quét QR</strong></span>
            </li>
            <li className="flex gap-2">
              <span className="w-5 h-5 bg-red-100 text-red-700 rounded-full flex items-center justify-center text-xs font-bold shrink-0 mt-0.5">2</span>
              <span>Quét mã QR hoặc nhập số tài khoản thủ công</span>
            </li>
            <li className="flex gap-2">
              <span className="w-5 h-5 bg-red-100 text-red-700 rounded-full flex items-center justify-center text-xs font-bold shrink-0 mt-0.5">3</span>
              <span>
                Nhập đúng số tiền <strong className="text-red-600">{formatVND(depositAmount)}</strong> và nội dung <strong className="text-red-600">{description}</strong>
              </span>
            </li>
            <li className="flex gap-2">
              <span className="w-5 h-5 bg-red-100 text-red-700 rounded-full flex items-center justify-center text-xs font-bold shrink-0 mt-0.5">4</span>
              <span>Xác nhận chuyển khoản và chờ shop xác nhận đơn hàng</span>
            </li>
          </ol>
        </div>

        {/* Xác nhận đã chuyển */}
        {!confirmed ? (
          <Button
            onClick={() => setConfirmed(true)}
            className="w-full bg-red-600 hover:bg-red-700 text-white h-12 text-base font-semibold rounded-xl"
          >
            <CheckCircle className="w-5 h-5 mr-2" />
            Tôi đã chuyển khoản xong
          </Button>
        ) : (
          <div className="bg-green-50 border border-green-200 rounded-xl p-4 text-center">
            <CheckCircle className="w-8 h-8 text-green-600 mx-auto mb-2" />
            <p className="font-semibold text-green-800 mb-1">Cảm ơn bạn!</p>
            <p className="text-sm text-green-700">
              Shop sẽ xác nhận đơn hàng trong vòng <strong>15-30 phút</strong> sau khi nhận được thanh toán.
            </p>
          </div>
        )}

        {/* Liên hệ hỗ trợ */}
        <div className="bg-white rounded-xl p-4 shadow-sm">
          <p className="text-sm text-gray-600 text-center mb-3">Cần hỗ trợ? Liên hệ ngay</p>
          <div className="flex gap-3">
            <a
              href="tel:0396874765"
              className="flex-1 flex items-center justify-center gap-2 bg-red-50 text-red-700 font-semibold text-sm py-3 rounded-xl hover:bg-red-100 transition-colors"
            >
              <Phone className="w-4 h-4" />
              Gọi điện
            </a>
            <a
              href="https://zalo.me/0396874765"
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 flex items-center justify-center gap-2 bg-blue-50 text-blue-700 font-semibold text-sm py-3 rounded-xl hover:bg-blue-100 transition-colors"
            >
              <MessageCircle className="w-4 h-4" />
              Zalo
            </a>
          </div>
        </div>

        <div className="h-6" />
      </div>
    </div>
  );
}
