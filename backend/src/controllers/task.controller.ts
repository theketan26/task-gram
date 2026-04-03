import type { Request, Response, NextFunction } from "express";
import { taskQuerySchema, createTaskSchema, updateTaskSchema } from "../validators/task.validator";
import {
  listTasks,
  getTask,
  createTask,
  updateTask,
  deleteTask,
  toggleTaskStatus,
} from "../services/task.service";

// ─── Helpers ─────────────────────────────────────────────────────────────────

function requireUserId(req: Request): string {
  const userId = req.user?.sub;
  if (!userId) throw Object.assign(new Error("Unauthorized"), { code: "UNAUTHORIZED" });
  return userId;
}

// ─── Handlers ────────────────────────────────────────────────────────────────

export async function getTasks(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const userId = requireUserId(req);
    const query = taskQuerySchema.parse(req.query);
    const result = await listTasks(userId, query);
    res.status(200).json(result);
  } catch (err) {
    next(err);
  }
}

export async function getTaskById(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const userId = requireUserId(req);
    const task = await getTask(req.params["id"] as string, userId);
    res.status(200).json({ data: task });
  } catch (err) {
    next(err);
  }
}

export async function createNewTask(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const userId = requireUserId(req);
    const input = createTaskSchema.parse(req.body);
    const task = await createTask(userId, input);
    res.status(201).json({ data: task });
  } catch (err) {
    next(err);
  }
}

export async function updateExistingTask(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const userId = requireUserId(req);
    const input = updateTaskSchema.parse(req.body);
    const task = await updateTask(req.params["id"] as string, userId, input);
    res.status(200).json({ data: task });
  } catch (err) {
    next(err);
  }
}

export async function deleteExistingTask(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const userId = requireUserId(req);
    await deleteTask(req.params["id"] as string, userId);
    res.status(204).send();
  } catch (err) {
    next(err);
  }
}

export async function toggleTask(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const userId = requireUserId(req);
    const task = await toggleTaskStatus(req.params["id"] as string, userId);
    res.status(200).json({ data: task });
  } catch (err) {
    next(err);
  }
}
