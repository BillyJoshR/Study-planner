interface Props {
  search: string;
  status: string;
  onSearch: (v: string) => void;
  onStatus: (v: string) => void;
}

export default function TaskFilter({ search, status, onSearch, onStatus }: Props) {
  return (
    <div className="filters">
      <div className="field">
        <label htmlFor="search">Search by title or subject</label>
        <input
          id="search"
          type="search"
          value={search}
          onChange={(e) => onSearch(e.target.value)}
        />
      </div>
      <div className="field">
        <label htmlFor="status">Show</label>
        <select id="status" value={status} onChange={(e) => onStatus(e.target.value)}>
          <option value="all">All tasks</option>
          <option value="todo">To do</option>
          <option value="done">Completed</option>
          <option value="overdue">Overdue</option>
        </select>
      </div>
    </div>
  );
}
