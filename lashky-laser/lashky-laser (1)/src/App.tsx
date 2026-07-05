import React, { useState, useEffect } from 'react';
import { Package, PlusCircle, Database, BarChart3, Receipt, Download, RefreshCw, AlertTriangle } from 'lucide-react';
import { Order } from './types';
import { storage } from './lib/storage';
import OrderForm from './components/OrderForm';
import OrdersList from './components/OrdersList';
import StatsTab from './components/StatsTab';
import PrintPreview from './components/PrintPreview';

type Tab = 'new' | 'all' | 'print';

interface Toast {
  message: string;
  type: 'success' | 'error';
  visible: boolean;
}

export default function App() {
  const [currentTab, setCurrentTab] = useState<Tab>('new');
  const [orders, setOrders] = useState<Order[]>([]);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [editingOrder, setEditingOrder] = useState<Order | null>(null);
  
  // Custom print queue list
  const [printQueue, setPrintQueue] = useState<Order[]>([]);
  
  // Notifications
  const [toast, setToast] = useState<Toast>({ message: '', type: 'success', visible: false });

  // Load orders on startup
  useEffect(() => {
    const loadedOrders = storage.getOrders();
    setOrders(loadedOrders);
  }, []);

  const triggerToast = (message: string, type: 'success' | 'error' = 'success') => {
    setToast({ message, type, visible: true });
    setTimeout(() => {
      setToast(prev => ({ ...prev, visible: false }));
    }, 3000);
  };

  // Save or update an order
  const handleSaveOrder = (order: Order, imagesMap: Record<string, string[]>) => {
    let updatedOrders: Order[];
    
    if (editingOrder) {
      // Edit mode
      updatedOrders = orders.map(o => o.id === order.id ? order : o);
      triggerToast('Order updated successfully!');
    } else {
      // New order
      updatedOrders = [order, ...orders];
      triggerToast('New order created successfully!');
    }

    storage.saveOrders(updatedOrders);
    storage.saveOrderImages(order.id, imagesMap);
    setOrders(updatedOrders);
    setEditingOrder(null);
    setCurrentTab('all');
  };

  // Delete an order
  const handleDeleteOrder = (orderId: string) => {
    const updatedOrders = orders.filter(o => o.id !== orderId);
    storage.saveOrders(updatedOrders);
    storage.deleteOrderImages(orderId);
    
    const updatedSelected = new Set(selectedIds);
    updatedSelected.delete(orderId);
    setSelectedIds(updatedSelected);
    
    setOrders(updatedOrders);
  };

  // Backups and Restore
  const handleImportBackup = (backupJson: string) => {
    const result = storage.importBackup(backupJson);
    if (result.success) {
      const refreshedOrders = storage.getOrders();
      setOrders(refreshedOrders);
      setSelectedIds(new Set());
      triggerToast(`Restored ${result.count} orders from backup file!`, 'success');
      setCurrentTab('all');
    } else {
      triggerToast(`Backup restore failed: ${result.error}`, 'error');
    }
  };

  const handleClearAllData = () => {
    const codeWord = prompt("Are you sure? This deletes ALL orders and referenced designs permanently. Type 'DELETE ALL' to confirm:");
    if (codeWord === 'DELETE ALL') {
      orders.forEach(o => storage.deleteOrderImages(o.id));
      storage.saveOrders([]);
      setOrders([]);
      setSelectedIds(new Set());
      setEditingOrder(null);
      triggerToast('Database fully wiped.', 'error');
      setCurrentTab('new');
    }
  };

  // Print Queue router
  const handleTriggerPrint = (ordersToPrint: Order[]) => {
    setPrintQueue(ordersToPrint);
    setCurrentTab('print');
  };

  const handleEditTrigger = (orderId: string) => {
    const target = orders.find(o => o.id === orderId);
    if (target) {
      setEditingOrder(target);
      setCurrentTab('new');
    }
  };

  return (
    <div className="min-h-screen bg-[#121110] text-[#EFE9DD] font-sans">
      <div className="max-w-[1200px] mx-auto px-4 py-8 pb-16">
        
        {/* Brand Banner */}
        <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <div className="flex items-center gap-2">
              <span className="p-2 bg-copper/10 rounded-lg text-copper border border-copper/15">
                <Package className="w-5 h-5" />
              </span>
              <h1 className="font-mono text-xl font-bold tracking-wider text-white">
                LASHKY <span className="text-copper">LASER</span>
              </h1>
            </div>
            <p className="text-xs text-[#9C948A] mt-1 font-mono">
              Live Portal • Automatic Instant Data Sync
            </p>
          </div>
          
          <div className="flex items-center gap-2.5 bg-char-soft/40 border border-line/10 px-4 py-2.5 rounded-lg">
            <span className="w-2.5 h-2.5 bg-emerald-500 rounded-full animate-pulse"></span>
            <span className="text-xs font-mono text-neutral-400">
              Online & fully ready
            </span>
          </div>
        </header>

        {/* Dynamic Navigation Tabs */}
        {currentTab !== 'print' && (
          <nav className="flex gap-2 border-b border-neutral-800 pb-4 mb-6 overflow-x-auto">
            <button
              onClick={() => {
                setCurrentTab('new');
                setEditingOrder(null);
              }}
              className={`flex items-center gap-2 font-mono text-xs uppercase tracking-wider px-4 py-2.5 rounded-md border transition whitespace-nowrap cursor-pointer ${
                currentTab === 'new' && !editingOrder
                  ? 'bg-copper text-white border-copper font-bold'
                  : 'bg-transparent text-neutral-400 border-neutral-800 hover:border-neutral-700 hover:text-white'
              }`}
            >
              <PlusCircle className="w-4 h-4" /> New Order
            </button>
            
            {editingOrder && (
              <button
                onClick={() => setCurrentTab('new')}
                className={`flex items-center gap-2 font-mono text-xs uppercase tracking-wider px-4 py-2.5 rounded-md border transition whitespace-nowrap cursor-pointer bg-copper/10 text-copper border-copper/30 font-bold`}
              >
                🖊️ Edit: {editingOrder.customerName}
              </button>
            )}

            <button
              onClick={() => setCurrentTab('all')}
              className={`flex items-center gap-2 font-mono text-xs uppercase tracking-wider px-4 py-2.5 rounded-md border transition whitespace-nowrap cursor-pointer ${
                currentTab === 'all'
                  ? 'bg-copper text-white border-copper font-bold'
                  : 'bg-transparent text-neutral-400 border-neutral-800 hover:border-neutral-700 hover:text-white'
              }`}
            >
              <Database className="w-4 h-4" /> All Orders 
              <span className="text-[10px] bg-neutral-800 px-1.5 py-0.5 rounded-sm text-neutral-300">
                {orders.length}
              </span>
            </button>
          </nav>
        )}

        {/* Dynamic App panels wrapped in a beautiful paper component */}
        {currentTab !== 'print' ? (
          <main className="bg-paper text-char rounded-lg p-6 sm:p-8 shadow-xl border border-line">
            {currentTab === 'new' && (
              <OrderForm
                editingOrder={editingOrder}
                onSave={handleSaveOrder}
                onCancelEdit={() => {
                  setEditingOrder(null);
                  setCurrentTab('all');
                }}
              />
            )}

            {currentTab === 'all' && (
              <OrdersList
                orders={orders}
                selectedIds={selectedIds}
                onSelectChange={setSelectedIds}
                onEdit={handleEditTrigger}
                onDelete={handleDeleteOrder}
                onPrint={handleTriggerPrint}
              />
            )}
          </main>
        ) : (
          <main className="bg-white text-neutral-800 rounded-lg p-6 sm:p-8 shadow-xl border border-line">
            <PrintPreview
              ordersToPrint={printQueue}
              onBack={() => {
                setPrintQueue([]);
                setCurrentTab('all');
              }}
            />
          </main>
        )}

        {/* Footer info */}
        <footer className="mt-12 text-center text-xs text-neutral-600 font-mono">
          <p>© {new Date().getFullYear()} Lashky Laser System. Powered by React, Vite, and Local Storage.</p>
        </footer>

        {/* Global Toast Notifications System */}
        {toast.visible && (
          <div
            className={`fixed bottom-6 right-6 px-4 py-3 rounded-md shadow-2xl flex items-center gap-2 text-xs font-mono font-bold transition-all duration-300 transform translate-y-0 z-50 border ${
              toast.type === 'error'
                ? 'bg-[#2E1614] text-err border-err/20'
                : 'bg-[#18241C] text-emerald-400 border-emerald-500/20'
            }`}
          >
            <span>{toast.type === 'error' ? '⚠️' : '✅'}</span>
            <span>{toast.message}</span>
          </div>
        )}

      </div>
    </div>
  );
}
