import { useEffect, useState } from "react";
import { useLocation } from "wouter";

export type CrmStaffSession = {
  id: number;
  name: string;
  phone: string | null;
  affiliateCode: string;
  avatarUrl?: string | null;
};

// Đọc thông tin nhân viên đã đăng nhập từ localStorage (giống StaffPortal) — dùng chung cho mọi màn CRM
export function useStaffSession() {
  const [, navigate] = useLocation();
  const [staff, setStaff] = useState<CrmStaffSession | null | undefined>(undefined);

  useEffect(() => {
    const stored = localStorage.getItem("bt_staff");
    if (!stored) { navigate("/nhan-vien/dang-nhap"); return; }
    try {
      setStaff(JSON.parse(stored));
    } catch {
      navigate("/nhan-vien/dang-nhap");
    }
  }, []);

  return staff;
}

export const CRM_STATUS_LABELS: Record<string, { label: string; badge: string }> = {
  moi: { label: "Mới", badge: "bg-amber-100 text-amber-700" },
  dang_cham: { label: "Đang chăm", badge: "bg-gray-200 text-gray-600" },
  da_bao_gia: { label: "Đã báo giá", badge: "bg-blue-100 text-blue-700" },
  chot: { label: "Đã chốt", badge: "bg-green-100 text-green-700" },
  khong_chot: { label: "Không chốt", badge: "bg-red-100 text-red-600" },
  dai_han: { label: "Dài hạn", badge: "bg-purple-100 text-purple-700" },
};

export const CRM_SOURCE_LABELS: Record<string, string> = {
  ads: "Ads",
  personal_channel: "Kênh cá nhân",
  returning_customer: "Khách cũ",
};

export const CRM_INTERACTION_TYPE_LABELS: Record<string, string> = {
  nhan_tin: "Nhắn tin",
  goi_dien: "Gọi điện",
  gap_truc_tiep: "Gặp trực tiếp",
};

export function formatCrmDate(value: string | Date | null | undefined): string {
  if (!value) return "";
  return new Date(value).toLocaleDateString("vi-VN", { day: "2-digit", month: "2-digit", year: "numeric" });
}

export function formatCrmDateTime(value: string | Date | null | undefined): string {
  if (!value) return "";
  return new Date(value).toLocaleString("vi-VN", { day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" });
}

export function isCrmManagerRole(role: string | null | undefined): boolean {
  return role === "quan_ly" || role === "ceo";
}
