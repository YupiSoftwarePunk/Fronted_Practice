export const Sorting = ({ sortBy = "default", onChangeSort }) => {
  const handleSelect = (event, nextSort) => {
    event.preventDefault();
    if (onChangeSort) {
      onChangeSort(nextSort);
    }
  };

  return (
    <section className="board container">
      <div className="board__sort-list">
        <a
          href="#"
          className={`board__sort-item ${
            sortBy === "default" ? "board__sort-item--active" : ""
          }`}
          onClick={(e) => handleSelect(e, "default")}
        >
          SORT BY DEFAULT
        </a>
        <a
          href="#"
          className={`board__sort-item ${
            sortBy === "date_asc" ? "board__sort-item--active" : ""
          }`}
          onClick={(e) => handleSelect(e, "date_asc")}
        >
          SORT BY DATE up
        </a>
        <a
          href="#"
          className={`board__sort-item ${
            sortBy === "date_desc" ? "board__sort-item--active" : ""
          }`}
          onClick={(e) => handleSelect(e, "date_desc")}
        >
          SORT BY DATE down
        </a>
      </div>
    </section>
  );
};