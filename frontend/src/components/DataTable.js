import React, { useMemo, useState } from 'react';
import { flexRender } from '@tanstack/react-table';
import {
  useLegacyTable,
  getCoreRowModel,
  getSortedRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
} from '@tanstack/react-table/legacy';
import { motion } from 'framer-motion';
import {
  Search,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  ChevronLeft,
  ChevronRight,
  Download,
} from 'lucide-react';
import './DataTable.css';

const DataTable = ({
  data = [],
  columns = [],
  title = '',
  subtitle = '',
  searchPlaceholder = 'Search records...',
  pageSize = 6,
  filterOptions = null,
  filterAccessor = null,
  emptyMessage = 'No matching records found.',
}) => {
  const [sorting, setSorting] = useState([]);
  const [globalFilter, setGlobalFilter] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');

  const filteredData = useMemo(() => {
    if (!filterOptions || categoryFilter === 'all' || !filterAccessor) {
      return data;
    }
    return data.filter((row) => {
      const val = typeof filterAccessor === 'function' ? filterAccessor(row) : row?.[filterAccessor];
      return val === categoryFilter;
    });
  }, [data, categoryFilter, filterOptions, filterAccessor]);

  const table = useLegacyTable({
    data: filteredData,
    columns,
    state: {
      sorting,
      globalFilter,
    },
    onSortingChange: setSorting,
    onGlobalFilterChange: setGlobalFilter,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    initialState: {
      pagination: {
        pageSize,
      },
    },
  });

  const handleExportCsv = () => {
    const rows = table.getFilteredRowModel().rows;
    if (!rows.length) return;

    const headerLabels = columns.map((c) => `"${String(c.header || c.id || c.accessorKey || '').replace(/"/g, '""')}"`);
    const csvLines = [headerLabels.join(',')];

    rows.forEach((row) => {
      const line = row.getVisibleCells().map((cell) => {
        const val = cell.getValue();
        const text = val === null || val === undefined ? '' : String(val);
        return `"${text.replace(/"/g, '""')}"`;
      });
      csvLines.push(line.join(','));
    });

    const blob = new Blob([csvLines.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    const safeTitle = (title || 'clean-india-data').toLowerCase().replace(/[^a-z0-9]+/g, '-');
    link.download = `${safeTitle}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const currentPage = table.getState().pagination?.pageIndex || 0;
  const pageCount = table.getPageCount();
  const totalFiltered = table.getFilteredRowModel().rows.length;
  const startRow = totalFiltered === 0 ? 0 : currentPage * pageSize + 1;
  const endRow = Math.min((currentPage + 1) * pageSize, totalFiltered);

  return (
    <motion.div
      className="tanstack-table-card glass-panel metal-sheen"
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.42 }}
    >
      <div className="tanstack-table-header">
        <div className="tanstack-table-title-group">
          {title && <h3>{title}</h3>}
          {subtitle && <p>{subtitle}</p>}
        </div>

        <div className="tanstack-table-controls">
          {filterOptions && (
            <select
              className="tanstack-filter-select"
              value={categoryFilter}
              onChange={(e) => {
                setCategoryFilter(e.target.value);
                table.setPageIndex(0);
              }}
              aria-label="Filter records"
            >
              <option value="all">All Statuses</option>
              {filterOptions.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          )}

          <div className="tanstack-search-box">
            <Search size={15} className="tanstack-search-icon" />
            <input
              type="text"
              value={globalFilter ?? ''}
              onChange={(e) => {
                setGlobalFilter(e.target.value);
                table.setPageIndex(0);
              }}
              placeholder={searchPlaceholder}
            />
          </div>

          <button
            type="button"
            onClick={handleExportCsv}
            disabled={totalFiltered === 0}
            className="tanstack-export-btn"
            title="Export filtered rows as CSV"
          >
            <Download size={14} />
            <span>CSV</span>
          </button>
        </div>
      </div>

      <div className="tanstack-table-scroll">
        <table className="tanstack-table">
          <thead>
            {table.getHeaderGroups().map((headerGroup) => (
              <tr key={headerGroup.id}>
                {headerGroup.headers.map((header) => {
                  const canSort = header.column.getCanSort();
                  const sorted = header.column.getIsSorted();
                  return (
                    <th
                      key={header.id}
                      onClick={canSort ? header.column.getToggleSortingHandler() : undefined}
                      className={canSort ? 'sortable-th' : ''}
                    >
                      <div className="th-inner">
                        {flexRender(header.column.columnDef.header, header.getContext())}
                        {canSort && (
                          <span className="sort-icon">
                            {sorted === 'asc' ? (
                              <ArrowUp size={13} />
                            ) : sorted === 'desc' ? (
                              <ArrowDown size={13} />
                            ) : (
                              <ArrowUpDown size={13} />
                            )}
                          </span>
                        )}
                      </div>
                    </th>
                  );
                })}
              </tr>
            ))}
          </thead>
          <tbody>
            {table.getRowModel().rows.length === 0 ? (
              <tr>
                <td colSpan={columns.length} className="tanstack-empty-cell">
                  {emptyMessage}
                </td>
              </tr>
            ) : (
              table.getRowModel().rows.map((row, idx) => (
                <motion.tr
                  key={row.id}
                  initial={{ opacity: 0, x: -6 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.2, delay: idx * 0.025 }}
                >
                  {row.getVisibleCells().map((cell) => (
                    <td key={cell.id}>
                      {flexRender(cell.column.columnDef.cell, cell.getContext())}
                    </td>
                  ))}
                </motion.tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <div className="tanstack-table-footer">
        <span className="tanstack-row-summary">
          Showing {startRow}–{endRow} of {totalFiltered} rows
        </span>

        {pageCount > 1 && (
          <div className="tanstack-pagination">
            <button
              type="button"
              className="page-btn"
              onClick={() => table.previousPage()}
              disabled={!table.getCanPreviousPage()}
              aria-label="Previous page"
            >
              <ChevronLeft size={15} />
            </button>
            {Array.from({ length: pageCount }, (_, i) => i)
              .slice(Math.max(0, currentPage - 2), Math.min(pageCount, currentPage + 3))
              .map((idx) => (
                <button
                  key={idx}
                  type="button"
                  className={`page-btn ${currentPage === idx ? 'active' : ''}`}
                  onClick={() => table.setPageIndex(idx)}
                >
                  {idx + 1}
                </button>
              ))}
            <button
              type="button"
              className="page-btn"
              onClick={() => table.nextPage()}
              disabled={!table.getCanNextPage()}
              aria-label="Next page"
            >
              <ChevronRight size={15} />
            </button>
          </div>
        )}
      </div>
    </motion.div>
  );
};

export default DataTable;
