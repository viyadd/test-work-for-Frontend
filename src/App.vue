<template>
  <v-app>
    <v-app-bar color="white" density="compact">
      <img
        class="logo ml-12 mr-4"
        src="/logo.svg"
        alt="Логотип"
      />
      <v-app-bar-title>Управление задачами</v-app-bar-title>
    </v-app-bar>

    <v-main>
      <v-container fluid>
        <v-row>
          <v-col cols="12" md="8">
            <v-container>
              <v-row>
                <v-col cols="12">
                  <h1 class="text-h4 mb-4">Мои задачи</h1>

                  <div class="filter-section mb-4">
                    <v-btn
                      @click="currentFilter = 'all'"
                      :class="{ 'bg-primary': currentFilter === 'all' }"
                      variant="tonal"
                      class="mr-2"
                    >
                      Все ({{ taskStore.totalCount }})
                    </v-btn>
                    <v-btn
                      @click="currentFilter = 'active'"
                      :class="{ 'bg-primary': currentFilter === 'active' }"
                      variant="tonal"
                      class="mr-2"
                    >
                      Активные ({{ taskStore.activeCount }})
                    </v-btn>
                    <v-btn
                      @click="currentFilter = 'completed'"
                      :class="{ 'bg-primary': currentFilter === 'completed' }"
                      variant="tonal"
                      class="mr-2"
                    >
                      Завершенные ({{ taskStore.completedCount }})
                    </v-btn>
                  </div>

                  <v-form @submit.prevent="handleAddTask" class="mb-6">
                    <v-text-field
                      v-model="newTaskTitle"
                      label="Новая задача"
                      :rules="[(value: any) => !!value || 'Введите текст задачи']"
                      variant="outlined"
                      density="comfortable"
                    />
                    <v-btn type="submit" color="primary" class="mt-2">Добавить</v-btn>
                  </v-form>

                  <v-list lines="two" class="elevation-1 rounded">
                    <v-list-item v-for="task in filteredTasks" :key="task.id">
                      <template v-slot:prepend>
                        <v-checkbox
                          :model-value="task.completed"
                          @update:model-value="taskStore.toggleTask(task.id)"
                          density="comfortable"
                        />
                      </template>

                      <v-list-item-title
                        :class="{ 'text-decoration-line-through text-grey': task.completed }"
                        class="font-weight-medium"
                      >
                        {{ task.title }}
                      </v-list-item-title>

                      <v-list-item-subtitle>
                        Создано: {{ formatDateTime(task.createdAt) }}
                        | Обновлено: {{ formatDateTime(task.updatedAt) }}
                        <span v-if="task.completed">
                          | Завершено: {{ formatDateTime(task.completedAt) }}
                        </span>
                      </v-list-item-subtitle>

                      <template v-slot:append>
                        <div v-if="taskStore.pendingDeletions.has(task.id)" class="deletion-pending">
                          <v-chip color="error" size="small" class="mr-2">
                            Удаление через {{ taskStore.deletionTimers[task.id]?.timeLeft || 10 }}
                          </v-chip>
                          <v-btn
                            @click="taskStore.cancelDeletion(task.id)"
                            variant="text"
                            color="warning"
                            size="small"
                          >
                            Отмена
                          </v-btn>
                        </div>
                        <v-btn
                          v-else
                          icon
                          @click="taskStore.startDeletion(task.id)"
                          variant="text"
                          color="error"
                          size="small"
                        >
                          <v-icon>mdi-delete</v-icon>
                        </v-btn>
                      </template>
                    </v-list-item>
                  </v-list>

                  <v-card class="mt-6">
                    <v-card-title>Общая статистика</v-card-title>
                    <v-card-text>
                      <p>Всего задач: **{{ taskStore.totalCount }}**</p>
                      <p>Активных: **{{ taskStore.activeCount }}**</p>
                      <p>Завершенных: **{{ taskStore.completedCount }}**</p>
                      <p>Процент завершения: **{{ taskStore.completionPercentage }}%**</p>
                    </v-card-text>
                  </v-card>
                </v-col>
              </v-row>
            </v-container>
          </v-col>

          <v-col cols="12" md="4">
            <h2 class="text-h5 mb-4">Лента активности</h2>

            <v-list lines="one" class="elevation-1 rounded">
              <v-list-item
                v-for="log in taskStore.activityLog"
                :key="log.id"
                :title="`Задача: ${log.taskTitle}`"
                :subtitle="`${formatDateTime(log.timestamp)} — ${getLogDetails(log.action).text}`"
              >
                <template v-slot:prepend>
                  <v-icon :color="getLogDetails(log.action).color">{{ getLogDetails(log.action).icon }}</v-icon>
                </template>
              </v-list-item>

              <v-list-item v-if="!taskStore.activityLog || taskStore.activityLog.length === 0">
                <v-list-item-title>Нет активности</v-list-item-title>
              </v-list-item>
            </v-list>
          </v-col>
        </v-row>
      </v-container>
    </v-main>
  </v-app>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue';
import { useTaskStore } from '@/stores/taskStore';
import { useFormatters } from '@/composables/useFormatters';
import type { TaskInterface } from '@/types/task.interface';

const taskStore = useTaskStore();
const { formatDateTime, getLogDetails } = useFormatters();

const newTaskTitle = ref('');
const currentFilter = ref<'all' | 'active' | 'completed'>('all');

const filteredTasks = computed<TaskInterface[]>(() => {
  switch (currentFilter.value) {
    case 'active':
      return taskStore.tasks.filter(t => !t.completed);
    case 'completed':
      return taskStore.tasks.filter(t => t.completed);
    default:
      return taskStore.tasks;
  }
});

const handleAddTask = () => {
  taskStore.addTask(newTaskTitle.value);
  newTaskTitle.value = '';
};

const handleKeyPress = () => {
  // console.log('Key pressed') // Убран неиспользуемый код
};
const handleResize = () => {
  // console.log('Resize event') // Убран неиспользуемый код
};

window.addEventListener('keypress', handleKeyPress);
window.addEventListener('resize', handleResize);

onUnmounted(() => {
  window.removeEventListener('keypress', handleKeyPress);
  window.removeEventListener('resize', handleResize);
});

onMounted(() => {
  taskStore.loadInitialTasks();
});
</script>

<style scoped>
.logo {
  width: 50px;
  height: 50px;
}

.filter-section {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}

.deletion-pending {
  display: flex;
  align-items: center;
}

.text-decoration-line-through {
  text-decoration: line-through;
}

@media (max-width: 960px) {
  .filter-section {
    flex-direction: column;
    align-items: flex-start;
  }

  .filter-section button {
    width: 100%;
    margin-bottom: 8px;
  }
}
</style>
