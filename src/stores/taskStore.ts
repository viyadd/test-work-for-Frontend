// src/stores/taskStore.ts

import { defineStore } from "pinia";
import type { TaskInterface, ActivityLogItem } from "@/types/task.interface";
import { ref, computed } from "vue";

// Время отложенного удаления в секундах
const DELETION_TIMEOUT_SECONDS = 10;

/**
 * Pinia Store для управления списком задач и связанной логикой.
 */
export const useTaskStore = defineStore("taskStore", () => {
  // --- STATE ---
  const tasks = ref<TaskInterface[]>([]);
  const pendingDeletions = ref<Set<number>>(new Set());
  const deletionTimers = ref<
    Record<number, { timerId: number; timeLeft: number }>
  >({});
  const activityLog = ref<ActivityLogItem[]>([]);

  // --- GETTERS (Computed) ---

  // Кэшированные счетчики для повышения производительности
  const activeCount = computed(
    () => tasks.value.filter((t) => !t.completed).length,
  );
  const completedCount = computed(
    () => tasks.value.filter((t) => t.completed).length,
  );
  const totalCount = computed(() => tasks.value.length);

  const completionPercentage = computed(() => {
    if (totalCount.value === 0) return "0.0";
    return ((completedCount.value / totalCount.value) * 100).toFixed(1);
  });

  // --- ACTIONS (Методы для изменения состояния) ---

  /**
   * Добавляет новую задачу в список.
   * @param title - Заголовок новой задачи.
   */
  const addTask = (title: string) => {
    if (!title.trim()) return;

    const now = new Date();
    const newTask: TaskInterface = {
      id: Date.now(),
      title: title,
      completed: false,
      createdAt: now,
      updatedAt: now,
      completedAt: null,
    };

    tasks.value.push(newTask);
    logActivity(newTask.id, newTask.title, "added");
  };

  /**
   * Переключает статус выполнения задачи.
   * @param id - Идентификатор задачи.
   */
  const toggleTask = (id: number) => {
    const task = tasks.value.find((t) => t.id === id);
    if (task) {
      // Отменяем удаление, если оно было запланировано
      cancelDeletion(id);

      task.completed = !task.completed;
      task.updatedAt = new Date();
      task.completedAt = task.completed ? new Date() : null;

      const action = task.completed ? "toggled_completed" : "toggled_active";
      logActivity(task.id, task.title, action);
    }
  };

  /**
   * Начинает отложенное удаление задачи.
   * @param id - Идентификатор задачи.
   */
  const startDeletion = (id: number) => {
    pendingDeletions.value.add(id);

    // Очищаем существующий таймер, если он был
    if (deletionTimers.value[id]) {
      clearInterval(deletionTimers.value[id].timerId);
    }

    // Создаем новый таймер
    let timeLeft = DELETION_TIMEOUT_SECONDS;

    const timerId = window.setInterval(() => {
      timeLeft--;
      if (deletionTimers.value[id]) {
        deletionTimers.value[id].timeLeft = timeLeft;
      }

      if (timeLeft <= 0) {
        // Удаляем задачу и очищаем таймер
        const taskToDelete = tasks.value.find((t) => t.id === id);
        if (taskToDelete) {
          logActivity(taskToDelete.id, taskToDelete.title, "deleted");
        }

        tasks.value = tasks.value.filter((t) => t.id !== id);
        pendingDeletions.value.delete(id);

        const timer = deletionTimers.value[id];
        if (timer) {
          clearInterval(timer.timerId);
          delete deletionTimers.value[id];
        }
      }
    }, 1000);

    deletionTimers.value[id] = {
      timerId,
      timeLeft: DELETION_TIMEOUT_SECONDS,
    };
  };

  /**
   * Отменяет отложенное удаление задачи.
   * @param id - Идентификатор задачи.
   */
  const cancelDeletion = (id: number) => {
    pendingDeletions.value.delete(id);

    const timer = deletionTimers.value[id];
    if (timer) {
      clearInterval(timer.timerId);
      delete deletionTimers.value[id];
    }
  };

  /**
   * Загружает начальные (имитированные) данные.
   */
  const loadInitialTasks = async () => {
    // Удаляем неиспользуемые userTasks и loadUserTasks
    await new Promise((resolve) => setTimeout(resolve, 300));

    const initialTasks: TaskInterface[] = [
      {
        id: 1,
        title: "Изучить Vue 3 Composition API",
        completed: true,
        createdAt: new Date("2024-01-15T00:00:00"),
        updatedAt: new Date("2024-01-20T10:00:00"),
        completedAt: new Date("2024-01-20T10:00:00"),
      },
      {
        id: 2,
        title: "Написать тестовое задание",
        completed: false,
        createdAt: new Date("2024-02-01T00:00:00"),
        updatedAt: new Date("2024-02-01T00:00:00"),
        completedAt: null,
      },
      {
        id: 3,
        title: "Рефакторинг legacy кода",
        completed: false,
        createdAt: new Date("2024-02-10"),
        updatedAt: new Date("2024-02-10"),
        completedAt: null,
      },
      {
        id: 4,
        title: "Изучить Pinia и лучшие практики",
        completed: true,
        createdAt: new Date("2024-01-25"),
        updatedAt: new Date("2024-01-30"),
        completedAt: new Date("2024-01-30"),
      },
    ];
    tasks.value = initialTasks;
  };

  /**
   * Регистрирует событие в журнале активности.
   */
  const logActivity = (
    taskId: number,
    taskTitle: string,
    action: ActivityLogItem["action"],
  ) => {
    const logItem: ActivityLogItem = {
      id: Date.now() + Math.random(),
      taskId,
      taskTitle:
        taskTitle.length > 30 ? taskTitle.substring(0, 30) + "..." : taskTitle, // Сокращаем название
      action,
      timestamp: new Date(),
    };
    activityLog.value.unshift(logItem); // Добавляем в начало, чтобы новые были сверху
  };

  return {
    // State
    tasks,
    pendingDeletions,
    deletionTimers,
    activityLog,

    // Getters
    activeCount,
    completedCount,
    totalCount,
    completionPercentage,

    // Actions
    addTask,
    toggleTask,
    startDeletion,
    cancelDeletion,
    loadInitialTasks,
  };
});
