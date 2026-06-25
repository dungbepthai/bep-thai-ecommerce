import { trpc } from "@/lib/trpc";
import { formatPrice, formatNumber } from "@/lib/utils";
import { Skeleton } from "@/components/ui/skeleton";
import { UserCheck, Award } from "lucide-react";

export default function AdminStaff() {
  const { data: staffList, isLoading } = trpc.staff.list.useQuery();

  return (
    <div className="space-y-4">
      <div className="bg-white rounded-xl shadow-sm overflow-hidden">
        <div className="px-4 py-3 border-b border-gray-100 flex items-center gap-2">
          <UserCheck className="w-4 h-4 text-primary" />
          <h2 className="font-semibold text-gray-800">Danh sách nhân viên / Affiliate</h2>
        </div>
        {isLoading ? (
          <div className="p-4 space-y-3">{[1,2,3].map(i => <Skeleton key={i} className="h-16 w-full" />)}</div>
        ) : (staffList ?? []).length === 0 ? (
          <div className="text-center py-10 text-gray-400 text-sm">Chưa có nhân viên nào</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b border-gray-100">
                <tr>
                  <th className="text-left px-4 py-3 text-xs font-medium text-gray-500">Nhân viên</th>
                  <th className="text-left px-4 py-3 text-xs font-medium text-gray-500">Mã Affiliate</th>
                  <th className="text-left px-4 py-3 text-xs font-medium text-gray-500">Đơn hàng</th>
                  <th className="text-left px-4 py-3 text-xs font-medium text-gray-500">Doanh thu</th>
                  <th className="text-left px-4 py-3 text-xs font-medium text-gray-500">Hoa hồng</th>
                  <th className="text-left px-4 py-3 text-xs font-medium text-gray-500">Trạng thái</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {(staffList ?? []).map((s, i) => (
                  <tr key={s.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center text-white font-bold text-sm flex-shrink-0 ${i === 0 ? "bg-yellow-400" : i === 1 ? "bg-gray-400" : "bg-primary/60"}`}>
                          {i < 3 ? <Award className="w-4 h-4" /> : s.name.charAt(0)}
                        </div>
                        <div>
                          <p className="font-medium text-gray-800">{s.name}</p>
                          <p className="text-xs text-gray-400">{s.phone ?? s.email ?? ""}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span className="font-mono text-xs bg-primary/10 text-primary px-2 py-0.5 rounded">{s.affiliateCode}</span>
                    </td>
                    <td className="px-4 py-3 text-gray-600">{formatNumber(s.totalOrders)}</td>
                    <td className="px-4 py-3 font-medium text-gray-800">{formatPrice(Number(s.totalRevenue))}</td>
                    <td className="px-4 py-3 text-green-600 font-medium">{s.commission ?? 0}%</td>
                    <td className="px-4 py-3">
                      <span className={`text-xs px-2 py-0.5 rounded-full ${s.isActive ? "bg-green-100 text-green-600" : "bg-gray-100 text-gray-500"}`}>
                        {s.isActive ? "Hoạt động" : "Ngừng"}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
