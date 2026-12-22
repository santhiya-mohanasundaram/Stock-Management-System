import { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Inbox } from 'lucide-react';

export default function DataTable({
  columns,
  rows,
  pageSize = 7,
  rowClassName,
  emptyTitle = 'No matching records',
  emptyText = 'Adjust your filters or add a new record to get started.'
}) {
  const [page, setPage] = useState(1);
  const totalPages = Math.max(1, Math.ceil(rows.length / pageSize));

  useEffect(() => {
    if (page > totalPages) setPage(totalPages);
  }, [page, totalPages]);

  if (rows.length === 0) {
    return (
      <div className="empty-box">
        <div className="empty-circle">
          <Inbox size={26} />
        </div>
        <h4>{emptyTitle}</h4>
        <p>{emptyText}</p>
      </div>
    );
  }

  const start = (page - 1) * pageSize;
  const end = Math.min(start + pageSize, rows.length);
  const slice = rows.slice(start, end);

  const pageNumbers = [];
  for (let i = 1; i <= totalPages; i += 1) pageNumbers.push(i);

  return (
    <div>
      <div className="table-scroll">
        <table className="sp-table">
          <thead>
            <tr>
              {columns.map((c) => (
                <th key={c.key}>{c.label}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {slice.map((row, i) => (
              <tr key={row.id ?? i} className={rowClassName ? rowClassName(row) : undefined}>
                {columns.map((c) => (
                  <td key={c.key}>{c.render ? c.render(row) : row[c.key]}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="table-pager">
        <span className="pager-meta">
          Showing <strong>{start + 1}</strong>–<strong>{end}</strong> of{' '}
          <strong>{rows.length}</strong> entries
        </span>
        <div className="pager-btns">
          <button
            type="button"
            className="pager-btn"
            disabled={page === 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            aria-label="Previous page"
          >
            <ChevronLeft size={15} />
          </button>
          {pageNumbers.map((num) => (
            <button
              key={num}
              type="button"
              className={`pager-btn ${page === num ? 'active' : ''}`}
              aria-current={page === num ? 'page' : undefined}
              onClick={() => setPage(num)}
            >
              {num}
            </button>
          ))}
          <button
            type="button"
            className="pager-btn"
            disabled={page === totalPages}
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            aria-label="Next page"
          >
            <ChevronRight size={15} />
          </button>
        </div>
      </div>
    </div>
  );
}
