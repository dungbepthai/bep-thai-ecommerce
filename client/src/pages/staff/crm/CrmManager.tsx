import { useState } from "react";
import { useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
import { ArrowLeft, ArrowRightLeft, AlertTriangle, Users2, MessageSquareText, Plus, Trash2, Pencil, Check, X } from "lucide-react";
import { formatPrice } from "@/lib/utils";
import {
  useStaffSession, isCrmManagerRole, CRM_STATUS_LABELS, CRM_SOURCE_LABELS, formatCrmDate,
} from "./crmShared";

type Tab = "team" | "stuck" | "replies";

export default function CrmManager() {
  const [, navigate] = useLocation();
  const staff = useStaffSession();
  const [tab, setTab] = useState<Tab>("team");
  const [filterStaffId, setFilterStaffId] = useState<string>("");
  const [filterSource, setFilterSource] = useState<string>("");
  const [filterStatus, setFilterStatus] = useState<string>("");
  const [search, setSearch] = useState("");
  const [reassignLeadId, setReassignLeadId] = useState<number | null>(null);

  const { data: myInfo, isLoading: myInfoLoading } = trpc.staff.getById.useQuery({ id: staff?.id ?? 0 }, { enabled: !!staff?.id });
  const isManager = isCrmManagerRole(myInfo?.crmRole);

  const { data: teamStaff } = trpc.crm.teamStaff.useQuery({ managerStaffId: staff?.id ?? 0 }, { enabled: !!staff?.id && isManager });

  const { data: leads, isLoading: leadsLoading, refetch: refetchLeads } = trpc.crm.managerList.useQuery(
    {
      managerStaffId: staff?.id ?? 0,
      staffId: filterStaffId ? Number(filterStaffId) : undefined,
      source: (filterSource || undefined) as any,
      status: (filterStatus || undefined) as any,
      search: search || undefined,
    },
    { enabled: !!staff?.id && isManager && tab === "team" }
  );

  const { data: stuckLeads, isLoading: stuckLoading, refetch: refetchStuck } = trpc.crm.stuckLeads.useQuery(
    { managerStaffId: staff?.id ?? 0 },
    { enabled: !!staff?.id && isManager && tab === "stuck" }
  );

  const reassignMutation = trpc.crm.reassign.useMutation({
    onSuccess: () => {
      toast.success("Đã chuyển khách!");
      setReassignLeadId(null);
      refetchLeads();
      refetchStuck();
    },
    onError: (e) => toast.error(e.message),
  });

  if (staff === undefined || myInfoLoading) return null;
  if (!staff) return null;

  if (!isManager) {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center px-6 text-center">
        <AlertTriangle className="w-10 h-10 text-amber-400 mb-3" />
        <p className="text-gray-600 font-medium">Bạn không có quyền truy cập trang này</p>
        <button onClick={() => navigate("/nhan-vien/khach-hang")} className="mt-4 text-primary text-sm font-medium">
          ← Về trang khách hàng của tôi
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <header className="bg-primary text-white px-4 py-3 sticky top-0 z-20">
        <div className="flex items-center gap-2">
          <button onClick={() => navigate("/nhan-vien/khach-hang")} className="p-1 opacity-80 hover:opacity-100">
            <ArrowLeft className="w-5 h-5" />
          </button>
          <p className="font-bold text-base">Quản lý đội</p>
        </div>
      </header>

      <div className="bg-white border-b border-gray-100 sticky top-[52px] z-10">
        <div className="flex">
          {([
            { key: "team", label: "Toàn đội", icon: Users2 },
            { key: "stuck", label: "Bị treo", icon: AlertTriangle },
            { key: "replies", label: "Câu mẫu", icon: MessageSquareText },
          ] as const).map((t) => (
            <button
              key={t.key}
              onClick={() => setTab(t.key)}
              className={`flex-1 py-3 text-xs font-medium flex items-center justify-center gap-1.5 border-b-2 transition-colors ${
                tab === t.key ? "text-primary border-primary" : "text-gray-500 border-transparent"
              }`}
            >
              <t.icon className="w-3.5 h-3.5" />{t.label}
            </button>
          ))}
        </div>
      </div>

      <div className="flex-1 px-4 py-4 space-y-3">
        {tab === "team" && (
          <>
            <div className="flex gap-2 overflow-x-auto pb-1">
              <select value={filterStaffId} onChange={(e) => setFilterStaffId(e.target.value)} className="text-xs border border-gray-200 rounded-lg px-2 py-1.5 bg-white flex-shrink-0">
                <option value="">Tất cả sale</option>
                {teamStaff?.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
              </select>
              <select value={filterSource} onChange={(e) => setFilterSource(e.target.value)} className="text-xs border border-gray-200 rounded-lg px-2 py-1.5 bg-white flex-shrink-0">
                <option value="">Tất cả nguồn</option>
                {Object.entries(CRM_SOURCE_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
              </select>
              <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)} className="text-xs border border-gray-200 rounded-lg px-2 py-1.5 bg-white flex-shrink-0">
                <option value="">Tất cả trạng thái</option>
                {Object.entries(CRM_STATUS_LABELS).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
              </select>
            </div>
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Tìm theo tên hoặc SĐT..."
              className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
            />

            {leadsLoading ? (
              <SkeletonRows />
            ) : !leads?.length ? (
              <EmptyState text="Không có khách hàng nào phù hợp" />
            ) : (
              <div className="space-y-2.5">
                {leads.map((lead) => (
                  <LeadRow key={lead.id} lead={lead} onReassign={() => setReassignLeadId(lead.id)} />
                ))}
              </div>
            )}
          </>
        )}

        {tab === "stuck" && (
          <>
            <p className="text-xs text-gray-500">Khách đang chăm nhưng quá 3 ngày chưa có cập nhật mới</p>
            {stuckLoading ? (
              <SkeletonRows />
            ) : !stuckLeads?.length ? (
              <EmptyState text="Không có khách nào bị treo 🎉" />
            ) : (
              <div className="space-y-2.5">
                {stuckLeads.map((lead) => (
                  <LeadRow key={lead.id} lead={lead} onReassign={() => setReassignLeadId(lead.id)} highlight />
                ))}
              </div>
            )}
          </>
        )}

        {tab === "replies" && <QuickReplyManager managerStaffId={staff.id} />}
      </div>

      {reassignLeadId !== null && (
        <ReassignSheet
          leadId={reassignLeadId}
          teamStaff={teamStaff ?? []}
          onCancel={() => setReassignLeadId(null)}
          onConfirm={(newStaffId) => reassignMutation.mutate({ managerStaffId: staff.id, leadId: reassignLeadId, newStaffId })}
          isPending={reassignMutation.isPending}
        />
      )}
    </div>
  );
}

function LeadRow({ lead, onReassign, highlight }: { lead: any; onReassign: () => void; highlight?: boolean }) {
  const status = CRM_STATUS_LABELS[lead.status] ?? CRM_STATUS_LABELS.moi;
  return (
    <div className={`bg-white rounded-2xl p-3.5 shadow-sm border ${highlight ? "border-red-100" : "border-gray-100"}`}>
      <div className="flex items-center justify-between gap-2">
        <div className="min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <p className="font-semibold text-sm text-gray-800 truncate">{lead.name}</p>
            <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${status.badge}`}>{status.label}</span>
          </div>
          <p className="text-xs text-gray-400 mt-0.5">
            {lead.phone} · {lead.assignedStaffName ?? "Chưa gán"} · {CRM_SOURCE_LABELS[lead.source] ?? lead.source}
          </p>
          <p className="text-xs text-gray-400 mt-0.5">
            Cập nhật gần nhất: {formatCrmDate(lead.lastInteractionAt ?? lead.createdAt)}
            {lead.orderValue ? ` · ${formatPrice(Number(lead.orderValue))}` : ""}
          </p>
        </div>
        <button onClick={onReassign} className="flex-shrink-0 flex items-center gap-1 text-xs font-medium text-primary bg-primary/10 px-2.5 py-1.5 rounded-lg">
          <ArrowRightLeft className="w-3 h-3" />Chuyển
        </button>
      </div>
    </div>
  );
}

function ReassignSheet({ leadId, teamStaff, onCancel, onConfirm, isPending }: {
  leadId: number; teamStaff: any[]; onCancel: () => void; onConfirm: (newStaffId: number) => void; isPending: boolean;
}) {
  const [selected, setSelected] = useState<string>("");
  return (
    <div className="fixed inset-0 z-40 flex items-end sm:items-center sm:justify-center bg-black/40" onClick={onCancel}>
      <div className="bg-white rounded-t-2xl sm:rounded-2xl w-full sm:max-w-sm p-5" onClick={(e) => e.stopPropagation()}>
        <p className="font-semibold text-sm text-gray-800 mb-3">Chuyển khách cho nhân viên khác</p>
        <select value={selected} onChange={(e) => setSelected(e.target.value)} className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm mb-4">
          <option value="">Chọn nhân viên...</option>
          {teamStaff.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
        </select>
        <div className="flex gap-2">
          <button onClick={onCancel} className="flex-1 py-2.5 rounded-xl border border-gray-200 text-sm text-gray-600">Hủy</button>
          <button
            onClick={() => selected && onConfirm(Number(selected))}
            disabled={!selected || isPending}
            className="flex-1 py-2.5 rounded-xl bg-primary text-white text-sm font-medium disabled:opacity-50"
          >
            {isPending ? "Đang chuyển..." : "Xác nhận"}
          </button>
        </div>
      </div>
    </div>
  );
}

function QuickReplyManager({ managerStaffId }: { managerStaffId: number }) {
  const utils = trpc.useUtils();
  const { data: replies, isLoading } = trpc.crm.quickReplies.useQuery();
  const [newContent, setNewContent] = useState("");
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editingContent, setEditingContent] = useState("");

  const invalidate = () => utils.crm.quickReplies.invalidate();

  const createMut = trpc.crm.createQuickReply.useMutation({
    onSuccess: () => { setNewContent(""); invalidate(); toast.success("Đã thêm câu mẫu"); },
    onError: (e) => toast.error(e.message),
  });
  const updateMut = trpc.crm.updateQuickReply.useMutation({
    onSuccess: () => { setEditingId(null); invalidate(); toast.success("Đã lưu"); },
    onError: (e) => toast.error(e.message),
  });
  const deleteMut = trpc.crm.deleteQuickReply.useMutation({
    onSuccess: () => { invalidate(); toast.success("Đã xóa"); },
    onError: (e) => toast.error(e.message),
  });

  return (
    <div className="space-y-3">
      <div className="bg-white rounded-2xl p-4 shadow-sm">
        <p className="text-sm font-semibold text-gray-700 mb-3">Thêm câu mẫu mới</p>
        <div className="flex gap-2">
          <input
            value={newContent}
            onChange={(e) => setNewContent(e.target.value)}
            placeholder="VD: Khách đang cân nhắc giá"
            className="flex-1 border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
          />
          <button
            onClick={() => newContent.trim() && createMut.mutate({ managerStaffId, content: newContent.trim() })}
            disabled={!newContent.trim() || createMut.isPending}
            className="px-3 rounded-xl bg-primary text-white disabled:opacity-50"
          >
            <Plus className="w-4 h-4" />
          </button>
        </div>
      </div>

      {isLoading ? (
        <div className="space-y-2">{[...Array(3)].map((_, i) => <div key={i} className="bg-white h-12 rounded-xl animate-pulse bg-gray-100" />)}</div>
      ) : (
        <div className="bg-white rounded-2xl shadow-sm divide-y divide-gray-50">
          {replies?.map((r) => (
            <div key={r.id} className="p-3 flex items-center gap-2">
              {editingId === r.id ? (
                <>
                  <input
                    value={editingContent}
                    onChange={(e) => setEditingContent(e.target.value)}
                    className="flex-1 border border-gray-200 rounded-lg px-2 py-1.5 text-sm"
                    autoFocus
                  />
                  <button onClick={() => updateMut.mutate({ managerStaffId, id: r.id, content: editingContent })} className="text-green-600 p-1">
                    <Check className="w-4 h-4" />
                  </button>
                  <button onClick={() => setEditingId(null)} className="text-gray-400 p-1">
                    <X className="w-4 h-4" />
                  </button>
                </>
              ) : (
                <>
                  <p className="flex-1 text-sm text-gray-700">{r.content}</p>
                  <button onClick={() => { setEditingId(r.id); setEditingContent(r.content); }} className="text-gray-400 p-1">
                    <Pencil className="w-3.5 h-3.5" />
                  </button>
                  <button onClick={() => deleteMut.mutate({ managerStaffId, id: r.id })} className="text-red-400 p-1">
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function SkeletonRows() {
  return <div className="space-y-2.5">{[...Array(4)].map((_, i) => <div key={i} className="bg-white h-20 rounded-2xl animate-pulse bg-gray-100" />)}</div>;
}

function EmptyState({ text }: { text: string }) {
  return <div className="bg-white rounded-2xl p-8 text-center text-gray-400 text-sm">{text}</div>;
}
