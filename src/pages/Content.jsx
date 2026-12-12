import { Plus, Trash2 } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';

import ContentDetailsModal from '../components/my-content/ContentDetailsModal';
import ContentFilters from '../components/my-content/ContentFilters';
import ContentTable from '../components/my-content/ContentTable';

import { CONTENT_STATUSES } from '../constants/constants';
import {
  deleteContent,
  getAllContent,
  updateContent,
} from '../services/idea.service';
import './Content.css';

function Content() {
  const navigate = useNavigate();
  const [content, setContent] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeStatus, setActiveStatus] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [platformFilter, setPlatformFilter] = useState('all');
  const [sortBy, setSortBy] = useState('newest');

  const [selectedIds, setSelectedIds] = useState([]);
  const [selectedContent, setSelectedContent] = useState(null);

  // Filter and sort content
  const filteredContent = useMemo(() => {
    let result = [...content];

    // Status filter
    if (activeStatus !== 'all') {
      result = result.filter(
        (item) => item.status.toLowerCase() === activeStatus,
      );
    }

    // Search filter
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();

      result = result.filter(
        (item) =>
          item.title?.toLowerCase().includes(query) ||
          item.ideaTitle?.toLowerCase().includes(query),
      );
    }

    // Platform filter
    if (platformFilter !== 'all') {
      result = result.filter(
        (item) => item.platform.toLowerCase() === platformFilter,
      );
    }

    // Sorting
    result.sort((a, b) => {
      if (sortBy === 'newest') {
        return new Date(b.createdAt) - new Date(a.createdAt);
      }

      if (sortBy === 'oldest') {
        return new Date(a.createdAt) - new Date(b.createdAt);
      }

      if (sortBy === 'most-views') {
        return b.views - a.views;
      }

      if (sortBy === 'least-views') {
        return a.views - b.views;
      }

      return 0;
    });

    return result;
  }, [content, activeStatus, searchQuery, platformFilter, sortBy]);

  // Count content by status
  const statusCounts = useMemo(
    () => ({
      all: content.length,
      draft: content.filter(
        (item) => item.status === CONTENT_STATUSES.DRAFT.value,
      ).length,
      scheduled: content.filter(
        (item) => item.status === CONTENT_STATUSES.SCHEDULED.value,
      ).length,
      published: content.filter(
        (item) => item.status === CONTENT_STATUSES.PUBLISHED.value,
      ).length,
      failed: content.filter(
        (item) => item.status === CONTENT_STATUSES.FAILED.value,
      ).length,
    }),
    [content],
  );

  // Select or deselect one row
  function handleSelectOne(id) {
    setSelectedIds((prev) =>
      prev.includes(id)
        ? prev.filter((itemId) => itemId !== id)
        : [...prev, id],
    );
  }

  // Select or deselect all visible rows
  function handleSelectAll() {
    const visibleIds = filteredContent.map((item) => item.id);

    const allSelected = visibleIds.every((id) => selectedIds.includes(id));

    if (allSelected) {
      setSelectedIds((prev) => prev.filter((id) => !visibleIds.includes(id)));
    } else {
      setSelectedIds((prev) => [...new Set([...prev, ...visibleIds])]);
    }
  }

  // Delete one content item
  async function handleDelete(id) {
    const confirmed = window.confirm(
      'Are you sure you want to delete this idea? This action cannot be undone.',
    );

    if (!confirmed) return;
    try {
      await deleteContent(id);
      setContent((prev) => prev.filter((item) => item.id !== id));
      setSelectedIds((prev) => prev.filter((itemId) => itemId !== id));
    } catch (error) {
      console.error('Error deleting content:', error);
    } finally {
      setSelectedContent(null);
    }
  }

  // Update content item
  async function handleUpdateContent(id, updatedData) {
    try {
      const updatedContent = await updateContent(id, updatedData);
      setContent((prev) =>
        prev.map((item) =>
          item.id === id ? { ...item, ...updatedContent } : item,
        ),
      );
    } catch (error) {
      console.error('Error updating content:', error);
    } finally {
      setSelectedContent(null);
    }
  }

  // Delete selected content
  function handleBulkDelete() {
    setContent((prev) => prev.filter((item) => !selectedIds.includes(item.id)));

    setSelectedIds([]);
  }

  useEffect(() => {
    const fetchContent = async () => {
      try {
        setLoading(true);
        setError('');
        const data = await getAllContent();
        console.log('Fetched content:', data);

        setContent(data);
      } catch (error) {
        setError(error.message || 'Failed to fetch content');
      } finally {
        setLoading(false);
      }
    };

    fetchContent();
  }, []);
  if (loading) {
    return (
      <div className='my-content-page'>
        {/* Header */}
        <div className='my-content-header'>
          <div>
            <div className='content-skeleton skeleton-heading' />
            <div className='content-skeleton skeleton-subheading' />
          </div>

          <div className='content-skeleton skeleton-create-btn' />
        </div>

        <div className='my-content-container'>
          {/* Status filters */}
          <div className='content-skeleton-statuses'>
            {Array.from({ length: 5 }).map((_, index) => (
              <div
                className='content-skeleton skeleton-status-tab'
                key={index}
              />
            ))}
          </div>

          {/* Search and filters */}
          <div className='content-skeleton-toolbar'>
            <div className='content-skeleton skeleton-search-input' />
            <div className='content-skeleton skeleton-filter' />
            <div className='content-skeleton skeleton-filter' />
          </div>

          {/* Content table */}
          <div className='content-skeleton-table'>
            {/* Table header */}
            <div className='content-skeleton-table-header'>
              {Array.from({ length: 6 }).map((_, index) => (
                <div
                  className='content-skeleton skeleton-table-heading'
                  key={index}
                />
              ))}
            </div>

            {/* Table rows */}
            {Array.from({ length: 5 }).map((_, index) => (
              <div
                className='content-skeleton-table-row'
                key={index}>
                <div className='content-skeleton skeleton-checkbox' />

                <div className='skeleton-content-info'>
                  <div className='content-skeleton skeleton-thumbnail' />
                  <div className='skeleton-content-text'>
                    <div className='content-skeleton skeleton-row-title' />
                    <div className='content-skeleton skeleton-row-subtitle' />
                  </div>
                </div>

                <div className='content-skeleton skeleton-platform' />
                <div className='content-skeleton skeleton-row-status' />
                <div className='content-skeleton skeleton-row-date' />
                <div className='content-skeleton skeleton-row-actions' />
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div>
        <p>{error}</p>
      </div>
    );
  }
  return (
    <div className='my-content-page'>
      <div className='my-content-header'>
        <div>
          <h1>My Content</h1>
          <p>Manage all your Reels in one place.</p>
        </div>

        <button
          className='create-content-btn'
          onClick={() => navigate('/create')}>
          <Plus size={18} />
          Create Content
        </button>
      </div>

      <div className='my-content-container'>
        <ContentFilters
          activeStatus={activeStatus}
          setActiveStatus={setActiveStatus}
          statusCounts={statusCounts}
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
          platformFilter={platformFilter}
          setPlatformFilter={setPlatformFilter}
          sortBy={sortBy}
          setSortBy={setSortBy}
        />

        {selectedIds.length > 0 && (
          <div className='bulk-actions'>
            <span>{selectedIds.length} item(s) selected</span>

            <button onClick={handleBulkDelete}>
              <Trash2 size={16} />
              Delete selected
            </button>
          </div>
        )}

        <ContentTable
          content={filteredContent}
          selectedIds={selectedIds}
          onSelectOne={handleSelectOne}
          onSelectAll={handleSelectAll}
          onRowClick={setSelectedContent}
          onDelete={handleDelete}
        />
      </div>

      {selectedContent && (
        <ContentDetailsModal
          content={selectedContent}
          onClose={() => setSelectedContent(null)}
          onDelete={handleDelete}
          onSave={handleUpdateContent}
        />
      )}
    </div>
  );
}

export default Content;
