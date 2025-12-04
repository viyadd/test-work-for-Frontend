// src/types/task.interface.ts

/**
 * Интерфейс для задачи в приложении.
 */
export interface TaskInterface {
  id: number;
  title: string;
  completed: boolean;
  createdAt: Date;
  updatedAt: Date;
  completedAt: Date | null;
}

/**
 * Интерфейс для данных журнала активности (логирования изменений).
 */
export interface ActivityLogItem {
  id: number;
  taskId: number;
  taskTitle: string;
  action: "added" | "toggled_completed" | "toggled_active" | "deleted";
  timestamp: Date;
}
