import { Search, SlidersHorizontal } from 'lucide-react';

const statusOptions = [
  { label: 'All', value: 'all' },
  { label: 'Drafts', value: 'draft' },
  { label: 'Scheduled', value: 'scheduled' },
  { label: 'Published', value: 'published' },
  { label: 'Failed', value: 'failed' },
];

function ContentFilters({
  activeStatus,
  setActiveStatus,
  statusCounts,
  searchQuery,
  setSearchQuery,
  platformFilter,
  setPlatformFilter,
  sortBy,
  setSortBy,
}) {
  return (
    <div className='content-filters'>
      <div className='content-status-tabs'>
        {statusOptions.map((option) => (
          <button
            key={option.value}
            className={`status-tab ${
              activeStatus === option.value ? 'active' : ''
            }`}
            onClick={() => setActiveStatus(option.value)}>
            {option.label}

            <span>{statusCounts[option.value]}</span>
          </button>
        ))}
      </div>

      <div className='content-filter-controls'>
        <div className='content-search'>
          <Search size={18} />

          <input
            type='text'
            placeholder='Search content...'
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        <div className='filter-select'>
          <SlidersHorizontal size={17} />

          <select
            value={platformFilter}
            onChange={(e) => setPlatformFilter(e.target.value)}>
            <option value='all'>All platforms</option>
            <option value='youtube'>YouTube</option>
            <option value='instagram'>Instagram</option>
            <option value='facebook'>Facebook</option>
          </select>
        </div>

        <select
          className='sort-select'
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}>
          <option value='newest'>Newest first</option>
          <option value='oldest'>Oldest first</option>
          <option value='most-views'>Most views</option>
          <option value='least-views'>Least views</option>
        </select>
      </div>
    </div>
  );
}

export default ContentFilters;
