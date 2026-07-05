import { useState } from "react";
import { useLocation } from "wouter";
import { Phone, Clock, Zap } from "lucide-react";
import { CRM_SOURCE_LABELS, CRM_STATUS_LABELS, formatCrmDate } from "./crmShared";
import { QuickUpdateDialog } from "./QuickUpdateDialog";

export type CrmLeadCardData = {
  id: number;
  name: string;
  phone: string;
  source: string;
  status: string;
  nextFollowUpAt: string | Date | null;
  lastInteractionAt: string | Date | null;
  createdAt: string | Date;
  assignedStaffName?: string | null;
  lastNote?: string | null;
};

export function LeadCard({
  lead, staffId, accentClass = "border-gray-100", showAssignee = false, onUpdated,
}: {
  lead: CrmLeadCardData;
  staffId: number;
  accentClass?: string;
  showAssignee?: boolean;
  onUpdated?: () => void;
}) {
  const [, navigate] = useLocation();
  const [dialogOpen, setDialogOpen] = useState(false);
  const status = CRM_STATUS_LABELS[lead.status] ?? CRM_STATUS_LABELS.moi;

  return (
    <div className={`bg-white rounded-2xl p-4 shadow-sm border ${accentClass}`}>
      <div
        className="flex items-start justify-between gap-2 cursor-pointer"
        onClick={() => navigate(`/nhan-vien/khach-hang/${lead.id}`)}
      >
        <div className="min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <p className="font-semibold text-sm text-gray-800 truncate">{lead.name}</p>
            <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${status.badge}`}>{status.label}</span>
          </div>
          <p className="text-xs text-gray-400 mt-0.5">
            {CRM_SOURCE_LABELS[lead.source] ?? lead.source}
            {showAssignee && lead.assignedStaffName ? ` · ${lead.assignedStaffName}` : ""}
          </p>
        </div>
        <a
          href={`tel:${lead.phone}`}
          onClick={(e) => e.stopPropagation()}
          className="flex-shrink-0 w-9 h-9 rounded-full bg-green-50 text-green-600 flex items-center justify-center"
        >
          <Phone className="w-4 h-4" />
        </a>
      </div>

      <div className="mt-2 pt-2 border-t border-gray-50 cursor-pointer" onClick={() => navigate(`/nhan-vien/khach-hang/${lead.id}`)}>
        <p className="text-xs text-gray-500 flex items-center gap-1">
          <Clock className="w-3 h-3 flex-shrink-0" />
          {lead.lastInteractionAt ? formatCrmDate(lead.lastInteractionAt) : formatCrmDate(lead.createdAt)}
          {lead.nextFollowUpAt && (
            <span className="text-primary font-medium ml-1">· hẹn {formatCrmDate(lead.nextFollowUpAt)}</span>
          )}
        </p>
        {lead.lastNote && <p className="text-xs text-gray-600 mt-1 truncate">{lead.lastNote}</p>}
      </div>

      <button
        onClick={(e) => { e.stopPropagation(); setDialogOpen(true); }}
        className="mt-3 w-full flex items-center justify-center gap-1.5 bg-primary/10 text-primary text-xs font-semibold py-2 rounded-xl"
      >
        <Zap className="w-3.5 h-3.5" />Cập nhật ngay
      </button>

      <QuickUpdateDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        leadId={lead.id}
        staffId={staffId}
        currentStatus={lead.status}
        leadName={lead.name}
        onSuccess={() => onUpdated?.()}
      />
    </div>
  );
}
