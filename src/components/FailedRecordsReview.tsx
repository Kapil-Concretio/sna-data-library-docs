import React, { useState, useMemo } from 'react';

interface ErrorRecord {
  id: string;
  error: string;
  errorType: string;
  data: Record<string, string>;
}

interface ErrorPattern {
  pattern: string;
  category: string;
  severity: 'high' | 'medium' | 'low';
  resolution: string;
}

const errorPatterns: ErrorPattern[] = [
  {
    pattern: 'Foreign key external ID:.+not found',
    category: 'Missing Reference',
    severity: 'high',
    resolution: 'Import the missing parent record first, or verify the reference ID is correct',
  },
  {
    pattern: 'Required fields are missing',
    category: 'Data Quality',
    severity: 'medium',
    resolution: 'Add the required field value to source data before re-importing',
  },
  {
    pattern: 'duplicate value found',
    category: 'Duplicate',
    severity: 'low',
    resolution: 'Record already exists - this is expected for upsert operations',
  },
  {
    pattern: 'CIRCULAR_DEPENDENCY',
    category: 'Self-Reference',
    severity: 'low',
    resolution: 'Expected for self-lookup fields - these are handled in Phase 2',
  },
  {
    pattern: 'Invalid email address',
    category: 'Invalid Format',
    severity: 'medium',
    resolution: 'Fix the email format in source data or clear the field',
  },
];

function categorizeError(error: string): ErrorPattern | null {
  for (const pattern of errorPatterns) {
    if (new RegExp(pattern.pattern, 'i').test(error)) {
      return pattern;
    }
  }
  return null;
}

interface Props {
  records?: ErrorRecord[];
}

export default function FailedRecordsReview({ records = [] }: Props) {
  const [search, setSearch] = useState('');
  const [filterCategory, setFilterCategory] = useState('all');
  const [expandedErrors, setExpandedErrors] = useState<Set<string>>(new Set());

  // Group errors by category
  const errorGroups = useMemo(() => {
    const groups: Record<string, { pattern: ErrorPattern | null; records: ErrorRecord[] }> = {};

    records.forEach(record => {
      const pattern = categorizeError(record.error);
      const category = pattern?.category || 'Unknown';

      if (!groups[category]) {
        groups[category] = { pattern, records: [] };
      }
      groups[category].records.push(record);
    });

    return groups;
  }, [records]);

  // Filter by search and category
  const filteredGroups = useMemo(() => {
    const filtered: typeof errorGroups = {};

    Object.entries(errorGroups).forEach(([category, group]) => {
      if (filterCategory !== 'all' && category !== filterCategory) return;

      const matchingRecords = group.records.filter(record =>
        record.id.toLowerCase().includes(search.toLowerCase()) ||
        record.error.toLowerCase().includes(search.toLowerCase())
      );

      if (matchingRecords.length > 0) {
        filtered[category] = { pattern: group.pattern, records: matchingRecords };
      }
    });

    return filtered;
  }, [errorGroups, filterCategory, search]);

  const toggleExpand = (category: string) => {
    const newExpanded = new Set(expandedErrors);
    if (newExpanded.has(category)) {
      newExpanded.delete(category);
    } else {
      newExpanded.add(category);
    }
    setExpandedErrors(newExpanded);
  };

  const severityColors = {
    high: 'error-card--high',
    medium: 'error-card--medium',
    low: 'error-card--low',
  };

  const categories = Object.keys(errorGroups);

  return (
    <div className="my-4">
      {/* Summary */}
      <div className="mb-4 p-4 bg-gray-50 rounded-lg dark:bg-gray-800">
        <h3 className="text-lg font-semibold mb-2">Error Summary</h3>
        <div className="text-sm">
          <p>Total failed records: <strong>{records.length}</strong></p>
          <p>Error categories: <strong>{categories.length}</strong></p>
        </div>
      </div>

      {/* Filters */}
      <div className="flex gap-4 mb-4 flex-wrap">
        <input
          type="text"
          placeholder="Search errors..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="px-3 py-2 border rounded-lg flex-1"
          style={{ minWidth: '200px' }}
        />
        <select
          value={filterCategory}
          onChange={(e) => setFilterCategory(e.target.value)}
          className="px-3 py-2 border rounded-lg"
        >
          <option value="all">All Categories</option>
          {categories.map(cat => (
            <option key={cat} value={cat}>{cat}</option>
          ))}
        </select>
      </div>

      {/* Error Groups */}
      {Object.entries(filteredGroups).map(([category, group]) => (
        <div
          key={category}
          className={`error-card ${group.pattern ? severityColors[group.pattern.severity] : ''} mb-4`}
        >
          <div
            className="cursor-pointer flex justify-between items-center"
            onClick={() => toggleExpand(category)}
          >
            <div>
              <h4 className="font-semibold text-lg">{category}</h4>
              <p className="text-sm text-gray-600">
                {group.records.length} record(s) affected
              </p>
            </div>
            <span className="text-2xl">
              {expandedErrors.has(category) ? '−' : '+'}
            </span>
          </div>

          {expandedErrors.has(category) && (
            <div className="mt-4">
              {group.pattern && (
                <div className="mb-4 p-3 bg-blue-50 rounded dark:bg-blue-900">
                  <p className="text-sm font-medium">Resolution:</p>
                  <p className="text-sm">{group.pattern.resolution}</p>
                </div>
              )}

              <div className="overflow-x-auto">
                <table className="mapping-table text-sm">
                  <thead>
                    <tr>
                      <th>Record ID</th>
                      <th>Error Message</th>
                    </tr>
                  </thead>
                  <tbody>
                    {group.records.slice(0, 10).map((record, i) => (
                      <tr key={i}>
                        <td className="field-name">{record.id}</td>
                        <td className="text-red-600 dark:text-red-400">
                          {record.error.substring(0, 200)}
                          {record.error.length > 200 && '...'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {group.records.length > 10 && (
                  <p className="text-sm text-gray-500 mt-2">
                    Showing 10 of {group.records.length} records
                  </p>
                )}
              </div>
            </div>
          )}
        </div>
      ))}

      {records.length === 0 && (
        <div className="text-center p-8 text-gray-500">
          <p>No error records to display.</p>
          <p className="text-sm mt-2">
            Upload a failed records CSV file to analyze import errors.
          </p>
        </div>
      )}
    </div>
  );
}
