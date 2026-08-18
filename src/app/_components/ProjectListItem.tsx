"use client";

import { useState } from "react";

type Project = {
  id: string;
  name: string;
  createdAt: string;
  _count: { tasks: number };
};

type Props = {
  project: Project;
  selected: boolean;
  onSelect: (id: string) => void;
  onRename: (id: string, name: string) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
};

export function ProjectListItem({
  project,
  selected,
  onSelect,
  onRename,
  onDelete,
}: Props) {
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(project.name);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState("");

  async function handleSave() {
    setError("");
    if (!name.trim()) {
      setError("Tên dự án không được để trống");
      return;
    }
    setSaving(true);
    try {
      await onRename(project.id, name.trim());
      setEditing(false);
    } catch {
      setError("Không thể lưu, vui lòng thử lại");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    const confirmed = window.confirm(
      `Xóa dự án "${project.name}"? Toàn bộ công việc trong dự án cũng sẽ bị xóa.`
    );
    if (!confirmed) return;

    setDeleting(true);
    try {
      await onDelete(project.id);
    } finally {
      setDeleting(false);
    }
  }

  if (editing) {
    return (
      <li className="rounded border border-gray-200 bg-white px-4 py-3 shadow-sm">
        <div className="flex gap-2">
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="flex-1 rounded border border-gray-300 px-2 py-1 outline-none focus:border-blue-500"
            autoFocus
          />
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
              setName(project.name);
              setError("");
            }}
            className="rounded border border-gray-300 px-3 py-1 text-sm hover:bg-gray-50"
          >
            Hủy
          </button>
        </div>
        {error && <p className="mt-1 text-sm text-red-600">{error}</p>}
      </li>
    );
  }

  return (
    <li
      className={`flex items-center justify-between rounded border px-4 py-3 shadow-sm transition-colors ${
        selected
          ? "border-blue-500 bg-blue-50"
          : "border-gray-200 bg-white hover:border-gray-300"
      }`}
    >
      <button
        onClick={() => onSelect(project.id)}
        className="flex-1 text-left font-medium"
      >
        {project.name}
      </button>
      <div className="flex items-center gap-3">
        <span className="text-sm text-gray-500">
          {project._count.tasks} công việc
        </span>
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
