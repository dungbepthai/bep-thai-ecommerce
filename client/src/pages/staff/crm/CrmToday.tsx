import { useEffect, useState } from "react";
import { Link, useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import {
  ArrowLeft, Search, Plus, AlertCircle, Sparkles, Clock3,
  Users2, LayoutDashboard, X,
} from "lucide-react";
import { useStaffSession, isCrmManagerRole } from "./crmShared";
import { LeadCard } from "./LeadCard";
import { AddLeadDialog } from "./AddLeadDialog";

export default function CrmToday() {
  const [, navigate] = useLocation();
  const staff = useStaffSession();
  const [addOpen, setAddOpen] = useState(false);
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");

  useEffect(() => {
    const t = setTimeout(() => setSearch(searchInput.trim()), 300);
    return () => clearTimeout(t);
  }, [searchInput]);

  const { data: myInfo } = trpc.staff.getById.useQuery({ id: staff?.id ?? 0 }, { enabled: !!staff?.id });
  const isManager = isCrmManagerRole(myInfo?.crmRole);

  const { data, isLoading, refetch } = trpc.crm.myToday.useQuery(
    { staffId: staff?.id ?? 0 },
    { enabled: !!staff?.id && !search }
  );

  const { data: searchResults, isLoading: searchLoading } = trpc.crm.search.useQuery(
    { query: search, staffId: staff?.id, ownOnly: true },
    { enabled: !!staff?.id && !!search }
  );

  if (staff === undefined) return null;
  if (!staff) return null;

  const totalToday = (data?.followUpToday.length ?? 0) + (data?.newLeads.length ?? 0) + (data?.waiting.length ?? 0);

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col pb-24">
      {/* Header */}
      <header className="bg-primary text-white px-4 py-3 sticky top-0 z-20">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <button onClick={() => navigate("/nhan-vien/portal")} className="p-1 opacity-80 hover:opacity-100">
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div>
              <p className="font-bold text-base leading-tight">Khách của tôi hôm nay</p>
              <p className="text-white/70 text-xs">{staff.name}</p>
            </div>
          </div>
          {isManager && (
            <div className="flex items-center gap-1">
              <Link href="/nhan-vien/khach-hang/quan-ly" className="p-2 rounded-lg bg-white/10 hover:bg-white/20">
                <Users2 className="w-4 h-4" />
              </Link>
              {myInfo?.crmRole === "ceo" && (
                <Link href="/nhan-vien/khach-hang/dashboard" className="p-2 rounded-lg bg-white/10 hover:bg-white/20">
                  <LayoutDashboard className="w-4 h-4" />
                </Link>
              )}
            </div>
          )}
        </div>

        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/60" />
          <input
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Tìm theo tên hoặc số điện thoại..."
            className="w-full bg-white/15 placeholder:text-white/60 text-white rounded-xl pl-9 pr-9 py-2.5 text-sm focus:outline-none focus:bg-white/25 transition-colors"
          />
          {searchInput && (
            <button onClick={() => setSearchInput("")} className="absolute right-3 top-1/2 -translate-y-1/2 text-white/60">
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </header>

      <div className="flex-1 px-4 py-4 space-y-5">
        {search ? (
          <div>
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">
              Kết quả tìm kiếm {searchResults ? `(${searchResults.length})` : ""}
            </p>
            {searchLoading ? (
              <SkeletonList />
            ) : !searchResults?.length ? (
              <EmptyState text="Không tìm thấy khách hàng nào" />
            ) : (
              <div className="space-y-3">
                {searchResults.map((lead) => (
                  <LeadCard key={lead.id} lead={lead as any} staffId={staff.id} onUpdated={refetch} />
                ))}
              </div>
            )}
          </div>
        ) : isLoading ? (
          <SkeletonList />
        ) : totalToday === 0 ? (
          <div className="bg-white rounded-2xl p-8 text-center mt-4">
            <Sparkles className="w-10 h-10 text-gray-300 mx-auto mb-3" />
            <p className="text-gray-500 text-sm font-medium">Chưa có khách nào được giao cho bạn</p>
            <p className="text-gray-400 text-xs mt-1">Bấm nút + để thêm khách mới ngay khi có người nhắn tin</p>
          </div>
        ) : (
          <>
            {!!data?.followUpToday.length && (
              <Section
                title="Cần follow-up hôm nay"
                count={data.followUpToday.length}
                icon={<AlertCircle className="w-4 h-4 text-red-500" />}
                titleClass="text-red-600"
              >
                {data.followUpToday.map((lead) => (
                  <LeadCard key={lead.id} lead={lead as any} staffId={staff.id} accentClass="border-red-100" onUpdated={refetch} />
                ))}
              </Section>
            )}

            {!!data?.newLeads.length && (
              <Section
                title="Khách mới chưa liên hệ"
                count={data.newLeads.length}
                icon={<Sparkles className="w-4 h-4 text-amber-500" />}
                titleClass="text-amber-600"
              >
                {data.newLeads.map((lead) => (
                  <LeadCard key={lead.id} lead={lead as any} staffId={staff.id} accentClass="border-amber-100" onUpdated={refetch} />
                ))}
              </Section>
            )}

            {!!data?.waiting.length && (
              <Section
                title="Đang chờ khách rep"
                count={data.waiting.length}
                icon={<Clock3 className="w-4 h-4 text-gray-400" />}
                titleClass="text-gray-500"
              >
                {data.waiting.map((lead) => (
                  <LeadCard key={lead.id} lead={lead as any} staffId={staff.id} accentClass="border-gray-100" onUpdated={refetch} />
                ))}
              </Section>
            )}
          </>
        )}
      </div>

      {/* Floating action button */}
      <button
        onClick={() => setAddOpen(true)}
        className="fixed bottom-6 right-5 w-14 h-14 rounded-full bg-primary text-white shadow-lg flex items-center justify-center z-30 active:scale-95 transition-transform"
      >
        <Plus className="w-6 h-6" />
      </button>

      <AddLeadDialog open={addOpen} onOpenChange={setAddOpen} staffId={staff.id} onCreated={refetch} />
    </div>
  );
}

function Section({ title, count, icon, titleClass, children }: { title: string; count: number; icon: React.ReactNode; titleClass: string; children: React.ReactNode }) {
  return (
    <div>
      <p className={`text-xs font-bold uppercase tracking-wide mb-2 flex items-center gap-1.5 ${titleClass}`}>
        {icon}{title} <span className="opacity-70">({count})</span>
      </p>
      <div className="space-y-3">{children}</div>
    </div>
  );
}

function SkeletonList() {
  return (
    <div className="space-y-3">
      {[...Array(3)].map((_, i) => (
        <div key={i} className="bg-white rounded-2xl p-4 h-28 animate-pulse bg-gray-100" />
      ))}
    </div>
  );
}

function EmptyState({ text }: { text: string }) {
  return (
    <div className="bg-white rounded-2xl p-8 text-center">
      <p className="text-gray-400 text-sm">{text}</p>
    </div>
  );
}
