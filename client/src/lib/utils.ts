import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatPrice(price: number | string): string {
  const num = typeof price === "string" ? parseFloat(price) : price;
  return new Intl.NumberFormat("vi-VN", { style: "currency", currency: "VND" }).format(num);
}

export function formatNumber(n: number | string): string {
  const num = typeof n === "string" ? parseFloat(n) : n;
  return new Intl.NumberFormat("vi-VN").format(num);
}

export function calcDiscount(original: number | string, current: number | string): number {
  const orig = typeof original === "string" ? parseFloat(original) : original;
  const curr = typeof current === "string" ? parseFloat(current) : current;
  if (!orig || orig <= curr) return 0;
  return Math.round(((orig - curr) / orig) * 100);
}

export function slugify(str: string): string {
  return str
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[đĐ]/g, "d")
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .trim();
}

export function getSessionId(): string {
  let id = localStorage.getItem("bt_session_id");
  if (!id) {
    id = `sess_${Date.now()}_${Math.random().toString(36).slice(2)}`;
    localStorage.setItem("bt_session_id", id);
  }
  return id;
}

export const ORDER_STATUS_LABELS: Record<string, { label: string; color: string }> = {
  pending: { label: "Chờ xác nhận", color: "bg-yellow-100 text-yellow-700" },
  confirmed: { label: "Đã xác nhận", color: "bg-blue-100 text-blue-700" },
  processing: { label: "Đang xử lý", color: "bg-indigo-100 text-indigo-700" },
  shipping: { label: "Đang giao", color: "bg-orange-100 text-orange-700" },
  delivered: { label: "Đã giao", color: "bg-green-100 text-green-700" },
  cancelled: { label: "Đã hủy", color: "bg-red-100 text-red-700" },
  returned: { label: "Hoàn trả", color: "bg-gray-100 text-gray-700" },
};

export const PAYMENT_STATUS_LABELS: Record<string, { label: string; color: string }> = {
  pending: { label: "Chưa thanh toán", color: "bg-yellow-100 text-yellow-700" },
  paid: { label: "Đã thanh toán", color: "bg-green-100 text-green-700" },
  failed: { label: "Thất bại", color: "bg-red-100 text-red-700" },
  refunded: { label: "Đã hoàn tiền", color: "bg-gray-100 text-gray-700" },
};

export const PAYMENT_METHOD_LABELS: Record<string, string> = {
  vnpay: "VNPay",
  momo: "MoMo",
  credit_card: "Thẻ tín dụng",
  installment: "Trả góp",
  cod: "Thanh toán khi nhận hàng",
  bank_transfer: "Chuyển khoản QR",
};
