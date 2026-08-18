import { NextRequest, NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { TASK_STATUSES, TASK_PRIORITIES } from "@/lib/constants";

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const projectId = searchParams.get("projectId");
  const status = searchParams.get("status");
  const priority = searchParams.get("priority");
  const q = searchParams.get("q")?.trim();

  const where: Prisma.TaskWhereInput = {};
  if (projectId) where.projectId = projectId;
  if (status && TASK_STATUSES.includes(status as (typeof TASK_STATUSES)[number])) {
    where.status = status;
  }
  if (
    priority &&
    TASK_PRIORITIES.includes(priority as (typeof TASK_PRIORITIES)[number])
  ) {
    where.priority = priority;
  }
  if (q) {
    where.OR = [
      { title: { contains: q } },
      { description: { contains: q } },
    ];
  }

  const tasks = await prisma.task.findMany({
    where,
    orderBy: [{ priority: "desc" }, { dueDate: "asc" }, { createdAt: "desc" }],
  });

  return NextResponse.json(tasks);
}

export async function POST(request: NextRequest) {
  const body = await request.json();

  const projectId = typeof body.projectId === "string" ? body.projectId : "";
  const title = typeof body.title === "string" ? body.title.trim() : "";
  const description =
    typeof body.description === "string" ? body.description.trim() : null;
  const status = TASK_STATUSES.includes(body.status) ? body.status : "todo";
  const priority = TASK_PRIORITIES.includes(body.priority)
    ? body.priority
    : "medium";
  const dueDate = body.dueDate ? new Date(body.dueDate) : null;

  if (!projectId) {
    return NextResponse.json(
      { error: "Thiếu dự án cho công việc" },
      { status: 400 }
    );
  }

  if (!title) {
    return NextResponse.json(
      { error: "Tiêu đề công việc không được để trống" },
      { status: 400 }
    );
  }

  if (dueDate && Number.isNaN(dueDate.getTime())) {
    return NextResponse.json(
      { error: "Hạn chót không hợp lệ" },
      { status: 400 }
    );
  }

  const project = await prisma.project.findUnique({ where: { id: projectId } });
  if (!project) {
    return NextResponse.json(
      { error: "Không tìm thấy dự án" },
      { status: 404 }
    );
  }

  const task = await prisma.task.create({
    data: {
      projectId,
      title,
      description: description || null,
      status,
      priority,
      dueDate,
    },
  });

  return NextResponse.json(task, { status: 201 });
}
