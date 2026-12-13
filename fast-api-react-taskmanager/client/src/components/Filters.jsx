export const Filters = ({
  filters = {},
  onChangeFilters,
  totalCount = 0,
  overdueCount = 0,
  todayCount = 0,
  favoritesCount = 0,
  repeatingCount = 0,
  archiveCount = 0,
}) => {
  const activeFilter = filters.filter || "all";

  const handleChange = (value) => {
    if (onChangeFilters) {
      onChangeFilters({ ...filters, filter: value });
    }
  };

  return (
    <section className="main__filter filter container">
      <input
        type="radio"
        id="filter__all"
        className="filter__input visually-hidden"
        name="filter"
        checked={activeFilter === "all"}
        onChange={() => handleChange("all")}
      />
      <label htmlFor="filter__all" className="filter__label">
        All <span className="filter__all-count">{totalCount}</span>
      </label>

      <input
        type="radio"
        id="filter__overdue"
        className="filter__input visually-hidden"
        name="filter"
        checked={activeFilter === "overdue"}
        onChange={() => handleChange("overdue")}
      />
      <label htmlFor="filter__overdue" className="filter__label">
        Overdue <span className="filter__overdue-count">{overdueCount}</span>
      </label>

      <input
        type="radio"
        id="filter__today"
        className="filter__input visually-hidden"
        name="filter"
        checked={activeFilter === "today"}
        onChange={() => handleChange("today")}
      />
      <label htmlFor="filter__today" className="filter__label">
        Today <span className="filter__today-count">{todayCount}</span>
      </label>

      <input
        type="radio"
        id="filter__favorites"
        className="filter__input visually-hidden"
        name="filter"
        checked={activeFilter === "favorites"}
        onChange={() => handleChange("favorites")}
      />
      <label htmlFor="filter__favorites" className="filter__label">
        Favorites <span className="filter__favorites-count">{favoritesCount}</span>
      </label>

      <input
        type="radio"
        id="filter__repeating"
        className="filter__input visually-hidden"
        name="filter"
        checked={activeFilter === "repeating"}
        onChange={() => handleChange("repeating")}
      />
      <label htmlFor="filter__repeating" className="filter__label">
        Repeating <span className="filter__repeating-count">{repeatingCount}</span>
      </label>

      <input
        type="radio"
        id="filter__archive"
        className="filter__input visually-hidden"
        name="filter"
        checked={activeFilter === "archive"}
        onChange={() => handleChange("archive")}
      />
      <label htmlFor="filter__archive" className="filter__label">
        Archive <span className="filter__archive-count">{archiveCount}</span>
      </label>
    </section>
  );
};