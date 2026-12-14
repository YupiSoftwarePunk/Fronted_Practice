import { useTasksPaginated } from "../api/tasks";
import { Card } from "./Card";
import { LoadButton } from "./LoadButton";

export const CardContainer = ({ filters = {} }) => {
  const {
    tasks,
    error,
    isLoading,
    isValidating,
    hasMore,
    loadRest,
  } = useTasksPaginated(filters, {
    limitParam: "limit",
    offsetParam: "offset",
    pageSize: 8,
  });

  if (isLoading) {
    return (
      <div className="board__tasks">
        <p>Загрузка задач...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="board__tasks">
        <p>Ошибка при загрузке задач: {error.message}</p>
      </div>
    );
  }

  return (
    <>
      <div className="board__tasks container">
        {tasks.map((task) => {
          const id = task.id ?? task.task_id;
          return <Card key={id} task={task} />;
        })}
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