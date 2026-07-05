import React, { useEffect, useState } from 'react';
import { 
  Printer, 
  ArrowLeft, 
  User, 
  Phone, 
  MapPin, 
  Truck, 
  FileText, 
  Mail, 
  QrCode, 
  Sparkles,
  HelpCircle
} from 'lucide-react';
import { Order } from '../types';
import { storage } from '../lib/storage';

interface PrintPreviewProps {
  ordersToPrint: Order[];
  onBack: () => void;
}

export default function PrintPreview({ ordersToPrint, onBack }: PrintPreviewProps) {
  const [ordersImages, setOrdersImages] = useState<Record<string, Record<string, string[]>>>({});

  useEffect(() => {
    const imagesMap: Record<string, Record<string, string[]>> = {};
    ordersToPrint.forEach(o => {
      imagesMap[o.id] = storage.getOrderImages(o.id);
    });
    setOrdersImages(imagesMap);
  }, [ordersToPrint]);

  const handleTriggerPrint = () => {
    window.print();
  };

  return (
    <div className="space-y-6" id="print-preview-root">
      {/* Print Controls Ribbon */}
      <div className="flex justify-between items-center bg-white border border-line p-4 rounded-lg shadow-sm print:hidden">
        <button
          onClick={onBack}
          className="flex items-center gap-1.5 px-4 py-2 hover:bg-paper text-char-soft font-mono text-xs rounded-md transition border border-line cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" /> Go Back
        </button>

        <div className="text-center hidden sm:block">
          <span className="font-mono text-xs text-neutral-400 block">Print Queue</span>
          <span className="text-sm font-bold text-char-soft">{ordersToPrint.length} invoice(s) ready</span>
        </div>

        <button
          onClick={handleTriggerPrint}
          className="flex items-center gap-2 px-6 py-2.5 bg-copper hover:bg-copper/95 text-white font-mono font-bold text-xs rounded-md transition cursor-pointer shadow-sm"
        >
          <Printer className="w-4 h-4" /> Print All Invoices
        </button>
      </div>

      <div className="p-3 bg-amber-50/50 border border-amber-500/10 text-neutral-600 text-xs font-mono rounded-lg flex items-start gap-2 print:hidden">
        <HelpCircle className="w-4 h-4 text-copper shrink-0 mt-0.5" />
        <div>
          <strong>Print Advice:</strong> In your browser's Print Options, check <strong>"Background graphics"</strong> to display the color tags, backgrounds, and footers correctly. Set <strong>Margins to "None"</strong> for standard printing.
        </div>
      </div>

      {/* Screen Preview Container */}
      <div className="space-y-12 bg-neutral-100/40 p-2 sm:p-6 rounded-xl border border-line/40 print:bg-white print:border-none print:p-0">
        {ordersToPrint.map((o) => {
          const images = ordersImages[o.id] || {};
          const isAdvance = o.orderType === 'Advance';

          return (
            <div
              key={o.id}
              className="bg-white border border-line/80 shadow-md rounded-xl mx-auto p-6 sm:p-10 max-w-[900px] text-char relative overflow-hidden print:border-none print:shadow-none print:p-0 print:m-0 page-break-after-always"
              style={{ fontFamily: "'Inter', sans-serif" }}
            >
              {/* Top Row: Logo, Brand & Meta */}
              <div className="flex flex-col sm:flex-row justify-between items-start gap-4 pb-6 mb-6 border-b-2 border-copper">
                {/* Logo & Slogan */}
                <div className="flex items-center gap-3.5">
                  <div className="relative w-14 h-14 border-2 border-copper rounded-xl flex items-center justify-center font-mono font-bold text-2xl tracking-tighter text-char shrink-0 shadow-sm bg-paper/10">
                    <span className="text-char select-none">LL</span>
                    <div className="absolute -bottom-1 -right-1 bg-white p-0.5 rounded-full border border-copper/10">
                      <Sparkles className="w-3.5 h-3.5 text-copper animate-pulse" />
                    </div>
                  </div>
                  <div>
                    <h1 className="font-mono text-2xl sm:text-3xl font-extrabold tracking-wider text-char-soft">
                      LASHKY <span className="text-copper">LASER</span>
                    </h1>
                    <p className="text-[10px] text-neutral-400 font-mono tracking-widest uppercase mt-0.5 font-medium">
                      Personalized Engravings & Gifts
                    </p>
                  </div>
                </div>

                {/* Date & Mode block */}
                <div className="text-left sm:text-right flex flex-col sm:items-end gap-1.5 shrink-0">
                  <div className="flex items-center gap-2 font-mono text-sm">
                    <span className="text-neutral-400 font-medium">ORDER ID:</span>
                    <span className="bg-[#4A2F1B] text-white px-2.5 py-0.5 rounded text-xs font-bold font-mono tracking-wider">
                      #{o.id.slice(-6).toUpperCase()}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 font-mono text-sm">
                    <span className="text-neutral-400 font-medium">DATE:</span>
                    <span className="text-char-soft font-bold">{o.orderDate}</span>
                  </div>
                  
                  <span
                    className={`inline-block font-mono text-xs font-extrabold px-3 py-1 rounded-md mt-1 border tracking-wider uppercase ${
                      isAdvance 
                        ? 'bg-amber-50 text-copper border-copper/20' 
                        : 'bg-[#DDF4E4] text-[#2E5B37] border-[#bfe6cb]'
                    }`}
                  >
                    {o.orderType}
                  </span>
                </div>
              </div>

              {/* Customer and Delivery info Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
                {/* Customer Name */}
                <div className="flex items-center gap-3 p-3 bg-neutral-50/50 rounded-lg border border-neutral-100">
                  <div className="w-9 h-9 bg-copper rounded-full flex items-center justify-center text-white shrink-0">
                    <User className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="block font-mono text-[9px] uppercase text-neutral-400 tracking-wider font-bold">
                      Customer Name
                    </span>
                    <span className="font-bold text-char text-base leading-tight">{o.customerName}</span>
                  </div>
                </div>

                {/* Phone Number */}
                <div className="flex items-center gap-3 p-3 bg-neutral-50/50 rounded-lg border border-neutral-100">
                  <div className="w-9 h-9 bg-copper rounded-full flex items-center justify-center text-white shrink-0">
                    <Phone className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="block font-mono text-[9px] uppercase text-neutral-400 tracking-wider font-bold">
                      Phone Number
                    </span>
                    <span className="font-mono text-char text-base font-bold leading-tight">{o.phone || '—'}</span>
                  </div>
                </div>

                {/* City / Region */}
                <div className="flex items-center gap-3 p-3 bg-neutral-50/50 rounded-lg border border-neutral-100">
                  <div className="w-9 h-9 bg-copper rounded-full flex items-center justify-center text-white shrink-0">
                    <MapPin className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="block font-mono text-[9px] uppercase text-neutral-400 tracking-wider font-bold">
                      City / Region
                    </span>
                    <span className="font-bold text-char text-base leading-tight">{o.city}</span>
                  </div>
                </div>

                {/* Full Delivery Address */}
                <div className="flex items-center gap-3 p-3 bg-neutral-50/50 rounded-lg border border-neutral-100">
                  <div className="w-9 h-9 bg-copper rounded-full flex items-center justify-center text-white shrink-0">
                    <Truck className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="block font-mono text-[9px] uppercase text-neutral-400 tracking-wider font-bold">
                      Full Delivery Address
                    </span>
                    <span className="font-bold text-char-soft text-sm leading-tight block truncate max-w-[280px]" title={o.address}>
                      {o.address}
                    </span>
                  </div>
                </div>
              </div>

              {/* Products Ordered Segment */}
              <div className="space-y-4 mb-6">
                {/* Header Bar */}
                <div className="relative inline-block">
                  <div className="bg-gradient-to-r from-[#4A2F1B] to-[#C97B3D] text-white px-5 py-2.5 rounded-r-none rounded-l-md font-mono text-xs font-bold uppercase tracking-wider shadow-sm flex items-center gap-2">
                    PRODUCTS ORDERED LIST
                  </div>
                  {/* Decorative Slanted Border */}
                  <div className="absolute right-[-15px] top-0 bottom-0 w-[16px] bg-[#C97B3D] transform skew-x-[20deg] origin-top-left z-0"></div>
                </div>

                {/* Product items loop */}
                <div className="border border-neutral-200/80 rounded-xl overflow-hidden shadow-sm bg-neutral-50/20 divide-y divide-neutral-200/80">
                  {o.items.map((item, idx) => {
                    const itemImgs = images[item.itemId] || [];
                    return (
                      <div
                        key={item.itemId}
                        className="p-5 space-y-4 bg-white print:break-inside-avoid"
                      >
                        {/* Title Bar of Product */}
                        <div className="flex justify-between items-center bg-[#FCFAF7] border border-neutral-100 rounded-lg p-2 px-3">
                          <div className="flex items-center gap-2.5">
                            <span className="bg-[#4A2F1B] text-white w-7 h-7 rounded-md font-mono text-xs font-extrabold flex items-center justify-center">
                              {String(idx + 1).padStart(2, '0')}
                            </span>
                            <span className="font-sans text-sm font-semibold text-char-soft">
                              Model:{' '}
                              <strong className="text-copper font-bold text-base">
                                {item.model}
                              </strong>
                              {item.variant && (
                                <span className="text-neutral-500 font-normal"> ({item.variant})</span>
                              )}
                            </span>
                          </div>
                          <span className="font-mono text-sm text-neutral-600 font-medium">
                            {item.qty} × Rs {item.price.toLocaleString()} ={' '}
                            <strong className="text-char-soft font-bold text-base">
                              Rs {(item.qty * item.price).toLocaleString()}
                            </strong>
                          </span>
                        </div>

                        {/* Customization Grid */}
                        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5 text-xs">
                          {item.mainHeading && (
                            <div className="p-2 bg-neutral-50 rounded-lg border border-neutral-100/80">
                              <span className="block font-mono text-[8px] text-neutral-400 uppercase tracking-wider font-bold mb-0.5">
                                Main Heading
                              </span>
                              <span className="font-bold text-char-soft block truncate">{item.mainHeading}</span>
                            </div>
                          )}
                          {item.secondName && (
                            <div className="p-2 bg-neutral-50 rounded-lg border border-neutral-100/80">
                              <span className="block font-mono text-[8px] text-neutral-400 uppercase tracking-wider font-bold mb-0.5">
                                Second Name
                              </span>
                              <span className="font-bold text-char-soft block truncate">{item.secondName}</span>
                            </div>
                          )}
                          {item.designation && (
                            <div className="p-2 bg-neutral-50 rounded-lg border border-neutral-100/80">
                              <span className="block font-mono text-[8px] text-neutral-400 uppercase tracking-wider font-bold mb-0.5">
                                Designation
                              </span>
                              <span className="text-neutral-600 block truncate">{item.designation}</span>
                            </div>
                          )}
                          {item.pencilName && (
                            <div className="p-2 bg-neutral-50 rounded-lg border border-neutral-100/80">
                              <span className="block font-mono text-[8px] text-neutral-400 uppercase tracking-wider font-bold mb-0.5">
                                Pencil Name
                              </span>
                              <span className="text-neutral-600 block truncate">{item.pencilName}</span>
                            </div>
                          )}
                          {item.phoneOnPlate && (
                            <div className="p-2 bg-neutral-50 rounded-lg border border-neutral-100/80">
                              <span className="block font-mono text-[8px] text-neutral-400 uppercase tracking-wider font-bold mb-0.5">
                                Plate Phone
                              </span>
                              <span className="font-mono text-neutral-600 block truncate font-bold">{item.phoneOnPlate}</span>
                            </div>
                          )}
                        </div>

                        {/* Engraving Description */}
                        {item.description && (
                          <div className="p-3 bg-[#FCFAF7] rounded-lg border border-neutral-200/50 text-xs">
                            <span className="block font-mono text-[9px] text-copper uppercase tracking-wider font-bold mb-1">
                              Engraving Details
                            </span>
                            <span className="text-char-soft font-mono font-medium leading-relaxed">
                              {item.description}
                            </span>
                          </div>
                        )}

                        {/* Attached reference designs */}
                        {itemImgs.length > 0 && (
                          <div className="space-y-1.5">
                            <span className="block font-mono text-[8px] text-neutral-400 uppercase tracking-wider font-bold">
                              Reference Designs Attached
                            </span>
                            <div className="flex flex-wrap gap-2">
                              {itemImgs.map((img, imgIdx) => (
                                <img
                                  key={imgIdx}
                                  src={img}
                                  alt="Reference Attached Design"
                                  className="w-20 h-16 object-cover border border-neutral-200 rounded-lg shadow-sm"
                                />
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Decorative dotted separator line */}
              <div className="border-t border-dashed border-neutral-300 my-6"></div>

              {/* Notes & Invoice Total Bottom Block */}
              <div className="flex flex-col sm:flex-row justify-between items-stretch gap-6 mb-8">
                {/* Special Instructions block */}
                <div className="flex-1 min-w-[220px]">
                  {o.notes && (
                    <div className="flex items-start gap-2.5">
                      <div className="w-8 h-8 bg-neutral-100 rounded-lg flex items-center justify-center text-neutral-500 shrink-0">
                        <FileText className="w-4.5 h-4.5" />
                      </div>
                      <div>
                        <span className="block font-mono text-[9px] text-neutral-400 uppercase tracking-wider font-bold">
                          Special Order Instructions
                        </span>
                        <p className="text-xs text-char-soft italic mt-0.5 leading-relaxed font-mono font-medium">
                          {o.notes}
                        </p>
                      </div>
                    </div>
                  )}
                </div>

                {/* Beautiful Cream Total Box */}
                <div className="relative border border-copper/35 bg-[#FDFBF7] rounded-xl p-4.5 px-6 sm:w-80 shrink-0 flex flex-col justify-center overflow-hidden">
                  {/* Subtle vector sunburst/laser spark background pattern on right */}
                  <div className="absolute right-2 bottom-1/2 translate-y-1/2 opacity-15 pointer-events-none select-none">
                    <svg width="100" height="100" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <path d="M50 0L50 100M0 50L100 50M15 15L85 85M15 85L85 15" stroke="#C97B3D" strokeWidth="2" strokeDasharray="3 3" />
                      <circle cx="50" cy="50" r="10" fill="#C97B3D" />
                    </svg>
                  </div>
                  
                  <span className="block font-mono text-[10px] text-copper uppercase tracking-widest font-extrabold">
                    Invoice Total Value
                  </span>
                  <span className="block text-2xl sm:text-3xl font-extrabold text-[#4A2F1B] font-sans mt-1">
                    Rs {o.total.toLocaleString()}
                  </span>
                </div>
              </div>

              {/* Black / Dark Grey Print-Grade Footer Banner */}
              <div className="bg-[#1C1B19] text-[#D8CFC0] rounded-xl p-5 grid grid-cols-1 md:grid-cols-3 gap-6 items-center">
                {/* Column 1: Contacts info */}
                <div className="space-y-1.5 text-xs font-mono">
                  <div className="flex items-center gap-2 text-neutral-300">
                    <Phone className="w-3.5 h-3.5 text-copper-glow" />
                    <span>03076542923</span>
                  </div>
                  <div className="flex items-center gap-2 text-neutral-300">
                    <Mail className="w-3.5 h-3.5 text-copper-glow" />
                    <span>lashkylaser@gmail.com</span>
                  </div>
                  <div className="flex items-center gap-2 text-neutral-300 font-medium">
                    <MapPin className="w-3.5 h-3.5 text-copper-glow" />
                    <span>Multan, Pakistan</span>
                  </div>
                </div>

                {/* Column 2: Custom Mockup QR Code */}
                <div className="flex justify-center md:border-x md:border-neutral-700/80 py-1.5">
                  <div className="bg-white p-1.5 rounded-lg inline-block shadow-sm">
                    <QrCode className="w-12 h-12 text-char" strokeWidth={1.5} />
                  </div>
                </div>

                {/* Column 3: Trust messages */}
                <div className="text-center md:text-right space-y-1">
                  <span className="block font-mono text-[9px] uppercase tracking-widest text-[#9C948A] font-extrabold">
                    THANK YOU FOR YOUR ORDER!
                  </span>
                  <span 
                    className="block text-lg text-copper-glow italic font-medium"
                    style={{ fontFamily: "Georgia, serif" }}
                  >
                    We Appreciate Your Trust.
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
