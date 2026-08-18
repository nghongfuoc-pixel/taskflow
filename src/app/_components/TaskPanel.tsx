"use client";

import { FormEvent, useEffect, useState } from "react";
import {
  TASK_STATUSES,
  TASK_PRIORITIES,
  STATUS_LABELS,
  PRIORITY_LABELS,
  TaskStatus,
  TaskPriority,
} from "@/lib/constants";
import { Task, TaskUpdateData, TaskListItem } from "./TaskListItem";

type Props = {
  projectId: string;
  projectName: string;
};

export function TaskPanel({ projectId, projectName }: Props) {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [status, setStatus] = useState<TaskStatus>("todo");
  const [priority, setPriority] = useState<TaskPriority>("medium");
  const [dueDate, setDueDate] = useState("");
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState("");

  const [filterStatus, setFilterStatus] = useState<TaskStatus | "">("");
  const [filterPriority, setFilterPriority] = useState<TaskPriority | "">("");
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");

  async function loadTasks() {
    setLoading(true);
    const params = new URLSearchParams({ projectId });
    if (filterStatus) params.set("status", filterStatus);
    if (filterPriority) params.set("priority", filterPriority);
    if (search) params.set("q", search);
    const res = await fetch(`/api/tasks?${params.toString()}`);
    const data = await res.json();
    setTasks(data);
    setLoading(false);
  }

  // Debounce ô tìm kiếm 300ms để tránh gọi API liên tục khi đang gõ
  useEffect(() => {
    const timer = setTimeout(() => setSearch(searchInput), 300);
    return () => clearTimeout(timer);
  }, [searchInput]);

  useEffect(() => {
    loadTasks();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [projectId, filterStatus, filterPriority, search]);

  useEffect(() => {
    setTitle("");
    setDescription("");
    setStatus("todo");
    setPriority("medium");
    setDueDate("");
    setError("");
    setFilterStatus("");
    setFilterPriority("");
    setSearchInput("");
    setSearch("");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [projectId]);

  async function handleCreate(e: FormEvent) {
    e.preventDefault();
    setError("");

    if (!title.trim()) {
      setError("Tiêu đề công việc không được để trống");
      return;
    }

    setCreating(true);
    const res = await fetch("/api/tasks", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        projectId,
        title,
        description,
        status,
        priority,
        dueDate: dueDate || null,
      }),
    });
    setCreating(false);

    if (!res.ok) {
      const data = await res.json();
      setError(data.error ?? "Có lỗi xảy ra, vui lòng thử lại");
      return;
    }

    setTitle("");
    setDescription("");
    setStatus("todo");
    setPriority("medium");
    setDueDate("");
    await loadTasks();
  }

  async function handleUpdate(id: string, data: TaskUpdateData) {
    const res = await fetch(`/api/tasks/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error("Không thể lưu công việc");
    await loadTasks();
  }

  async function handleDelete(id: string) {
    const res = await fetch(`/api/tasks/${id}`, { method: "DELETE" });
    if (!res.ok) throw new Error("Không thể xóa công việc");
    await loadTasks();
  }

  return (
    <div>
      <h2 className="mb-3 text-lg font-semibold">
        Công việc trong &ldquo;{projectName}&rdquo;
      </h2>

      <form
        onSubmit={handleCreate}
        className="mb-6 space-y-2 rounded border border-gray-200 bg-white p-3"
      >
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Tiêu đề công việc mới..."
          className="w-full rounded border border-gray-300 px-2 py-1 outline-none focus:border-blue-500"
        />
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Mô tả (không bắt buộc)"
          rows={2}
          className="w-full rounded border border-gray-300 px-2 py-1 outline-none focus:border-blue-500"
        />
        <div className="flex flex-wrap items-center gap-2">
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
          <button
            type="submit"
            disabled={creating}
            className="ml-auto rounded bg-blue-600 px-4 py-1.5 text-sm font-medium text-white transition-colors hover:bg-blue-700 disabled:opacity-50"
          >
            {creating ? "Đang thêm..." : "Thêm công việc"}
          </button>
        </div>
        {error && <p className="text-sm text-red-600">{error}</p>}
      </form>

      <input
        type="text"
        value={searchInput}
        onChange={(e) => setSearchInput(e.target.value)}
        placeholder="Tìm kiếm theo tiêu đề hoặc mô tả..."
        className="mb-3 w-full rounded border border-gray-300 px-3 py-2 outline-none focus:border-blue-500"
      />

      <div className="mb-3 flex flex-wrap items-center gap-2">
        <span className="text-sm text-gray-500">Lọc:</span>
        <select
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value as TaskStatus | "")}
          className="rounded border border-gray-300 px-2 py-1 text-sm"
        >
          <option value="">Tất cả trạng thái</option>
          {TASK_STATUSES.map((s) => (
            <option key={s} value={s}>
              {STATUS_LABELS[s]}
            </option>
          ))}
        </select>
        <select
          value={filterPriority}
          onChange={(e) =>
            setFilterPriority(e.target.value as TaskPriority | "")
          }
          className="rounded border border-gray-300 px-2 py-1 text-sm"
        >
          <option value="">Tất cả độ ưu tiên</option>
          {TASK_PRIORITIES.map((p) => (
            <option key={p} value={p}>
              Ưu tiên: {PRIORITY_LABELS[p]}
            </option>
          ))}
        </select>
        {(filterStatus || filterPriority || searchInput) && (
          <button
            onClick={() => {
              setFilterStatus("");
              setFilterPriority("");
              setSearchInput("");
            }}
            className="text-sm text-blue-600 hover:underline"
          >
            Xóa bộ lọc
          </button>
        )}
      </div>

      {loading ? (
        <p className="text-gray-500">Đang tải...</p>
      ) : tasks.length === 0 ? (
        <p className="text-gray-500">
          {filterStatus || filterPriority || search
            ? "Không có công việc nào khớp với tìm kiếm/bộ lọc."
            : "Chưa có công việc nào trong dự án này."}
        </p>
      ) : (
        <ul className="space-y-2">
          {tasks.map((task) => (
            <TaskListItem
              key={task.id}
              task={task}
              onUpdate={handleUpdate}
              onDelete={handleDelete}
            />
          ))}
        </ul>
      )}
    </div>
  );
}
