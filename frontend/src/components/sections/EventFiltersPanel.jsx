import { FiRefreshCw, FiSearch } from "react-icons/fi";

const categories = ["Technical Fest", "Workshop", "Seminar", "Colloquium", "Hackathon", "Demo Day", "Talk", "Expo"];

function EventFiltersPanel({ filters, onChange, onReset }) {
  return (
    <div className="glass-panel rounded-2xl p-4">
      <div className="grid gap-4 lg:grid-cols-[1.4fr_0.9fr_0.9fr_0.8fr_0.8fr_0.8fr_auto]">
        <label>
          <span className="form-label">Search</span>
          <div className="relative">
            <FiSearch className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted" />
            <input className="form-field pl-11" name="search" onChange={onChange} placeholder="Title or description" value={filters.search} />
          </div>
        </label>
        <label>
          <span className="form-label">Venue</span>
          <input className="form-field" name="venue" onChange={onChange} placeholder="Seminar Hall" value={filters.venue} />
        </label>
        <label>
          <span className="form-label">Category</span>
          <select className="form-field" name="category" onChange={onChange} value={filters.category}>
            <option value="">All</option>
            {categories.map((category) => (
              <option className="bg-surface" key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
        </label>
        <label>
          <span className="form-label">From</span>
          <input className="form-field" name="dateFrom" onChange={onChange} type="date" value={filters.dateFrom} />
        </label>
        <label>
          <span className="form-label">To</span>
          <input className="form-field" name="dateTo" onChange={onChange} type="date" value={filters.dateTo} />
        </label>
        <label>
          <span className="form-label">Sort</span>
          <select className="form-field" name="sortBy" onChange={onChange} value={filters.sortBy}>
            <option className="bg-surface" value="date">Date</option>
            <option className="bg-surface" value="title">Title</option>
            <option className="bg-surface" value="venue">Venue</option>
            <option className="bg-surface" value="seats">Seats</option>
          </select>
        </label>
        <div className="flex items-end">
          <button className="secondary-button w-full px-4" onClick={onReset} type="button">
            <FiRefreshCw />
            Reset
          </button>
        </div>
      </div>
    </div>
  );
}

export default EventFiltersPanel;
