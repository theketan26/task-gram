import { Router } from "express";
import { verifyToken } from "../middlewares/verifyToken";
import {
  getTasks,
  getTaskById,
  createNewTask,
  updateExistingTask,
  deleteExistingTask,
  toggleTask,
} from "../controllers/task.controller";

const router = Router();

// All task routes require a valid access token
router.use(verifyToken);

// GET    /tasks           – paginated, filterable, searchable list
router.get("/", getTasks);

// GET    /tasks/:id       – single task
router.get("/:id", getTaskById);

// POST   /tasks           – create task
router.post("/", createNewTask);

// PATCH  /tasks/:id       – partial update
router.patch("/:id", updateExistingTask);

// DELETE /tasks/:id       – remove task
router.delete("/:id", deleteExistingTask);

// PATCH  /tasks/:id/toggle – flip completed status
router.patch("/:id/toggle", toggleTask);

export default router;
