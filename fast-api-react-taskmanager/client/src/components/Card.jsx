const ALLOWED_CARD_COLORS = ["black", "blue", "yellow", "pink", "red"];

const getCardColorClass = (color) => {
  return ALLOWED_CARD_COLORS.includes(color) ? `card--${color}` : "";
}

const formatDayAndMonth = (rawDate, locale = "ru-RU") => {
  if (!rawDate) return "";

  const date = new Date(rawDate);
  if (Number.isNaN(date.getTime())) {
    return String(rawDate);
  }

  return new Intl.DateTimeFormat(locale, {
    
    month: "long",
    day: "numeric",
  }).format(date);
}

export const Card = ({ task }) => {
  const colorClass = getCardColorClass(task.color);
  const isRepeating = Boolean(task.is_repeating || task.repeating);
  const isOverdue = Boolean(task.is_overdue);
  const isFavorite = Boolean(task.is_favorite || task.favorite);
  const isArchive = Boolean(task.is_archived || task.archived);
  const deadlineText = formatDayAndMonth(task.deadline || task.due_date || task.date);
  const taskText = task.text || task.title || task.description || "";

  const cardClasses = [
    "card",
    colorClass,
    isRepeating ? "card--repeat" : "",
    isOverdue ? "card--deadline" : "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <article className={cardClasses}>
      <div className="card__form">
        <div className="card__inner">
          <div className="card__control">
            <button type="button" className="card__btn card__btn--edit">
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
            <svg className="card__color-bar-wave" width="100%" height="10">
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
};