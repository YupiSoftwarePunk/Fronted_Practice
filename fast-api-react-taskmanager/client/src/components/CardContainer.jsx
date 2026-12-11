import { useState } from "react";
import { useTasksPaginated } from "../api/tasks";
import { LoadButton } from "./LoadButton";

function getCardColorClass(color) {
  const allowedColors = ["black", "blue", "yellow", "pink", "red"];
  return allowedColors.includes(color) ? `card--${color}` : "";
}

export const CardContainer = ({ filters = {} }) => {
  const [isLoadingRest, setIsLoadingRest] = useState(false);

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

  const handleLoadMore = async () => {
    try {
      setIsLoadingRest(true);
      await loadRest();
    } finally {
      setIsLoadingRest(false);
    }
  };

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
      <div className="board__tasks">
        {tasks.map((task) => {
          const id = task.id ?? task.task_id;
          const colorClass = getCardColorClass(task.color);
          const isRepeating = Boolean(task.is_repeating || task.repeating);
          const isOverdue = Boolean(task.is_overdue);
          const isFavorite = Boolean(task.is_favorite || task.favorite);
          const isArchive = Boolean(task.is_archived || task.archived);
          const deadlineText = task.deadline || task.due_date || task.date;
          const taskText =
            task.text || task.title || task.description || "";

          const cardClasses = [
            "card",
            colorClass,
            isRepeating ? "card--repeat" : "",
            isOverdue ? "card--deadline" : "",
          ]
            .filter(Boolean)
            .join(" ");

          return (
            <article key={id} className={cardClasses}>
              <div className="card__form">
                <div className="card__inner">
                  <div className="card__control">
                    <button
                      type="button"
                      className="card__btn card__btn--edit"
                    >
                      edit
                    </button>
                    <button
                      type="button"
                      className={`card__btn card__btn--archive ${
                        isArchive ? "card__btn--disabled" : ""
                      }`}
                    >
                      archive
                    </button>
                    <button
                      type="button"
                      className={`card__btn card__btn--favorites ${
                        isFavorite ? "" : "card__btn--disabled"
                      }`}
                    >
                      favorites
                    </button>
                  </div>

                  <div className="card__color-bar">
                    <svg
                      className="card__color-bar-wave"
                      width="100%"
                      height="10"
                    >
                      <use xlinkHref="#wave"></use>
                    </svg>
                  </div>

                  <div className="card__textarea-wrap">
                    <p className="card__text">{taskText}</p>
                  </div>

                  <div className="card__settings">
                    <div className="card__details">
                      {deadlineText && (
                        <div className="card__dates">
                          <div className="card__date-deadline">
                            <p className="card__input-deadline-wrap">
                              <span className="card__date">{deadlineText}</span>
                            </p>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </article>
          );
        })}
      </div>

      {hasMore && (
        <button
          className="load-more"
          type="button"
          onClick={handleLoadMore}
          disabled={isValidating || isLoadingRest}
        >
          {isLoadingRest ? "Загрузить ещё..." : "Загрузить ещё"}
        </button>
      )}

      <LoadButton />
    </>
  );
};