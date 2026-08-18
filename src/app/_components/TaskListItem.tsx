"use client";

import { useState } from "react";
import {
  TASK_STATUSES,
  TASK_PRIORITIES,
  STATUS_LABELS,
  PRIORITY_LABELS,
  STATUS_BADGE_STYLES,
  PRIORITY_BADGE_STYLES,
  TaskStatus,
  TaskPriority,
} from "@/lib/constants";

export type Task = {
  id: string;
  title: string;
  description: string | null;
  status: TaskStatus;
  priority: TaskPriority;
  dueDate: string | null;
};

export type TaskUpdateData = {
  title: string;
  description: string;
  status: TaskStatus;
  priority: TaskPriority;
  dueDate: string | null;
};

type Props = {
  task: Task;
  onUpdate: (id: string, data: TaskUpdateData) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
};

function toDateInputValue(dueDate: string | null) {
  return dueDate ? dueDate.slice(0, 10) : "";
}

function formatDueDate(dueDate: string | null) {
  if (!dueDate) return null;
  return new Date(dueDate).toLocaleDateString("vi-VN");
}

export function TaskListItem({ task, onUpdate, onDelete }: Props) {
  const [editing, setEditing] = useState(false);
  const [title, setTitle] = useState(task.title);
  const [description, setDescription] = useState(task.description ?? "");
  const [status, setStatus] = useState<TaskStatus>(task.status);
  const [priority, setPriority] = useState<TaskPriority>(task.priority);
  const [dueDate, setDueDate] = useState(toDateInputValue(task.dueDate));
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState("");

  function resetForm() {
    setTitle(task.title);
    setDescription(task.description ?? "");
    setStatus(task.status);
    setPriority(task.priority);
    setDueDate(toDateInputValue(task.dueDate));
    setError("");
  }

  async function handleSave() {
    setError("");
    if (!title.trim()) {
      setError("Tiêu đề công việc không được để trống");
      return;
    }
    setSaving(true);
    try {
      await onUpdate(task.id, {
        title: title.trim(),
        description: description.trim(),
        status,
        priority,
        dueDate: dueDate || null,
      });
      setEditing(false);
    } catch {
      setError("Không thể lưu, vui lòng thử lại");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    const confirmed = window.confirm(`Xóa công việc "${task.title}"?`);
    if (!confirmed) return;
    setDeleting(true);
    try {
      await onDelete(task.id);
    } finally {
      setDeleting(false);
    }
  }

  if (editing) {
    return (
      <li className="rounded border border-gray-200 bg-white px-4 py-3 shadow-sm">
        <div className="space-y-2">
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Tiêu đề công việc"
            className="w-full rounded border border-gray-300 px-2 py-1 outline-none focus:border-blue-500"
            autoFocus
          />
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Mô tả (không bắt buộc)"
            rows={2}
            className="w-full rounded border border-gray-300 px-2 py-1 outline-none focus:border-blue-500"
          />
          <div className="flex flex-wrap gap-2">
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as TaskStatus)}
              className="rounded border border-gray-300 px-2 py-1 text-sm"
            >
              {TASK_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {STATUS_LABELS[s]}
                </option>
              ))}
            </select>
            <select
              value={priority}
              onChange={(e) => setPriority(e.target.value as TaskPriority)}
              className="rounded border border-gray-300 px-2 py-1 text-sm"
            >
              {TASK_PRIORITIES.map((p) => (
                <option key={p} value={p}>
                  Ưu tiên: {PRIORITY_LABELS[p]}
                </option>
              ))}
            </select>
            <input
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              className="rounded border border-gray-300 px-2 py-1 text-sm"
            />
          </div>
          <div className="flex gap-2">
            <button
              onClick={handleSave}
              disabled={saving}
              className="rounded bg-blue-600 px-3 py-1 text-sm text-white transition-colors hover:bg-blue-700 disabled:opacity-50"
            >
              {saving ? "Đang lưu..." : "Lưu"}
            </button>
            <button
              onClick={() => {
                setEditing(false);
                resetForm();
              }}
              className="rounded border border-gray-300 px-3 py-1 text-sm hover:bg-gray-50"
            >
              Hủy
            </button>
          </div>
          {error && <p className="text-sm text-red-600">{error}</p>}
        </div>
      </li>
    );
  }

  return (
    <li className="rounded border border-gray-200 bg-white px-4 py-3 shadow-sm transition-colors hover:border-gray-300">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="font-medium">{task.title}</p>
          {task.description && (
            <p className="mt-1 text-sm text-gray-500">{task.description}</p>
          )}
          {task.dueDate && (
            <p className="mt-1 text-xs text-gray-400">
              Hạn chót: {formatDueDate(task.dueDate)}
            </p>
          )}
        </div>
        <div className="flex flex-shrink-0 flex-col items-end gap-1">
          <span
            className={`rounded px-2 py-0.5 text-xs font-medium ${STATUS_BADGE_STYLES[task.status]}`}
          >
            {STATUS_LABELS[task.status]}
          </span>
          <span
            className={`rounded px-2 py-0.5 text-xs font-medium ${PRIORITY_BADGE_STYLES[task.priority]}`}
          >
            Ưu tiên: {PRIORITY_LABELS[task.priority]}
          </span>
        </div>
      </div>
      <div className="mt-2 flex gap-3">
        <button
          onClick={() => setEditing(true)}
          className="text-sm text-blue-600 hover:underline"
        >
          Sửa
        </button>
        <button
          onClick={handleDelete}
          disabled={deleting}
          className="text-sm text-red-600 hover:underline disabled:opacity-50"
        >
          {deleting ? "Đang xóa..." : "Xóa"}
        </button>
      </div>
    </li>
  );
}
