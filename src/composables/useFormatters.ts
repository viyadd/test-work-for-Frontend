// src/composables/useFormatters.ts
import type { ActivityLogItem } from "@/types/task.interface";

/**
 * Composable, предоставляющий общие функции форматирования.
 * Решает проблему дублирования formatDate и formatTaskDate.
 */
export function useFormatters() {
  /**
   * Форматирует объект Date в строку в формате ДД.ММ.ГГГГ ЧЧ:ММ.
   * @param date - Объект Date или null.
   * @returns Отформатированная строка или '—'.
   */
  const formatDateTime = (date: Date | null | undefined): string => {
    if (!date) return "—";
    return new Intl.DateTimeFormat("ru-RU", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date(date));
  };

  /**
   * Получает иконку и цвет на основе действия в журнале.
   */
  const getLogDetails = (action: ActivityLogItem["action"]) => {
    switch (action) {
      case "added":
        return {
          icon: "mdi-plus-circle-outline",
          color: "success",
          text: "добавлена",
        };
      case "toggled_completed":
        return {
          icon: "mdi-check-circle",
          color: "primary",
          text: "завершена",
        };
      case "toggled_active":
        return {
          icon: "mdi-close-circle-outline",
          color: "warning",
          text: "возобновлена",
        };
      case "deleted":
        return { icon: "mdi-delete-forever", color: "error", text: "удалена" };
      default:
        return {
          icon: "mdi-information-outline",
          color: "grey",
          text: "изменена",
        };
    }
  };

  return { formatDateTime, getLogDetails };
}
