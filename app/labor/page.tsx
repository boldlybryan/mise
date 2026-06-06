"use client";

import { DAYS, DAY_LABELS } from "@/lib/data";
import {
  dailyLaborTarget,
  INDUSTRY_AVG_LABOR_PERCENT,
  LABOR_TARGET_PERCENT,
} from "@/lib/analytics";
import {
  dailyLaborCost,
  formatCurrency,
  laborPercent,
  revenueByStatus,
  weeklyCostByStaff,
  weeklyHoursByStaff,
  weeklyLaborCost,
} from "@/lib/utils";
import { useMise } from "@/context/MiseContext";
import { downloadCsv } from "@/lib/export";
import { useToast } from "@/context/ToastContext";
import {
  btnSecondary,
  cardClass,
  pageContainerClass,
  pageTitleClass,
  sectionTitleClass,
  tableCellClass,
  tableClass,
  tableHeadClass,
} from "@/components/ui";

export default function LaborPage() {
  const { staff, shifts, orders } = useMise();
  const { showToast } = useToast();

  const closedRevenue = revenueByStatus(orders, ["closed"]);
  const openRevenue = revenueByStatus(orders, ["open"]);
  const totalRevenue = closedRevenue + openRevenue;
  const projectedWeeklyRevenue = totalRevenue * 7;
  const weeklyTotal = weeklyLaborCost(shifts, staff);
  const laborPct = laborPercent(weeklyTotal, projectedWeeklyRevenue);
  const dailyTarget = dailyLaborTarget(projectedWeeklyRevenue);
  const overTarget = laborPct > LABOR_TARGET_PERCENT;

  const dailyCosts = DAYS.map((day) => ({
    day,
    cost: dailyLaborCost(shifts, staff, day),
  }));

  const maxCost = Math.max(
    ...dailyCosts.map((d) => d.cost),
    dailyTarget,
    1
  );

  const handleExport = () => {
    const headers = ["Name", "Role", "Hours", "Est. Cost"];
    const rows = staff.map((member) => {
      const hours = weeklyHoursByStaff(shifts, member.id);
      const cost = weeklyCostByStaff(shifts, member.id, member.hourlyRate);
      return [member.name, member.role, hours.toFixed(1), cost.toFixed(2)];
    });
    downloadCsv("labor-report.csv", headers, rows);
    showToast("Labor report exported");
  };

  return (
    <div className={pageContainerClass}>
      <div className="mb-6 flex items-start justify-between">
        <div>
          <h1 className={pageTitleClass}>Labor Costs</h1>
          <p className="mt-2 text-3xl font-bold text-gray-900">
            {formatCurrency(weeklyTotal)}
            <span className="ml-2 text-base font-normal text-gray-500">
              weekly total
            </span>
          </p>
        </div>
        <button type="button" onClick={handleExport} className={btnSecondary}>
          Export CSV
        </button>
      </div>

      <div className="mb-8 grid gap-4 sm:grid-cols-3">
        <div className={cardClass}>
          <div className="text-sm font-medium text-gray-500">Labor ratio</div>
          <div
            className={`mt-2 text-2xl font-semibold ${
              overTarget ? "text-red-600" : "text-green-600"
            }`}
          >
            {laborPct.toFixed(1)}%
          </div>
          <div className="mt-1 text-xs text-gray-500">
            Target: {LABOR_TARGET_PERCENT}% · Industry avg:{" "}
            {INDUSTRY_AVG_LABOR_PERCENT}%
          </div>
        </div>
        <div className={cardClass}>
          <div className="text-sm font-medium text-gray-500">
            Projected weekly revenue
          </div>
          <div className="mt-2 text-2xl font-semibold text-gray-900">
            {formatCurrency(projectedWeeklyRevenue)}
          </div>
          <div className="mt-1 text-xs text-gray-500">
            Based on today&apos;s pace
          </div>
        </div>
        <div className={cardClass}>
          <div className="text-sm font-medium text-gray-500">
            Daily labor budget
          </div>
          <div className="mt-2 text-2xl font-semibold text-gray-900">
            {formatCurrency(dailyTarget)}
          </div>
          <div className="mt-1 text-xs text-gray-500">
            At {LABOR_TARGET_PERCENT}% target
          </div>
        </div>
      </div>

      {overTarget && (
        <div className="mb-6 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
          Labor is {laborPct.toFixed(0)}% of projected revenue — above your{" "}
          {LABOR_TARGET_PERCENT}% target. Review roster or reduce hours on high-cost
          days.
        </div>
      )}

      <div className={`${cardClass} mb-8`}>
        <div className="mb-6 flex items-center justify-between">
          <h2 className={sectionTitleClass}>Daily Breakdown</h2>
          <div className="flex items-center gap-4 text-xs text-gray-500">
            <span className="flex items-center gap-1.5">
              <span className="inline-block h-3 w-3 rounded-sm bg-blue-500" />
              Actual
            </span>
            <span className="flex items-center gap-1.5">
              <span className="inline-block h-0.5 w-4 border-t-2 border-dashed border-amber-500" />
              Target ({formatCurrency(dailyTarget)}/day)
            </span>
          </div>
        </div>
        <div className="relative flex items-end justify-between gap-4 px-2">
          <div
            className="pointer-events-none absolute left-0 right-0 border-t-2 border-dashed border-amber-400"
            style={{ bottom: `${(dailyTarget / maxCost) * 100}%` }}
          />
          {dailyCosts.map(({ day, cost }) => {
            const overDaily = cost > dailyTarget;
            return (
              <div key={day} className="relative z-10 flex flex-1 flex-col items-center">
                <div className="flex h-40 w-full items-end justify-center">
                  <div
                    className={`w-full max-w-[48px] rounded-t-md transition-all ${
                      overDaily ? "bg-red-500" : "bg-blue-500"
                    }`}
                    style={{ height: `${(cost / maxCost) * 100}%` }}
                  />
                </div>
                <span className="mt-2 text-xs font-medium text-gray-600">
                  {DAY_LABELS[day as keyof typeof DAY_LABELS]}
                </span>
                <span
                  className={`text-xs ${overDaily ? "font-medium text-red-600" : "text-gray-500"}`}
                >
                  {formatCurrency(cost)}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      <div className={`${cardClass} overflow-x-auto`}>
        <h2 className={`${sectionTitleClass} mb-4`}>Staff Breakdown</h2>
        <table className={tableClass}>
          <thead>
            <tr>
              <th className={`${tableHeadClass} px-4 py-3`}>Name</th>
              <th className={`${tableHeadClass} px-4 py-3`}>Role</th>
              <th className={`${tableHeadClass} px-4 py-3`}>Hours</th>
              <th className={`${tableHeadClass} px-4 py-3`}>Est. Cost</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {staff.map((member) => {
              const hours = weeklyHoursByStaff(shifts, member.id);
              const cost = weeklyCostByStaff(
                shifts,
                member.id,
                member.hourlyRate
              );
              return (
                <tr key={member.id} className="hover:bg-gray-50">
                  <td className={tableCellClass}>{member.name}</td>
                  <td className={`${tableCellClass} text-gray-600`}>
                    {member.role}
                  </td>
                  <td className={tableCellClass}>{hours.toFixed(1)}</td>
                  <td className={`${tableCellClass} font-medium`}>
                    {formatCurrency(cost)}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
