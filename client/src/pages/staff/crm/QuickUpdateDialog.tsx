import { useEffect, useState } from "react";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter,
} from "@/components/ui/dialog";
import { MessageSquare, Phone, Users } from "lucide-react";
import { CRM_STATUS_LABELS } from "./crmShared";

const TYPE_OPTIONS = [
  { value: "nhan_tin", label: "Nhắn tin", icon: MessageSquare },
  { value: "goi_dien", label: "Gọi điện", icon: Phone },
  { value: "gap_truc_tiep", label: "Gặp trực tiếp", icon: Users },
] as const;

const STATUS_OPTIONS = ["moi", "dang_cham", "da_bao_gia", "chot", "khong_chot", "dai_han"] as const;

export function QuickUpdateDialog({
  open, onOpenChange, leadId, staffId, currentStatus, leadName, onSuccess,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  leadId: number;
  staffId: number;
  currentStatus: string;
  leadName: string;
  onSuccess: () => void;
}) {
  const [type, setType] = useState<(typeof TYPE_OPTIONS)[number]["value"]>("nhan_tin");
  const [content, setContent] = useState("");
  const [newStatus, setNewStatus] = useState<string>(currentStatus);
  const [nextFollowUpAt, setNextFollowUpAt] = useState("");
  const [orderValue, setOrderValue] = useState("");

  const { data: quickReplies } = trpc.crm.quickReplies.useQuery();

  useEffect(() => {
    if (open) {
      setType("nhan_tin");
      setContent("");
      setNewStatus(currentStatus);
      setNextFollowUpAt("");
      setOrderValue("");
    }
  }, [open, currentStatus]);

  const utils = trpc.useUtils();
  const logMutation = trpc.crm.logInteraction.useMutation({
    onSuccess: () => {
      toast.success("Đã cập nhật!");
      utils.crm.myToday.invalidate();
      utils.crm.detail.invalidate({ id: leadId });
      utils.crm.managerList.invalidate();
      utils.crm.stuckLeads.invalidate();
      onOpenChange(false);
      onSuccess();
    },
    onError: (e) => toast.error(e.message),
  });

  function handleSubmit() {
    if (newStatus === "chot" && !orderValue) {
      toast.error("Vui lòng nhập giá trị đơn khi chốt đơn");
      return;
    }
    logMutation.mutate({
      leadId,
      staffId,
      type,
      content: content.trim() || undefined,
      newStatus: newStatus as any,
      nextFollowUpAt: nextFollowUpAt ? new Date(nextFollowUpAt).toISOString() : undefined,
      orderValue: newStatus === "chot" && orderValue ? Number(orderValue) : undefined,
    });
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-sm rounded-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-base">Cập nhật nhanh — {leadName}</DialogTitle>
        </DialogHeader>

        <div className="space-y-4 py-1">
          {/* Loại tương tác */}
          <div>
            <p className="text-xs font-medium text-gray-500 mb-1.5">Loại tương tác</p>
            <div className="grid grid-cols-3 gap-2">
              {TYPE_OPTIONS.map((opt) => {
                const Icon = opt.icon;
                const active = type === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setType(opt.value)}
                    className={`flex flex-col items-center gap-1 py-2.5 rounded-xl border text-xs font-medium transition-colors ${
                      active ? "border-primary bg-primary/10 text-primary" : "border-gray-200 text-gray-500"
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Câu mẫu nhanh */}
          {quickReplies && quickReplies.length > 0 && (
            <div>
              <p className="text-xs font-medium text-gray-500 mb-1.5">Câu mẫu nhanh</p>
              <div className="flex flex-wrap gap-1.5">
                {quickReplies.map((q) => (
                  <button
                    key={q.id}
                    type="button"
                    onClick={() => setContent(q.content)}
                    className={`text-xs px-2.5 py-1.5 rounded-full border transition-colors ${
                      content === q.content ? "border-primary bg-primary/10 text-primary" : "border-gray-200 text-gray-600"
                    }`}
                  >
                    {q.content}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Ghi chú */}
          <div>
            <p className="text-xs font-medium text-gray-500 mb-1.5">Ghi chú</p>
            <textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="VD: Đã gọi, khách hẹn cuối tuần quyết định"
              rows={2}
              className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary resize-none"
            />
          </div>

          {/* Trạng thái mới */}
          <div>
            <p className="text-xs font-medium text-gray-500 mb-1.5">Trạng thái mới</p>
            <div className="flex flex-wrap gap-1.5">
              {STATUS_OPTIONS.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setNewStatus(s)}
                  className={`text-xs px-2.5 py-1.5 rounded-full font-medium transition-colors ${
                    newStatus === s ? CRM_STATUS_LABELS[s].badge + " ring-2 ring-offset-1 ring-primary/40" : "bg-gray-100 text-gray-500"
                  }`}
                >
                  {CRM_STATUS_LABELS[s].label}
                </button>
              ))}
            </div>
          </div>

          {/* Giá trị đơn khi chốt */}
          {newStatus === "chot" && (
            <div>
              <p className="text-xs font-medium text-gray-500 mb-1.5">Giá trị đơn (VNĐ)</p>
              <input
                type="number"
                value={orderValue}
                onChange={(e) => setOrderValue(e.target.value)}
                placeholder="VD: 5600000"
                className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary"
              />
            </div>
          )}

          {/* Hẹn follow-up tiếp theo */}
          {newStatus !== "chot" && newStatus !== "khong_chot" && (
            <div>
              <p className="text-xs font-medium text-gray-500 mb-1.5">Hẹn follow-up tiếp theo (không bắt buộc)</p>
              <input
                type="date"
                value={nextFollowUpAt}
                onChange={(e) => setNextFollowUpAt(e.target.value)}
                className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary"
              />
            </div>
          )}
        </div>

        <DialogFooter>
          <Button
            className="w-full rounded-xl"
            onClick={handleSubmit}
            disabled={logMutation.isPending}
          >
            {logMutation.isPending ? "Đang lưu..." : "Lưu cập nhật"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
