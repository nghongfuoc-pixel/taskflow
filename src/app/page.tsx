"use client";

import { FormEvent, useEffect, useState } from "react";
import { ProjectListItem } from "./_components/ProjectListItem";
import { TaskPanel } from "./_components/TaskPanel";

type Project = {
  id: string;
  name: string;
  createdAt: string;
  _count: { tasks: number };
};

export default function Home() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [newName, setNewName] = useState("");
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState("");
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(
    null
  );

  async function loadProjects() {
    setLoading(true);
    const res = await fetch("/api/projects");
    const data = await res.json();
    setProjects(data);
    setLoading(false);
  }

  useEffect(() => {
    loadProjects();
  }, []);

  async function handleCreate(e: FormEvent) {
    e.preventDefault();
    setError("");

    if (!newName.trim()) {
      setError("Tên dự án không được để trống");
      return;
    }

    setCreating(true);
    const res = await fetch("/api/projects", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: newName }),
    });
    setCreating(false);

    if (!res.ok) {
      const data = await res.json();
      setError(data.error ?? "Có lỗi xảy ra, vui lòng thử lại");
      return;
    }

    setNewName("");
    await loadProjects();
  }

  async function handleRename(id: string, name: string) {
    const res = await fetch(`/api/projects/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name }),
    });
    if (!res.ok) throw new Error("Không thể đổi tên dự án");
    await loadProjects();
  }

  async function handleDelete(id: string) {
    const res = await fetch(`/api/projects/${id}`, { method: "DELETE" });
    if (!res.ok) throw new Error("Không thể xóa dự án");
    if (selectedProjectId === id) setSelectedProjectId(null);
    await loadProjects();
  }

  const selectedProject = projects.find((p) => p.id === selectedProjectId);

  return (
    <main className="mx-auto w-full max-w-5xl flex-1 p-4 sm:p-6">
      <h1 className="mb-6 text-2xl font-bold">Quản lý công việc</h1>

      <div className="grid gap-8 md:grid-cols-[320px_1fr]">
        <section>
          <form onSubmit={handleCreate} className="mb-2 flex gap-2">
            <input
              type="text"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="Tên dự án mới..."
              className="flex-1 rounded border border-gray-300 px-3 py-2 outline-none focus:border-blue-500"
            />
            <button
              type="submit"
              disabled={creating}
              className="rounded bg-blue-600 px-4 py-2 font-medium text-white transition-colors hover:bg-blue-700 disabled:opacity-50"
            >
              {creating ? "Đang tạo..." : "Tạo dự án"}
            </button>
          </form>
          {error && <p className="mb-4 text-sm text-red-600">{error}</p>}

          <h2 className="mb-3 mt-6 text-lg font-semibold">Danh sách dự án</h2>

          {loading ? (
            <p className="text-gray-500">Đang tải...</p>
          ) : projects.length === 0 ? (
            <p className="text-gray-500">
              Chưa có dự án nào. Hãy tạo dự án đầu tiên ở trên!
            </p>
          ) : (
            <ul className="space-y-2">
              {projects.map((project) => (
                <ProjectListItem
                  key={project.id}
                  project={project}
                  selected={project.id === selectedProjectId}
                  onSelect={setSelectedProjectId}
                  onRename={handleRename}
                  onDelete={handleDelete}
                />
              ))}
            </ul>
          )}
        </section>

        <section>
          {selectedProject ? (
            <TaskPanel
              projectId={selectedProject.id}
              projectName={selectedProject.name}
            />
          ) : (
            <p className="text-gray-500">
              Chọn một dự án ở bên trái để xem danh sách công việc.
            </p>
          )}
        </section>
      </div>
    </main>
  );
}
