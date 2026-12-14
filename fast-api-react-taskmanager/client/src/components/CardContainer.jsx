import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useTasks, useTasksPaginated } from "../api/tasks";
import { Card } from "./Card";
import { LoadButton } from "./LoadButton";
import { NewTaskCard } from "./NewTaskCard";

function getTaskId(task) {
  return task?.id ?? task?.task_id;
}

function isArchivedTask(task) {
  return Boolean(task?.is_archived ?? task?.archived);
}

function isFavoriteTask(task) {
  return Boolean(task?.is_favorite ?? task?.favorite);
}

function hasRepeatingDays(task) {
  if (task?.repeating_days && typeof task.repeating_days === "object") {
    return Object.values(task.repeating_days).some(Boolean);
  }
  return false;
}

function getTaskDateValue(task) {
  const raw = task.deadline || task.due_date || task.date;
  if (!raw) return null;
  const timestamp = new Date(raw).getTime();
  return Number.isNaN(timestamp) ? null : timestamp;
}

function isOverdueTask(task) {
  if (typeof task.is_overdue === "boolean") return task.is_overdue;
  if (typeof task.overdue === "boolean") return task.overdue;

  const raw = task.deadline || task.due_date || task.date;
  if (!raw) return false;

  const parsed = new Date(raw);
  if (Number.isNaN(parsed.getTime())) return false;

  const isDateOnly = /^\d{4}-\d{2}-\d{2}$/.test(String(raw).trim());
  const deadlineTime = isDateOnly
    ? new Date(
        parsed.getFullYear(),
        parsed.getMonth(),
        parsed.getDate(),
        23,
        59,
        59,
        999
      ).getTime()
    : parsed.getTime();

  return deadlineTime < Date.now();
}

function isTodayTask(task) {
  const raw = task.deadline || task.due_date || task.date;
  if (!raw) return false;
  const parsed = new Date(raw);
  if (Number.isNaN(parsed.getTime())) return false;

  const now = new Date();
  return (
    parsed.getFullYear() === now.getFullYear() &&
    parsed.getMonth() === now.getMonth() &&
    parsed.getDate() === now.getDate()
  );
}

function applyFilter(tasks, activeFilter) {
  if (activeFilter === "archive") {
    return tasks.filter((task) => isArchivedTask(task));
  }

  if (activeFilter === "favorites") {
    return tasks.filter((task) => isFavoriteTask(task));
  }

  const activeTasks = tasks.filter((task) => !isArchivedTask(task));

  switch (activeFilter) {
    case "overdue":
      return activeTasks.filter((task) => isOverdueTask(task));
    case "today":
      return activeTasks.filter((task) => isTodayTask(task));
    case "repeating":
      return activeTasks.filter((task) =>
        Boolean(task.is_repeating || task.repeating || hasRepeatingDays(task))
      );
    case "all":
    default:
      return activeTasks;
  }
}

function applySort(tasks, sortBy) {
  if (sortBy === "default") return tasks;

  const sorted = [...tasks];
  sorted.sort((a, b) => {
    const timeA = getTaskDateValue(a);
    const timeB = getTaskDateValue(b);

    if (timeA === null && timeB === null) return 0;
    if (timeA === null) return 1;
    if (timeB === null) return -1;

    return sortBy === "date_asc" ? timeA - timeB : timeB - timeA;
  });

  return sorted;
}

export const CardContainer = ({
  filters = {},
  sortBy = "default",
  onTotalCountChange,
  onArchiveCountChange,
  onFavoritesCountChange,
  isCreating = false,
  onCloseCreating,
}) => {
  const {
    tasks,
    error,
    isLoading,
    isValidating,
    hasMore,
    loadRest,
  } = useTasksPaginated(
    {},
    {
      limitParam: "limit",
      offsetParam: "offset",
      pageSize: 8,
    }
  );

  const { data: allTasksSummary } = useTasks({ limit: 1000 });

  const [taskOverrides, setTaskOverrides] = useState({});
  const [deletedIds, setDeletedIds] = useState({});

  const prevCountsRef = useRef({
    active: null,
    archived: null,
    favorites: null,
  });

  const mergeWithOverrides = useCallback(
    (list) => {
      if (!Array.isArray(list)) return [];
      return list
        .filter((task) => !deletedIds[String(getTaskId(task))])
        .map((task) => {
          const id = String(getTaskId(task));
          return taskOverrides[id] ? { ...task, ...taskOverrides[id] } : task;
        });
    },
    [taskOverrides, deletedIds]
  );

  const mergedPaginatedTasks = useMemo(
    () => mergeWithOverrides(tasks),
    [mergeWithOverrides, tasks]
  );

  const mergedAllTasks = useMemo(() => {
    if (Array.isArray(allTasksSummary)) {
      return mergeWithOverrides(allTasksSummary);
    }
    return mergedPaginatedTasks;
  }, [allTasksSummary, mergeWithOverrides, mergedPaginatedTasks]);

  const activeCount = useMemo(
    () => mergedAllTasks.filter((task) => !isArchivedTask(task)).length,
    [mergedAllTasks]
  );

  const archivedCount = useMemo(
    () => mergedAllTasks.filter((task) => isArchivedTask(task)).length,
    [mergedAllTasks]
  );

  const favoritesCount = useMemo(
    () => mergedAllTasks.filter((task) => isFavoriteTask(task)).length,
    [mergedAllTasks]
  );

  useEffect(() => {
    if (
      prevCountsRef.current.active !== activeCount &&
      typeof onTotalCountChange === "function"
    ) {
      prevCountsRef.current.active = activeCount;
      onTotalCountChange(activeCount);
    }

    if (
      prevCountsRef.current.archived !== archivedCount &&
      typeof onArchiveCountChange === "function"
    ) {
      prevCountsRef.current.archived = archivedCount;
      onArchiveCountChange(archivedCount);
    }

    if (
      prevCountsRef.current.favorites !== favoritesCount &&
      typeof onFavoritesCountChange === "function"
    ) {
      prevCountsRef.current.favorites = favoritesCount;
      onFavoritesCountChange(favoritesCount);
    }
  }, [
    activeCount,
    archivedCount,
    favoritesCount,
    onTotalCountChange,
    onArchiveCountChange,
    onFavoritesCountChange,
  ]);

  const handleTaskUpdated = useCallback((updatedTask) => {
    const id = getTaskId(updatedTask);
    if (id === undefined || id === null) return;
    setTaskOverrides((prev) => ({
      ...prev,
      [String(id)]: updatedTask,
    }));
  }, []);

  const handleTaskDeleted = useCallback((taskId) => {
    if (taskId === undefined || taskId === null) return;
    setDeletedIds((prev) => ({
      ...prev,
      [String(taskId)]: true,
    }));
  }, []);

  const activeFilter = filters.filter || "all";

  const sourceTasks =
    activeFilter === "all" ? mergedPaginatedTasks : mergedAllTasks;

  const visibleTasks = useMemo(() => {
    const filtered = applyFilter(sourceTasks, activeFilter);
    return applySort(filtered, sortBy);
  }, [sourceTasks, activeFilter, sortBy]);

  if (isLoading) {
    return (
      <div className="board__tasks container">
        <p>Загрузка задач...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="board__tasks container">
        <p>Ошибка при загрузке задач: {error.message}</p>
      </div>
    );
  }

  return (
    <>
      <div className="board__tasks container">
        {Boolean(isCreating) && (
          <NewTaskCard
            onCancel={onCloseCreating}
            onCreated={onCloseCreating}
          />
        )}

        {visibleTasks.length > 0 ? (
          visibleTasks.map((task) => {
            const id = getTaskId(task);
            return (
              <Card
                key={id}
                task={task}
                onTaskUpdated={handleTaskUpdated}
                onTaskDeleted={handleTaskDeleted}
              />
            );
          })
        ) : (
          !isCreating && <p className="board__no-tasks">Задачи не найдены</p>
        )}
      </div>

      {activeFilter === "all" && (
        <LoadButton
          hasMore={hasMore}
          onLoadMore={loadRest}
          disabled={isValidating}
        >
          Загрузить ещё
        </LoadButton>
      )}
    </>
  );
};