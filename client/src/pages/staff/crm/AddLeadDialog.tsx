import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { CRM_SOURCE_LABELS } from "./crmShared";

const SOURCE_OPTIONS = ["personal_channel", "ads", "returning_customer"] as const;

export function AddLeadDialog({
  open, onOpenChange, staffId, onCreated,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  staffId: number;
  onCreated: () => void;
}) {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [source, setSource] = useState<(typeof SOURCE_OPTIONS)[number]>("personal_channel");
  const [note, setNote] = useState("");

  const utils = trpc.useUtils();
  const createMutation = trpc.crm.create.useMutation({
    onSuccess: () => {
      toast.success("Đã thêm khách hàng mới!");
      utils.crm.myToday.invalidate();
      setName(""); setPhone(""); setNote(""); setSource("personal_channel");
      onOpenChange(false);
      onCreated();
    },
    onError: (e) => toast.error(e.message),
  });

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const digits = phone.replace(/\D/g, "");
    if (!name.trim()) { toast.error("Vui lòng nhập tên khách"); return; }
    if (digits.length < 9) { toast.error("Số điện thoại không hợp lệ"); return; }
    createMutation.mutate({ name: name.trim(), phone: digits, source, assignedStaffId: staffId, initialNote: note.trim() || undefined });
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-sm rounded-2xl">
        <DialogHeader>
          <DialogTitle className="text-base">Thêm khách hàng mới</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4 py-1">
          <div>
            <label className="block text-xs font-medium text-gray-500 mb-1.5">Tên khách</label>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="VD: Chị Lan"
              className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary"
              autoFocus
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-500 mb-1.5">Số điện thoại</label>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="0912 345 678"
              className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary"
              inputMode="tel"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-500 mb-1.5">Nguồn</label>
            <div className="flex gap-1.5">
              {SOURCE_OPTIONS.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setSource(s)}
                  className={`flex-1 text-xs px-2 py-2 rounded-xl border font-medium transition-colors ${
                    source === s ? "border-primary bg-primary/10 text-primary" : "border-gray-200 text-gray-500"
                  }`}
                >
                  {CRM_SOURCE_LABELS[s]}
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-500 mb-1.5">Ghi chú ban đầu (không bắt buộc)</label>
            <textarea
              value={note}
              onChange={(e) => setNote(e.target.value)}
              rows={2}
              placeholder="VD: Khách nhắn hỏi giá bếp từ Dusler"
              className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary resize-none"
            />
          </div>
          <DialogFooter>
            <Button type="submit" className="w-full rounded-xl" disabled={createMutation.isPending}>
              {createMutation.isPending ? "Đang lưu..." : "Thêm khách hàng"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
