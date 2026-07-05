import { useState } from "react";
import { useParams, useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import { formatPrice } from "@/lib/utils";
import { ArrowLeft, Phone, Zap, MessageSquare, PhoneCall, Users } from "lucide-react";
import {
  useStaffSession, CRM_STATUS_LABELS, CRM_SOURCE_LABELS, CRM_INTERACTION_TYPE_LABELS,
  formatCrmDateTime,
} from "./crmShared";
import { QuickUpdateDialog } from "./QuickUpdateDialog";

const TYPE_ICONS: Record<string, any> = {
  nhan_tin: MessageSquare,
  goi_dien: PhoneCall,
  gap_truc_tiep: Users,
};

export default function CrmLeadDetail() {
  const { id } = useParams<{ id: string }>();
  const [, navigate] = useLocation();
  const staff = useStaffSession();
  const [dialogOpen, setDialogOpen] = useState(false);
  const leadId = Number(id);

  const { data, isLoading, refetch } = trpc.crm.detail.useQuery({ id: leadId }, { enabled: !!leadId });

  if (staff === undefined) return null;
  if (!staff) return null;

  const status = data ? CRM_STATUS_LABELS[data.lead.status] ?? CRM_STATUS_LABELS.moi : null;

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <header className="bg-primary text-white px-4 py-3 sticky top-0 z-20">
        <div className="flex items-center gap-2">
          <button onClick={() => navigate("/nhan-vien/khach-hang")} className="p-1 opacity-80 hover:opacity-100">
            <ArrowLeft className="w-5 h-5" />
          </button>
          <p className="font-bold text-base">Hồ sơ khách hàng</p>
        </div>
      </header>

      {isLoading ? (
        <div className="p-4 space-y-3">
          <div className="bg-white rounded-2xl h-32 animate-pulse bg-gray-100" />
          <div className="bg-white rounded-2xl h-64 animate-pulse bg-gray-100" />
        </div>
      ) : !data ? (
        <div className="p-8 text-center text-gray-400 text-sm">Không tìm thấy khách hàng</div>
      ) : (
        <div className="flex-1 px-4 py-4 space-y-4 pb-24">
          {/* Info card */}
          <div className="bg-white rounded-2xl p-4 shadow-sm">
            <div className="flex items-start justify-between gap-2">
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <p className="font-bold text-base text-gray-800">{data.lead.name}</p>
                  {status && <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${status.badge}`}>{status.label}</span>}
                </div>
                <p className="text-sm text-gray-500 mt-1">{data.lead.phone}</p>
              </div>
              <a href={`tel:${data.lead.phone}`} className="w-10 h-10 rounded-full bg-green-50 text-green-600 flex items-center justify-center flex-shrink-0">
                <Phone className="w-4.5 h-4.5" />
              </a>
            </div>

            <div className="grid grid-cols-2 gap-3 mt-3 pt-3 border-t border-gray-50 text-xs">
              <div>
                <p className="text-gray-400">Nguồn</p>
                <p className="text-gray-700 font-medium mt-0.5">{CRM_SOURCE_LABELS[data.lead.source] ?? data.lead.source}</p>
              </div>
              <div>
                <p className="text-gray-400">Người phụ trách</p>
                <p className="text-gray-700 font-medium mt-0.5">{(data.lead as any).assignedStaffName ?? "—"}</p>
              </div>
              {data.lead.nextFollowUpAt && (
                <div>
                  <p className="text-gray-400">Hẹn follow-up</p>
                  <p className="text-primary font-medium mt-0.5">{formatCrmDateTime(data.lead.nextFollowUpAt)}</p>
                </div>
              )}
              {data.lead.orderValue && (
                <div>
                  <p className="text-gray-400">Giá trị đơn</p>
                  <p className="text-green-600 font-semibold mt-0.5">{formatPrice(Number(data.lead.orderValue))}</p>
                </div>
              )}
            </div>

            <button
              onClick={() => setDialogOpen(true)}
              className="mt-3 w-full flex items-center justify-center gap-1.5 bg-primary text-white text-sm font-semibold py-2.5 rounded-xl"
            >
              <Zap className="w-4 h-4" />Cập nhật ngay
            </button>
          </div>

          {/* Timeline */}
          <div className="bg-white rounded-2xl p-4 shadow-sm">
            <p className="text-sm font-semibold text-gray-700 mb-3">Lịch sử chăm sóc</p>
            {data.interactions.length === 0 ? (
              <p className="text-xs text-gray-400 text-center py-4">Chưa có tương tác nào</p>
            ) : (
              <div className="relative pl-5 space-y-4">
                <div className="absolute left-[7px] top-1 bottom-1 w-px bg-gray-100" />
                {data.interactions.map((it) => {
                  const Icon = TYPE_ICONS[it.type] ?? MessageSquare;
                  return (
                    <div key={it.id} className="relative">
                      <div className="absolute -left-5 top-0.5 w-3.5 h-3.5 rounded-full bg-primary/15 border-2 border-primary flex items-center justify-center" />
                      <div className="flex items-center gap-1.5 text-xs text-gray-400">
                        <Icon className="w-3 h-3" />
                        {CRM_INTERACTION_TYPE_LABELS[it.type] ?? it.type}
                        <span>· {formatCrmDateTime(it.createdAt)}</span>
                        {it.staffName && <span>· {it.staffName}</span>}
                      </div>
                      {it.content && <p className="text-sm text-gray-700 mt-1">{it.content}</p>}
                      {it.statusBefore !== it.statusAfter && it.statusAfter && (
                        <p className="text-xs text-gray-400 mt-1">
                          Trạng thái: {CRM_STATUS_LABELS[it.statusBefore ?? ""]?.label ?? "—"} → {CRM_STATUS_LABELS[it.statusAfter]?.label ?? it.statusAfter}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {data && (
        <QuickUpdateDialog
          open={dialogOpen}
          onOpenChange={setDialogOpen}
          leadId={leadId}
          staffId={staff.id}
          currentStatus={data.lead.status}
          leadName={data.lead.name}
          onSuccess={() => refetch()}
        />
      )}
    </div>
  );
}
