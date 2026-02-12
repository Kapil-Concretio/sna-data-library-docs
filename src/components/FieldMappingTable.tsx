import React, { useState, useMemo } from 'react';

interface Field {
  source: string;
  target: string;
  type: 'standard' | 'lookup' | 'virtual' | 'self-lookup';
  transform?: {
    type: string;
    condition?: string;
    details?: string;
  };
  phase?: 1 | 2;
  notes?: string;
}

interface Props {
  fields: Field[];
  objectName: string;
}

const typeColors = {
  standard: 'type-badge type-badge--standard',
  lookup: 'type-badge type-badge--lookup',
  virtual: 'type-badge type-badge--virtual',
  'self-lookup': 'type-badge type-badge--self-lookup',
};

const typeLabels = {
  standard: 'Standard',
  lookup: 'Lookup',
  virtual: 'Virtual',
  'self-lookup': 'Self-Lookup',
};

export default function FieldMappingTable({ fields, objectName }: Props) {
  const [search, setSearch] = useState('');
  const [filterType, setFilterType] = useState<string>('all');

  const filteredFields = useMemo(() => {
    return fields.filter(field => {
      const matchesSearch =
        field.source.toLowerCase().includes(search.toLowerCase()) ||
        field.target.toLowerCase().includes(search.toLowerCase()) ||
        (field.notes && field.notes.toLowerCase().includes(search.toLowerCase()));

      const matchesType = filterType === 'all' || field.type === filterType;

      return matchesSearch && matchesType;
    });
  }, [fields, search, filterType]);

  const stats = useMemo(() => {
    return {
      total: fields.length,
      standard: fields.filter(f => f.type === 'standard').length,
      lookup: fields.filter(f => f.type === 'lookup').length,
      virtual: fields.filter(f => f.type === 'virtual').length,
      selfLookup: fields.filter(f => f.type === 'self-lookup').length,
      withTransform: fields.filter(f => f.transform).length,
      phase2: fields.filter(f => f.phase === 2).length,
    };
  }, [fields]);

  return (
    <div className="my-4">
      {/* Stats */}
      <div className="mb-4 p-3 bg-gray-50 rounded-lg dark:bg-gray-800">
        <div className="text-sm text-gray-600 dark:text-gray-300 flex flex-wrap gap-4">
          <span>Total: <strong>{stats.total}</strong></span>
          <span>Standard: <strong>{stats.standard}</strong></span>
          <span>Lookup: <strong>{stats.lookup}</strong></span>
          <span>Virtual: <strong>{stats.virtual}</strong></span>
          <span>Self-Lookup: <strong>{stats.selfLookup}</strong></span>
          <span>With Transform: <strong>{stats.withTransform}</strong></span>
          {stats.phase2 > 0 && <span>Phase 2: <strong>{stats.phase2}</strong></span>}
        </div>
      </div>

      {/* Filters */}
      <div className="flex gap-4 mb-4 flex-wrap">
        <input
          type="text"
          placeholder="Search fields..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="px-3 py-2 border rounded-lg flex-1 min-w-48"
          style={{ minWidth: '200px' }}
        />
        <select
          value={filterType}
          onChange={(e) => setFilterType(e.target.value)}
          className="px-3 py-2 border rounded-lg"
        >
          <option value="all">All Types</option>
          <option value="standard">Standard</option>
          <option value="lookup">Lookup</option>
          <option value="virtual">Virtual</option>
          <option value="self-lookup">Self-Lookup</option>
        </select>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="mapping-table">
          <thead>
            <tr>
              <th>Source (Aptify)</th>
              <th>Transform</th>
              <th>Target (Salesforce)</th>
              <th>Type</th>
              <th>Phase</th>
            </tr>
          </thead>
          <tbody>
            {filteredFields.map((field, i) => (
              <tr key={i}>
                <td className="field-name">{field.source}</td>
                <td>
                  {field.transform ? (
                    <div>
                      <span className="transform-badge">
                        {field.transform.type}
                      </span>
                      {field.transform.condition && (
                        <div className="text-xs text-gray-500 mt-1">
                          if {field.transform.condition}
                        </div>
                      )}
                    </div>
                  ) : (
                    <span className="text-gray-400">—</span>
                  )}
                </td>
                <td className="field-name">{field.target}</td>
                <td>
                  <span className={typeColors[field.type]}>
                    {typeLabels[field.type]}
                  </span>
                </td>
                <td className="text-center">
                  {field.phase === 2 ? (
                    <span className="phase-badge">
                      Phase 2
                    </span>
                  ) : (
                    <span className="text-gray-400">1</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Footer */}
      <div className="mt-2 text-sm text-gray-500">
        Showing {filteredFields.length} of {fields.length} fields
      </div>
    </div>
  );
}
