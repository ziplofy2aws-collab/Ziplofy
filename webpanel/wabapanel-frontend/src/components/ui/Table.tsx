'use client';
import React, { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight, Trash2, Inbox } from 'lucide-react';
import toast from 'react-hot-toast';
import Modal from './Modal';
import Button from './Button';

export interface Column<T> {
  key: string;
  title: string | React.ReactNode;
  render?: (item: T) => React.ReactNode;
  sortable?: boolean;
}

interface TableProps<T> {
  columns: Column<T>[];
  data: T[];
  loading?: boolean;
  pagination?: { page: number; totalPages: number; total: number; onPageChange: (page: number) => void };
  onRowClick?: (item: T) => void;
  emptyText?: string;
  onBulkDelete?: (ids: string[]) => void | Promise<void>;
}

const shell = 'codiic-table overflow-hidden rounded-2xl border min-w-0';

export default function Table<T extends { _id?: string }>({
  columns, data, loading, pagination, onRowClick, emptyText = 'No data found', onBulkDelete,
}: TableProps<T>) {
  const [selected, setSelected] = useState<string[]>([]);
  const [deleting, setDeleting] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const ids = data.map((d) => d._id).filter(Boolean) as string[];

  useEffect(() => {
    setSelected((prev) => prev.filter((id) => ids.includes(id)));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data]);

  const toggle = (id: string) =>
    setSelected((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  const allSelected = ids.length > 0 && selected.length === ids.length;
  const toggleAll = () => setSelected(allSelected ? [] : ids);

  const handleBulkDelete = async () => {
    if (!onBulkDelete || !selected.length || deleting) return;

    setDeleting(true);
    const n = selected.length;
    try { await onBulkDelete(selected); setSelected([]); setConfirmOpen(false); toast.success(`${n} item(s) deleted`); }
    catch { toast.error('Delete failed'); }
    finally { setDeleting(false); }
  };

  if (loading) {
    return (
      <div className={`${shell} p-4 sm:p-5`} role="status" aria-busy="true" aria-label="Loading table">
        <div className="sr-only">Loading table</div>
        {Array.from({ length: 5 }, (_, row) => (
          <div key={row} aria-hidden="true" className="flex items-center gap-4 py-3">
            {columns.slice(0, 5).map((col, i) => <div key={col.key} className="codiic-skeleton flex-1" style={{ maxWidth: i % 2 ? '65%' : '100%' }} />)}
          </div>
        ))}
      </div>
    );
  }

  const selectable = !!onBulkDelete;

  return (
    <div className={shell}>
      <Modal isOpen={confirmOpen} onClose={() => { if (!deleting) setConfirmOpen(false); }} title="Delete selected items?" size="sm" guard={false}>
        <p className="codiic-muted text-sm">This will delete {selected.length} selected item(s). Confirm only if you no longer need these records.</p>
        <div className="mt-5 flex flex-wrap justify-end gap-2">
          <Button variant="secondary" disabled={deleting} onClick={() => setConfirmOpen(false)}>Cancel</Button>
          <Button variant="danger" loading={deleting} disabled={!selected.length} onClick={handleBulkDelete}>Delete selected</Button>
        </div>
      </Modal>
      {selectable && selected.length > 0 && (
        <div className="codiic-table-selection flex flex-wrap items-center justify-between gap-2 border-b px-4 py-2">
          <span className="text-[13px] font-medium text-[#101828]">{selected.length} selected</span>
          <div className="flex items-center gap-2">
            <button type="button" onClick={toggleAll} className="rounded-xl border border-white/70 bg-white/60 px-2.5 py-1 text-[13px] font-medium text-[#303030] hover:bg-white/85">
              {allSelected ? 'Clear all' : 'Select all'}
            </button>
            <button type="button" onClick={() => setConfirmOpen(true)} disabled={deleting}
              className="inline-flex items-center gap-1.5 rounded-xl border border-red-200/80 bg-white/70 px-2.5 py-1 text-[13px] font-semibold text-red-600 hover:bg-red-50 disabled:opacity-50">
              <Trash2 className="h-3.5 w-3.5" /> {deleting ? 'Deleting…' : 'Delete selected'}
            </button>
          </div>
        </div>
      )}
      <div className="overflow-x-auto">
        <table className="w-full" aria-label="Data table">
          <thead>
            <tr className="border-b border-white/50 bg-[#f7fbf8]/90">
              {selectable && (
                <th className="w-10 px-3 py-2.5">
                  <input type="checkbox" aria-label="Select all rows" checked={allSelected} onChange={toggleAll}
                    className="h-4 w-4 cursor-pointer rounded border-[#e8efe9] text-[#00896F] focus:ring-[#00896F]/30" />
                </th>
              )}
              {columns.map((col) => (
                <th key={col.key} scope="col" className="whitespace-nowrap px-3 py-2.5 text-left text-[12px] font-semibold uppercase tracking-wide text-[#8a9a93]">
                  {col.title}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {data.length === 0 ? (
              <tr>
                <td colSpan={columns.length + (selectable ? 1 : 0)} className="px-4 py-10 text-center text-[13px] text-[#8a9a93]">
                  <div className="codiic-empty"><span className="codiic-empty-icon" aria-hidden="true"><Inbox className="h-5 w-5" /></span><span>{emptyText}</span></div>
                </td>
              </tr>
            ) : (
              data.map((item, i) => (
                <tr
                  key={item._id || i}
                  className={`border-b border-[#e8efe9]/70 bg-white/25 transition-colors last:border-0 hover:bg-[#eef8f0]/70 ${onRowClick ? 'cursor-pointer' : ''} ${item._id && selected.includes(item._id) ? 'bg-[#eef8f0]/90' : ''}`}
                  data-selected={Boolean(item._id && selected.includes(item._id))}
                  tabIndex={onRowClick ? 0 : undefined}
                  onClick={(event) => { if (!(event.target as HTMLElement).closest('button,a,input,select,textarea,[role=button]')) onRowClick?.(item); }}
                  onKeyDown={(event) => { if (onRowClick && event.target === event.currentTarget && (event.key === 'Enter' || event.key === ' ')) { event.preventDefault(); onRowClick(item); } }}
                >
                  {selectable && (
                    <td className="w-10 px-3 py-2.5" onClick={(e) => e.stopPropagation()}>
                      {item._id && (
                        <input type="checkbox" aria-label={`Select row ${i + 1}`} checked={selected.includes(item._id)} onChange={() => toggle(item._id as string)}
                          className="h-4 w-4 cursor-pointer rounded border-[#e8efe9] text-[#00896F] focus:ring-[#00896F]/30" />
                      )}
                    </td>
                  )}
                  {columns.map((col) => (
                    <td key={col.key} className="whitespace-nowrap px-3 py-2.5 text-[13px] text-[#6b7a74]">
                      {col.render ? col.render(item) : (item as Record<string, unknown>)[col.key] as React.ReactNode}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
      {pagination && pagination.totalPages > 1 && (
        <div className="codiic-table-footer flex flex-wrap items-center justify-between gap-2 border-t px-4 py-2.5">
          <p className="text-[13px] text-[#6b7a74]">
            Page {pagination.page} of {pagination.totalPages} ({pagination.total} items)
          </p>
          <div className="flex gap-1">
            <button
              type="button"
              aria-label="Previous page" onClick={() => pagination.onPageChange(pagination.page - 1)}
              disabled={pagination.page <= 1}
              data-variant="secondary" className="codiic-button rounded-xl border p-1.5 disabled:opacity-40"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              aria-label="Next page" onClick={() => pagination.onPageChange(pagination.page + 1)}
              disabled={pagination.page >= pagination.totalPages}
              data-variant="secondary" className="codiic-button rounded-xl border p-1.5 disabled:opacity-40"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
