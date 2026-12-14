import { useEffect, useMemo } from "react";
import { useTasks, useTasksPaginated } from "../api/tasks";
import { Card } from "./Card";
import { LoadButton } from "./LoadButton";
import { NewTaskCard } from "./NewTaskCard";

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
  switch (activeFilter) {
    case "overdue":
      return tasks.filter((task) => isOverdueTask(task));
    case "today":
      return tasks.filter((task) => isTodayTask(task));
    case "favorites":
      return tasks.filter((task) => Boolean(task.is_favorite || task.favorite));
    case "repeating":
      return tasks.filter((task) => Boolean(task.is_repeating || task.repeating));
    case "archive":
      return tasks.filter((task) => Boolean(task.is_archived || task.archived));
    case "all":
    default:
      return tasks;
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

  useEffect(() => {
    if (typeof onTotalCountChange !== "function") return;
    if (Array.isArray(allTasksSummary)) {
      onTotalCountChange(allTasksSummary.length);
    } else if (!hasMore) {
      onTotalCountChange(tasks.length);
    }
  }, [allTasksSummary, hasMore, tasks.length, onTotalCountChange]);

  const activeFilter = filters.filter || "all";

  const visibleTasks = useMemo(() => {
    const filtered = applyFilter(tasks, activeFilter);
    return applySort(filtered, sortBy);
  }, [tasks, activeFilter, sortBy]);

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
            const id = task.id ?? task.task_id;
            return <Card key={id} task={task} />;
          })
        ) : (
          !isCreating && <p className="board__no-tasks">Задачи не найдены</p>
        )}
      </div>

      <LoadButton
        hasMore={hasMore}
        onLoadMore={loadRest}
        disabled={isValidating}
      >
        Загрузить ещё
      </LoadButton>
    </>
  );
};