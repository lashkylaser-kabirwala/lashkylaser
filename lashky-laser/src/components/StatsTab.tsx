import React, { useRef } from 'react';
import { DollarSign, FileText, ShoppingBag, PieChart, TrendingUp, Download, Upload, Trash2, ArrowRight } from 'lucide-react';
import { Order, DEFAULT_MODELS } from '../types';
import { storage } from '../lib/storage';

interface StatsTabProps {
  orders: Order[];
  onImportBackup: (backupJson: string) => void;
  onClearAllData: () => void;
}

export default function StatsTab({ orders, onImportBackup, onClearAllData }: StatsTabProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  // 1. Calculations
  const totalSales = orders.reduce((sum, o) => sum + o.total, 0);
  const totalQty = orders.reduce((sum, o) => sum + o.items.reduce((s, it) => s + it.qty, 0), 0);
  const avgOrderValue = orders.length > 0 ? Math.round(totalSales / orders.length) : 0;

  const codOrders = orders.filter(o => o.orderType === 'COD');
  const advanceOrders = orders.filter(o => o.orderType === 'Advance');

  const codSales = codOrders.reduce((sum, o) => sum + o.total, 0);
  const advanceSales = advanceOrders.reduce((sum, o) => sum + o.total, 0);

  // 2. Top Selling Models
  const modelCounts: Record<string, { qty: number; sales: number }> = {};
  orders.forEach(o => {
    o.items.forEach(it => {
      if (!modelCounts[it.model]) {
        modelCounts[it.model] = { qty: 0, sales: 0 };
      }
      modelCounts[it.model].qty += it.qty;
      modelCounts[it.model].sales += (it.qty * it.price);
    });
  });

  const topModels = Object.entries(modelCounts)
    .map(([model, data]) => ({ model, qty: data.qty, sales: data.sales }))
    .sort((a, b) => b.qty - a.qty)
    .slice(0, 5);

  // 3. Top Cities
  const cityCounts: Record<string, { count: number; sales: number }> = {};
  orders.forEach(o => {
    const city = o.city.trim().toUpperCase();
    if (!cityCounts[city]) {
      cityCounts[city] = { count: 0, sales: 0 };
    }
    cityCounts[city].count += 1;
    cityCounts[city].sales += o.total;
  });

  const topCities = Object.entries(cityCounts)
    .map(([city, data]) => ({ city, count: data.count, sales: data.sales }))
    .sort((a, b) => b.sales - a.sales)
    .slice(0, 5);

  // 4. Backup Operations
  const handleExport = () => {
    try {
      const backupStr = storage.exportBackup();
      const blob = new Blob([backupStr], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `lashky_laser_backup_${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      console.error("Backup export failed", err);
      // Fallback
      const allOrders = localStorage.getItem('lashky_orders') || '[]';
      const backupObj: Record<string, any> = {
        orders: JSON.parse(allOrders),
        images: {},
        exportedAt: new Date().toISOString()
      };
      backupObj.orders.forEach((o: any) => {
        const imgs = localStorage.getItem(`lashky_images_${o.id}`);
        if (imgs) backupObj.images[o.id] = JSON.parse(imgs);
      });
      const blob = new Blob([JSON.stringify(backupObj, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `lashky_laser_backup_${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
    }
  };

  const handleImportClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      onImportBackup(content);
    };
    reader.readAsText(file);
    e.target.value = ''; // Reset input
  };

  return (
    <div className="space-y-6" id="stats-tab-root">
      <div className="border-b border-line pb-4">
        <h2 className="font-mono text-base font-bold uppercase tracking-wider text-char-soft">
          📊 Business Insights & Database Backup
        </h2>
      </div>

      {/* Stats Cards Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-line p-5 rounded-lg flex items-center gap-4">
          <div className="p-3 bg-copper/10 rounded-full text-copper">
            <DollarSign className="w-6 h-6" />
          </div>
          <div>
            <span className="block font-mono text-[10px] uppercase text-neutral-400">Total Revenue</span>
            <span className="text-lg font-bold text-char-soft">Rs {totalSales.toLocaleString()}</span>
          </div>
        </div>

        <div className="bg-white border border-line p-5 rounded-lg flex items-center gap-4">
          <div className="p-3 bg-ok/10 rounded-full text-ok">
            <ShoppingBag className="w-6 h-6" />
          </div>
          <div>
            <span className="block font-mono text-[10px] uppercase text-neutral-400">Total Orders</span>
            <span className="text-lg font-bold text-char-soft">{orders.length} orders</span>
          </div>
        </div>

        <div className="bg-white border border-line p-5 rounded-lg flex items-center gap-4">
          <div className="p-3 bg-indigo-50 rounded-full text-indigo-500">
            <FileText className="w-6 h-6" />
          </div>
          <div>
            <span className="block font-mono text-[10px] uppercase text-neutral-400">Products Sold</span>
            <span className="text-lg font-bold text-char-soft">{totalQty} units</span>
          </div>
        </div>

        <div className="bg-white border border-line p-5 rounded-lg flex items-center gap-4">
          <div className="p-3 bg-amber-50 rounded-full text-amber-600">
            <TrendingUp className="w-6 h-6" />
          </div>
          <div>
            <span className="block font-mono text-[10px] uppercase text-neutral-400">Avg. Order Value</span>
            <span className="text-lg font-bold text-char-soft">Rs {avgOrderValue.toLocaleString()}</span>
          </div>
        </div>
      </div>

      {orders.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Top Selling Products */}
          <div className="bg-white border border-line rounded-lg p-5">
            <h3 className="font-mono text-xs font-bold uppercase tracking-wider text-char-soft border-b border-line/60 pb-3 mb-4 flex items-center gap-2">
              <ShoppingBag className="w-4 h-4 text-copper" /> Top Selling Models
            </h3>
            <div className="space-y-3.5">
              {topModels.map(({ model, qty, sales }) => (
                <div key={model} className="flex justify-between items-center text-sm">
                  <div>
                    <span className="font-mono font-bold text-char-soft">{model}</span>
                    <span className="text-xs text-neutral-400 ml-2">({qty} items sold)</span>
                  </div>
                  <span className="font-mono font-semibold text-neutral-600">Rs {sales.toLocaleString()}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Payment Type Distribution */}
          <div className="bg-white border border-line rounded-lg p-5">
            <h3 className="font-mono text-xs font-bold uppercase tracking-wider text-char-soft border-b border-line/60 pb-3 mb-4 flex items-center gap-2">
              <PieChart className="w-4 h-4 text-copper" /> Payment Methods
            </h3>
            <div className="space-y-4">
              <div className="flex justify-between items-center text-sm">
                <span className="flex items-center gap-2 font-medium">
                  <span className="w-3 h-3 bg-ok rounded-full"></span> Cash on Delivery (COD)
                </span>
                <span className="font-mono text-neutral-500">{codOrders.length} orders ({Math.round((codOrders.length / orders.length) * 100) || 0}%)</span>
              </div>
              <div className="flex justify-between items-center text-sm">
                <span className="flex items-center gap-2 font-medium">
                  <span className="w-3 h-3 bg-copper rounded-full"></span> Advance Payment
                </span>
                <span className="font-mono text-neutral-500">{advanceOrders.length} orders ({Math.round((advanceOrders.length / orders.length) * 100) || 0}%)</span>
              </div>

              {/* Progress visual bar */}
              <div className="w-full bg-neutral-100 h-3.5 rounded-full overflow-hidden flex mt-2">
                <div className="bg-ok h-full" style={{ width: `${(codOrders.length / orders.length) * 100 || 0}%` }}></div>
                <div className="bg-copper h-full" style={{ width: `${(advanceOrders.length / orders.length) * 100 || 0}%` }}></div>
              </div>
            </div>
          </div>

          {/* Top Destination Cities */}
          <div className="bg-white border border-line rounded-lg p-5 md:col-span-2">
            <h3 className="font-mono text-xs font-bold uppercase tracking-wider text-char-soft border-b border-line/60 pb-3 mb-4 flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-copper" /> Top Destination Cities
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
              {topCities.map(({ city, count, sales }) => (
                <div key={city} className="bg-paper/30 p-4 border border-line/75 rounded-lg">
                  <span className="block font-bold text-char-soft text-sm uppercase tracking-wide truncate">{city}</span>
                  <span className="block font-mono text-xs text-neutral-500 mt-1">{count} order{count !== 1 ? 's' : ''}</span>
                  <span className="block font-mono text-xs text-copper font-bold mt-0.5">Rs {sales.toLocaleString()}</span>
                </div>
              ))}
              {topCities.length === 0 && (
                <div className="col-span-full py-4 text-center font-mono text-xs text-neutral-400">
                  No location records available.
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Backup and Restore Controls */}
      <div className="bg-paper border border-line rounded-lg p-5 space-y-4">
        <div>
          <h3 className="font-mono text-sm font-bold uppercase tracking-wider text-char-soft">
            🔒 Database Security & Backup Options
          </h3>
          <p className="text-xs text-neutral-500 mt-1 max-w-2xl leading-relaxed">
            All your data, orders, and product design reference images are safely stored inside this browser's secure memory. To protect against accidental browser cache clearance, please export a backup file regularly.
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5 pt-1">
          {/* Export */}
          <button
            onClick={handleExport}
            className="flex items-center gap-2 bg-char hover:bg-char-soft text-paper px-4 py-2.5 rounded text-xs font-mono font-bold transition cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" /> Export Data Backup (.json)
          </button>

          {/* Import */}
          <button
            onClick={handleImportClick}
            className="flex items-center gap-2 bg-white hover:bg-paper text-char-soft border border-line px-4 py-2.5 rounded text-xs font-mono font-bold transition cursor-pointer"
          >
            <Upload className="w-3.5 h-3.5" /> Import Data Backup (.json)
          </button>
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileChange}
            accept=".json"
            className="hidden"
          />

          {/* Reset All */}
          <button
            onClick={onClearAllData}
            className="flex items-center gap-2 bg-white hover:bg-err/5 text-err border border-err/20 hover:border-err/40 px-4 py-2.5 rounded text-xs font-mono transition cursor-pointer ml-auto"
          >
            <Trash2 className="w-3.5 h-3.5" /> Wipe All Records
          </button>
        </div>
      </div>
    </div>
  );
}
