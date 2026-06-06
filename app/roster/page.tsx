"use client";

import { useState } from "react";
import { DAYS, DAY_LABELS } from "@/lib/data";
import { getUnderstaffedDays } from "@/lib/analytics";
import {
  formatShiftRange,
  getDaysWithoutRole,
  getShiftsForCell,
  staffScheduledCount,
  weeklyHoursByStaff,
} from "@/lib/utils";
import { useMise, type Shift } from "@/context/MiseContext";
import { useToast } from "@/context/ToastContext";
import Modal from "@/components/Modal";
import {
  btnDanger,
  btnPrimary,
  btnSecondary,
  cardClass,
  inputClass,
  pageContainerClass,
  pageTitleClass,
  sectionTitleClass,
  selectClass,
  tableCellClass,
  tableClass,
  tableHeadClass,
} from "@/components/ui";

function getDayWarnings(shifts: Shift[], staff: { id: string; role: string }[], day: string) {
  const warnings: string[] = [];
  const count = staffScheduledCount(shifts, day);
  if (count < 4) warnings.push("understaffed");
  const noManager = getDaysWithoutRole(shifts, staff, "Manager", [day]).length > 0;
  if (noManager) warnings.push("no-manager");
  return warnings;
}

export default function RosterPage() {
  const { staff, shifts, updateShift, removeShift, addShift } = useMise();
  const { showToast } = useToast();
  const [editShift, setEditShift] = useState<Shift | null>(null);
  const [addForStaffId, setAddForStaffId] = useState<string | null>(null);
  const [editStart, setEditStart] = useState("");
  const [editEnd, setEditEnd] = useState("");
  const [addDay, setAddDay] = useState("mon");
  const [addStart, setAddStart] = useState("09:00");
  const [addEnd, setAddEnd] = useState("17:00");

  const understaffedDays = getUnderstaffedDays(shifts, DAYS);
  const managerGapDays = getDaysWithoutRole(shifts, staff, "Manager", DAYS);

  const openEdit = (shift: Shift) => {
    setEditShift(shift);
    setEditStart(shift.startTime);
    setEditEnd(shift.endTime);
  };

  const openAdd = (staffId: string) => {
    setAddForStaffId(staffId);
    setAddDay("mon");
    setAddStart("09:00");
    setAddEnd("17:00");
  };

  const handleSaveEdit = () => {
    if (!editShift) return;
    updateShift(editShift.id, { startTime: editStart, endTime: editEnd });
    setEditShift(null);
    showToast("Shift updated");
  };

  const handleRemove = () => {
    if (!editShift) return;
    removeShift(editShift.id);
    setEditShift(null);
    showToast("Shift removed");
  };

  const handleAddShift = () => {
    if (!addForStaffId) return;
    addShift({
      staffId: addForStaffId,
      day: addDay,
      startTime: addStart,
      endTime: addEnd,
    });
    setAddForStaffId(null);
    showToast("Shift added");
  };

  const coverageIssues = [
    ...understaffedDays.map((day: string) => ({
      day,
      message: `${DAY_LABELS[day as keyof typeof DAY_LABELS]}: only ${staffScheduledCount(shifts, day)} staff scheduled`,
      type: "warning" as const,
    })),
    ...managerGapDays.map((day: string) => ({
      day,
      message: `${DAY_LABELS[day as keyof typeof DAY_LABELS]}: no manager scheduled`,
      type: "info" as const,
    })),
  ];

  return (
    <div className={pageContainerClass}>
      <h1 className={`${pageTitleClass} mb-2`}>Weekly Roster</h1>
      <p className="mb-6 text-sm text-gray-600">
        Click a shift to edit. Days highlighted in amber need attention.
      </p>

      {coverageIssues.length > 0 && (
        <div className={`${cardClass} mb-6`}>
          <h2 className={`${sectionTitleClass} mb-3`}>Coverage warnings</h2>
          <ul className="space-y-2">
            {coverageIssues.map((issue) => (
              <li
                key={`${issue.day}-${issue.message}`}
                className={`flex items-center gap-2 rounded-md px-3 py-2 text-sm ${
                  issue.type === "warning"
                    ? "bg-amber-50 text-amber-900"
                    : "bg-blue-50 text-blue-900"
                }`}
              >
                <svg className="h-4 w-4 shrink-0" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z" />
                </svg>
                {issue.message}
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className={`${cardClass} mb-8 overflow-x-auto`}>
        <table className={tableClass}>
          <thead>
            <tr>
              <th className={`${tableHeadClass} px-4 py-3`}>Staff</th>
              {DAYS.map((day) => {
                const warnings = getDayWarnings(shifts, staff, day);
                return (
                  <th
                    key={day}
                    className={`${tableHeadClass} px-4 py-3 text-center ${
                      warnings.length > 0 ? "bg-amber-50 text-amber-800" : ""
                    }`}
                  >
                    {DAY_LABELS[day as keyof typeof DAY_LABELS]}
                    {warnings.length > 0 && (
                      <div className="mt-0.5 text-[10px] font-normal normal-case">
                        {staffScheduledCount(shifts, day)} staff
                      </div>
                    )}
                  </th>
                );
              })}
              <th className={`${tableHeadClass} px-4 py-3`}></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200 bg-white">
            {staff.map((member) => (
              <tr key={member.id} className="hover:bg-gray-50">
                <td className={`${tableCellClass} font-medium`}>
                  {member.name}
                </td>
                {DAYS.map((day) => {
                  const cellShifts = getShiftsForCell(
                    shifts,
                    member.id,
                    day
                  );
                  const shift = cellShifts[0];
                  const dayWarnings = getDayWarnings(shifts, staff, day);
                  return (
                    <td
                      key={day}
                      className={`${tableCellClass} text-center ${
                        dayWarnings.length > 0 ? "bg-amber-50/50" : ""
                      } ${
                        shift
                          ? "cursor-pointer text-blue-600 hover:bg-blue-50"
                          : "text-gray-400"
                      }`}
                      onClick={() => shift && openEdit(shift)}
                    >
                      {shift
                        ? formatShiftRange(shift.startTime, shift.endTime)
                        : "—"}
                    </td>
                  );
                })}
                <td className={tableCellClass}>
                  <button
                    type="button"
                    onClick={() => openAdd(member.id)}
                    className={btnSecondary}
                  >
                    Add shift
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className={cardClass}>
        <h2 className={`${sectionTitleClass} mb-4`}>Hours Summary</h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {staff.map((member) => (
            <div
              key={member.id}
              className="flex items-center justify-between rounded-md border border-gray-200 px-4 py-3"
            >
              <span className="text-sm font-medium text-gray-900">
                {member.name}
              </span>
              <span className="text-sm text-gray-600">
                {weeklyHoursByStaff(shifts, member.id).toFixed(1)} hrs
              </span>
            </div>
          ))}
        </div>
      </div>

      <Modal
        open={!!editShift}
        onClose={() => setEditShift(null)}
        title="Edit Shift"
      >
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700">
              Start
            </label>
            <input
              type="time"
              value={editStart}
              onChange={(e) => setEditStart(e.target.value)}
              className={inputClass}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">
              End
            </label>
            <input
              type="time"
              value={editEnd}
              onChange={(e) => setEditEnd(e.target.value)}
              className={inputClass}
            />
          </div>
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={handleSaveEdit} className={btnPrimary}>
              Save
            </button>
            <button type="button" onClick={handleRemove} className={btnDanger}>
              Remove shift
            </button>
          </div>
        </div>
      </Modal>

      <Modal
        open={!!addForStaffId}
        onClose={() => setAddForStaffId(null)}
        title="Add Shift"
      >
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700">
              Day
            </label>
            <select
              value={addDay}
              onChange={(e) => setAddDay(e.target.value)}
              className={selectClass}
            >
              {DAYS.map((day) => (
                <option key={day} value={day}>
                  {DAY_LABELS[day as keyof typeof DAY_LABELS]}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">
              Start
            </label>
            <input
              type="time"
              value={addStart}
              onChange={(e) => setAddStart(e.target.value)}
              className={inputClass}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">
              End
            </label>
            <input
              type="time"
              value={addEnd}
              onChange={(e) => setAddEnd(e.target.value)}
              className={inputClass}
            />
          </div>
          <button type="button" onClick={handleAddShift} className={btnPrimary}>
            Save
          </button>
        </div>
      </Modal>
    </div>
  );
}
