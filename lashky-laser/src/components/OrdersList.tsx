import React, { useState } from 'react';
import { Search, Printer, Trash2, Edit3, MapPin, Phone, Calendar, ArrowUpDown, FileText } from 'lucide-react';
import { Order } from '../types';

interface OrdersListProps {
  orders: Order[];
  selectedIds: Set<string>;
  onSelectChange: (updatedSet: Set<string>) => void;
  onEdit: (orderId: string) => void;
  onDelete: (orderId: string) => void;
  onPrint: (ordersToPrint: Order[]) => void;
}

type SortField = 'date' | 'name' | 'total' | 'city';
type SortOrder = 'asc' | 'desc';

export default function OrdersList({
  orders,
  selectedIds,
  onSelectChange,
  onEdit,
  onDelete,
  onPrint,
}: OrdersListProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [sortField, setSortField] = useState<SortField>('date');
  const [sortOrder, setSortOrder] = useState<SortOrder>('desc');

  // Multi-selection management
  const handleSelectAll = (checked: boolean, filteredOrders: Order[]) => {
    const updated = new Set(selectedIds);
    filteredOrders.forEach(o => {
      if (checked) {
        updated.add(o.id);
      } else {
        updated.delete(o.id);
      }
    });
    onSelectChange(updated);
  };

  const handleSelectOne = (checked: boolean, id: string) => {
    const updated = new Set(selectedIds);
    if (checked) {
      updated.add(id);
    } else {
      updated.delete(id);
    }
    onSelectChange(updated);
  };

  const toggleSort = (field: SortField) => {
    if (sortField === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortOrder('desc');
    }
  };

  // Filters and sorts list
  const filteredOrders = orders.filter(o => {
    const query = searchQuery.toLowerCase().trim();
    if (!query) return true;

    return (
      o.customerName.toLowerCase().includes(query) ||
      o.city.toLowerCase().includes(query) ||
      o.phone.toLowerCase().includes(query) ||
      o.address.toLowerCase().includes(query) ||
      o.items.some(it => it.model.toLowerCase().includes(query) || (it.variant || '').toLowerCase().includes(query))
    );
  });

  const sortedOrders = [...filteredOrders].sort((a, b) => {
    let valA: any = a[sortField === 'date' ? 'orderDate' : sortField === 'name' ? 'customerName' : sortField === 'city' ? 'city' : 'total'];
    let valB: any = b[sortField === 'date' ? 'orderDate' : sortField === 'name' ? 'customerName' : sortField === 'city' ? 'city' : 'total'];

    if (sortField === 'total') {
      return sortOrder === 'asc' ? valA - valB : valB - valA;
    }

    valA = (valA || '').toString().toLowerCase();
    valB = (valB || '').toString().toLowerCase();

    if (valA < valB) return sortOrder === 'asc' ? -1 : 1;
    if (valA > valB) return sortOrder === 'asc' ? 1 : -1;
    return 0;
  });

  const handleBulkPrint = () => {
    const selectedOrders = orders.filter(o => selectedIds.has(o.id));
    if (selectedOrders.length === 0) {
      alert("No orders selected. Check the checkboxes next to the orders you wish to print.");
      return;
    }
    onPrint(selectedOrders);
  };

  const handleBulkDelete = () => {
    if (selectedIds.size === 0) return;
    const confirmDelete = window.confirm(`Are you sure you want to delete ${selectedIds.size} selected order(s)? This action cannot be undone.`);
    if (confirmDelete) {
      selectedIds.forEach(id => onDelete(id));
      onSelectChange(new Set());
    }
  };

  const allFilteredSelected = filteredOrders.length > 0 && filteredOrders.every(o => selectedIds.has(o.id));

  return (
    <div className="space-y-4" id="orders-list-root">
      {/* Header and Toolbar */}
      <div className="flex flex-col sm:flex-row gap-3 justify-between items-stretch sm:items-center border-b border-line pb-4">
        <h2 className="font-mono text-base font-bold uppercase tracking-wider text-char-soft">
          📁 All Saved Orders ({orders.length})
        </h2>
        
        {/* Bulk action buttons */}
        {selectedIds.size > 0 && (
          <div className="flex items-center gap-2 bg-copper/5 border border-copper/20 px-3 py-1.5 rounded-lg">
            <span className="font-mono text-xs text-copper font-bold">
              {selectedIds.size} selected
            </span>
            <button
              onClick={handleBulkPrint}
              className="p-1.5 hover:bg-copper hover:text-white rounded text-char-soft transition cursor-pointer"
              title="Print Selected Orders"
            >
              <Printer className="w-4 h-4" />
            </button>
            <button
              onClick={handleBulkDelete}
              className="p-1.5 hover:bg-err hover:text-white rounded text-err transition cursor-pointer"
              title="Delete Selected Orders"
            >
              <Trash2 className="w-4 h-4" />
            </button>
            <button
              onClick={() => onSelectChange(new Set())}
              className="font-mono text-[10px] text-neutral-400 hover:text-char border border-neutral-300 rounded px-1.5 py-1 bg-white cursor-pointer"
            >
              Clear
            </button>
          </div>
        )}
      </div>

      {orders.length === 0 ? (
        <div className="text-center py-12 bg-white/40 border border-dashed border-line rounded-xl space-y-3">
          <FileText className="w-10 h-10 mx-auto text-neutral-400 stroke-[1.5]" />
          <p className="font-mono text-sm text-neutral-500 font-medium">
            No orders recorded yet.
          </p>
          <p className="text-xs text-neutral-400 max-w-sm mx-auto">
            Fill in the details in the "New Order" tab and save to record your first order.
          </p>
        </div>
      ) : (
        <>
          {/* Search bar */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400" />
            <input
              type="text"
              placeholder="Search orders by customer, city, phone, or design model..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full p-3 pl-10 bg-white border border-line rounded-lg text-sm text-char outline-none focus:border-copper transition"
            />
          </div>

          {/* Table Container */}
          <div className="overflow-x-auto bg-white border border-line rounded-lg shadow-sm">
            <table className="w-full text-left border-collapse min-w-[800px]">
              <thead>
                <tr className="bg-paper border-b border-line text-[11px] font-mono text-neutral-500 uppercase tracking-wider">
                  <th className="p-4 w-12 text-center">
                    <input
                      type="checkbox"
                      checked={allFilteredSelected}
                      onChange={(e) => handleSelectAll(e.target.checked, filteredOrders)}
                      className="rounded accent-copper cursor-pointer w-4 h-4"
                    />
                  </th>
                  <th className="p-4 cursor-pointer hover:text-copper transition select-none" onClick={() => toggleSort('date')}>
                    <div className="flex items-center gap-1.5">
                      Date <ArrowUpDown className="w-3.5 h-3.5" />
                    </div>
                  </th>
                  <th className="p-4 cursor-pointer hover:text-copper transition select-none" onClick={() => toggleSort('name')}>
                    <div className="flex items-center gap-1.5">
                      Customer <ArrowUpDown className="w-3.5 h-3.5" />
                    </div>
                  </th>
                  <th className="p-4 cursor-pointer hover:text-copper transition select-none" onClick={() => toggleSort('city')}>
                    <div className="flex items-center gap-1.5">
                      Destination <ArrowUpDown className="w-3.5 h-3.5" />
                    </div>
                  </th>
                  <th className="p-4">Type</th>
                  <th className="p-4">Product Details</th>
                  <th className="p-4 text-right cursor-pointer hover:text-copper transition select-none" onClick={() => toggleSort('total')}>
                    <div className="flex items-center gap-1.5 justify-end">
                      Total <ArrowUpDown className="w-3.5 h-3.5" />
                    </div>
                  </th>
                  <th className="p-4 text-center">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line text-sm text-char">
                {sortedOrders.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="p-8 text-center font-mono text-xs text-neutral-400">
                      No matching records found for "{searchQuery}"
                    </td>
                  </tr>
                ) : (
                  sortedOrders.map((o) => (
                    <tr key={o.id} className="hover:bg-paper/20 transition-colors">
                      <td className="p-4 text-center">
                        <input
                          type="checkbox"
                          checked={selectedIds.has(o.id)}
                          onChange={(e) => handleSelectOne(e.target.checked, o.id)}
                          className="rounded accent-copper cursor-pointer w-4 h-4"
                        />
                      </td>
                      <td className="p-4 font-mono text-xs text-neutral-500 whitespace-nowrap">
                        <div className="flex items-center gap-1">
                          <Calendar className="w-3.5 h-3.5 text-neutral-400" />
                          {o.orderDate}
                        </div>
                      </td>
                      <td className="p-4 whitespace-nowrap">
                        <div className="font-bold text-char-soft">{o.customerName}</div>
                        {o.phone && (
                          <div className="text-xs text-neutral-400 flex items-center gap-1 mt-0.5 font-mono">
                            <Phone className="w-3 h-3" />
                            {o.phone}
                          </div>
                        )}
                      </td>
                      <td className="p-4 max-w-[200px] truncate">
                        <div className="font-medium text-char-soft">{o.city}</div>
                        <div className="text-xs text-neutral-400 flex items-center gap-1 mt-0.5" title={o.address}>
                          <MapPin className="w-3 h-3 shrink-0" />
                          <span className="truncate">{o.address}</span>
                        </div>
                      </td>
                      <td className="p-4 whitespace-nowrap">
                        <span
                          className={`font-mono text-[10px] uppercase font-bold tracking-wider px-2 py-1 rounded-full ${
                            o.orderType === 'Advance'
                              ? 'bg-copper/10 text-copper border border-copper/10'
                              : 'bg-ok/10 text-ok border border-ok/10'
                          }`}
                        >
                          {o.orderType}
                        </span>
                      </td>
                      <td className="p-4">
                        <div className="flex flex-wrap gap-1.5 max-w-[320px]">
                          {o.items.map((it) => (
                            <span
                              key={it.itemId}
                              className="inline-flex items-center gap-1 px-2 py-0.5 bg-neutral-100 text-char-soft text-xs border border-neutral-200 rounded font-mono"
                            >
                              <strong className="text-copper">{it.model}</strong>
                              {it.variant && <span className="text-[10px] text-neutral-400">({it.variant})</span>}
                              <span className="text-[10px] bg-neutral-200 px-1 rounded-sm">×{it.qty}</span>
                            </span>
                          ))}
                        </div>
                      </td>
                      <td className="p-4 text-right font-mono font-bold text-char-soft whitespace-nowrap">
                        Rs {o.total.toLocaleString()}
                      </td>
                      <td className="p-4">
                        <div className="flex items-center justify-center gap-2">
                          <button
                            onClick={() => onPrint([o])}
                            className="flex items-center gap-1 px-3 py-1.5 bg-copper hover:bg-copper/90 text-white rounded text-xs font-mono font-bold transition cursor-pointer shadow-sm shrink-0"
                            title="Print full order invoice with designs"
                          >
                            <Printer className="w-3.5 h-3.5" /> Print
                          </button>
                          <button
                            onClick={() => onEdit(o.id)}
                            className="p-1.5 hover:bg-neutral-100 rounded text-neutral-600 hover:text-copper transition cursor-pointer shrink-0"
                            title="Edit Order"
                          >
                            <Edit3 className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => {
                              if (confirm(`Are you sure you want to delete order of ${o.customerName}?`)) {
                                onDelete(o.id);
                              }
                            }}
                            className="p-1.5 hover:bg-err/10 rounded text-neutral-400 hover:text-err transition cursor-pointer shrink-0"
                            title="Delete Order"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}
