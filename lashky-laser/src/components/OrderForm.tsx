import React, { useState, useEffect } from 'react';
import { Plus, Trash2, Upload, AlertCircle, X, HelpCircle, Check } from 'lucide-react';
import { Order, ProductItem, DEFAULT_MODELS, Model } from '../types';
import { storage } from '../lib/storage';

interface OrderFormProps {
  editingOrder: Order | null;
  onSave: (order: Order, imagesMap: Record<string, string[]>) => void;
  onCancelEdit: () => void;
}

const MAX_IMAGES_PER_ITEM = 5;

export default function OrderForm({ editingOrder, onSave, onCancelEdit }: OrderFormProps) {
  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [city, setCity] = useState('');
  const [orderDate, setOrderDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [address, setAddress] = useState('');
  const [orderType, setOrderType] = useState<'COD' | 'Advance'>('COD');
  const [notes, setNotes] = useState('');
  
  // Product list for the form
  const [items, setItems] = useState<ProductItem[]>([]);
  // itemId -> array of compressed base64 images
  const [itemImages, setItemImages] = useState<Record<string, string[]>>({});

  // Validation errors
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Reset form to defaults or load editing order
  useEffect(() => {
    if (editingOrder) {
      setCustomerName(editingOrder.customerName);
      setPhone(editingOrder.phone);
      setCity(editingOrder.city);
      setOrderDate(editingOrder.orderDate);
      setAddress(editingOrder.address);
      setOrderType(editingOrder.orderType);
      setNotes(editingOrder.notes);
      setItems(JSON.parse(JSON.stringify(editingOrder.items))); // Deep clone

      // Load associated images
      const loadedImages = storage.getOrderImages(editingOrder.id);
      setItemImages(loadedImages);
    } else {
      setCustomerName('');
      setPhone('');
      setCity('');
      setOrderDate(new Date().toISOString().slice(0, 10));
      setAddress('');
      setOrderType('COD');
      setNotes('');
      
      // Default with one empty item
      const defaultItemId = `item_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
      const defaultModel = DEFAULT_MODELS[0];
      setItems([
        {
          itemId: defaultItemId,
          model: defaultModel.code,
          variant: defaultModel.variant,
          price: defaultModel.price,
          qty: 1,
          mainHeading: '',
          secondName: '',
          designation: '',
          pencilName: '',
          phoneOnPlate: '',
          description: '',
        }
      ]);
      setItemImages({ [defaultItemId]: [] });
    }
    setErrors({});
  }, [editingOrder]);

  const generateUid = (prefix: string) => {
    return `${prefix}_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
  };

  const addProductItem = () => {
    const newItemId = generateUid('item');
    const defaultModel = DEFAULT_MODELS[0];
    
    setItems([
      ...items,
      {
        itemId: newItemId,
        model: defaultModel.code,
        variant: defaultModel.variant,
        price: defaultModel.price,
        qty: 1,
        mainHeading: '',
        secondName: '',
        designation: '',
        pencilName: '',
        phoneOnPlate: '',
        description: '',
      }
    ]);
    setItemImages({
      ...itemImages,
      [newItemId]: []
    });
  };

  const removeProductItem = (itemId: string) => {
    if (items.length <= 1) {
      alert("At least one product is required in an order.");
      return;
    }
    setItems(items.filter(it => it.itemId !== itemId));
    const updatedImages = { ...itemImages };
    delete updatedImages[itemId];
    setItemImages(updatedImages);
  };

  const handleItemFieldChange = (itemId: string, field: keyof ProductItem, value: any) => {
    setItems(items.map(it => {
      if (it.itemId === itemId) {
        const updated = { ...it, [field]: value };
        // If they change model, auto-populate default price
        if (field === 'model') {
          const selectedModel = DEFAULT_MODELS.find(m => m.code === value);
          if (selectedModel) {
            updated.price = selectedModel.price;
            updated.variant = selectedModel.variant;
          }
        }
        return updated;
      }
      return it;
    }));
  };

  // Image compressor helper inside the React scope
  const compressImage = (file: File, maxDim = 900, quality = 0.65): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        const img = new Image();
        img.onload = () => {
          let { width, height } = img;
          if (width > maxDim || height > maxDim) {
            const scale = maxDim / Math.max(width, height);
            width = Math.round(width * scale);
            height = Math.round(height * scale);
          }
          const canvas = document.createElement('canvas');
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          if (ctx) {
            ctx.drawImage(img, 0, 0, width, height);
            resolve(canvas.toDataURL('image/jpeg', quality));
          } else {
            reject(new Error('Canvas creation failed'));
          }
        };
        img.onerror = () => reject(new Error('Image reading failed'));
        img.src = reader.result as string;
      };
      reader.onerror = () => reject(new Error('File reading failed'));
      reader.readAsDataURL(file);
    });
  };

  const handleImageUpload = async (itemId: string, files: FileList | null) => {
    if (!files) return;
    const filesArray = Array.from(files);
    const currentImgs = itemImages[itemId] || [];
    const remainingCount = MAX_IMAGES_PER_ITEM - currentImgs.length;
    
    if (remainingCount <= 0) {
      alert(`Max ${MAX_IMAGES_PER_ITEM} images allowed per product.`);
      return;
    }

    const toProcess = filesArray.slice(0, remainingCount);
    const newCompressedList: string[] = [];

    for (const file of toProcess) {
      try {
        const compressed = await compressImage(file);
        newCompressedList.push(compressed);
      } catch (err) {
        console.error("Image processing error", err);
      }
    }

    setItemImages({
      ...itemImages,
      [itemId]: [...currentImgs, ...newCompressedList]
    });
  };

  const removeImage = (itemId: string, indexToRemove: number) => {
    setItemImages({
      ...itemImages,
      [itemId]: (itemImages[itemId] || []).filter((_, idx) => idx !== indexToRemove)
    });
  };

  const calculateTotal = () => {
    return items.reduce((sum, item) => sum + (item.price * item.qty), 0);
  };

  const validate = (): boolean => {
    const tempErrors: Record<string, string> = {};
    if (!customerName.trim()) tempErrors.customerName = 'Customer Name is required';
    if (!city.trim()) tempErrors.city = 'City name is required';
    if (!address.trim()) tempErrors.address = 'Full delivery address is required';
    
    // Check items validity
    const invalidItems = items.some(it => !it.model || it.qty <= 0 || it.price < 0);
    if (invalidItems) {
      tempErrors.items = 'Please ensure all items have a valid price and quantity greater than 0';
    }

    setErrors(tempErrors);
    return Object.keys(tempErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) {
      return;
    }

    const orderTotal = calculateTotal();
    const orderRecord: Order = {
      id: editingOrder ? editingOrder.id : generateUid('ord'),
      createdAt: editingOrder ? editingOrder.createdAt : new Date().toISOString(),
      orderDate,
      orderType,
      customerName: customerName.trim(),
      phone: phone.trim(),
      city: city.trim(),
      address: address.trim(),
      items: items.map(it => ({ ...it, qty: Number(it.qty), price: Number(it.price) })),
      total: orderTotal,
      notes: notes.trim()
    };

    onSave(orderRecord, itemImages);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6" id="order-form-root">
      <div className="flex justify-between items-center border-b border-line pb-4 mb-2">
        <h2 className="font-mono text-base font-bold uppercase tracking-wider text-char-soft">
          {editingOrder ? `🖊️ Edit Order - ${editingOrder.customerName}` : '📋 Create New Order'}
        </h2>
        {editingOrder && (
          <button
            type="button"
            onClick={onCancelEdit}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-paper hover:bg-line text-char-soft font-mono text-xs rounded transition border border-line"
          >
            <X className="w-3.5 h-3.5" /> Cancel Edit
          </button>
        )}
      </div>

      {/* Customer Info Section */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block font-mono text-xs uppercase tracking-wider text-neutral-500 mb-1">
            Customer Name <span className="text-err">*</span>
          </label>
          <input
            type="text"
            value={customerName}
            onChange={(e) => setCustomerName(e.target.value)}
            placeholder="e.g. Ahmed Raza"
            className={`w-full p-3 bg-white border rounded text-char outline-none transition focus:border-copper focus:ring-2 focus:ring-copper/10 ${
              errors.customerName ? 'border-err ring-2 ring-err/10' : 'border-line'
            }`}
          />
          {errors.customerName && (
            <p className="mt-1 font-mono text-[11px] text-err flex items-center gap-1">
              <AlertCircle className="w-3.5 h-3.5" /> {errors.customerName}
            </p>
          )}
        </div>

        <div>
          <label className="block font-mono text-xs uppercase tracking-wider text-neutral-500 mb-1">
            Phone Number
          </label>
          <input
            type="text"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="e.g. 0300-1234567"
            className="w-full p-3 bg-white border border-line rounded text-char outline-none transition focus:border-copper"
          />
        </div>

        <div>
          <label className="block font-mono text-xs uppercase tracking-wider text-neutral-500 mb-1">
            City <span className="text-err">*</span>
          </label>
          <input
            type="text"
            value={city}
            onChange={(e) => setCity(e.target.value)}
            placeholder="e.g. Multan"
            className={`w-full p-3 bg-white border rounded text-char outline-none transition focus:border-copper focus:ring-2 focus:ring-copper/10 ${
              errors.city ? 'border-err ring-2 ring-err/10' : 'border-line'
            }`}
          />
          {errors.city && (
            <p className="mt-1 font-mono text-[11px] text-err flex items-center gap-1">
              <AlertCircle className="w-3.5 h-3.5" /> {errors.city}
            </p>
          )}
        </div>

        <div>
          <label className="block font-mono text-xs uppercase tracking-wider text-neutral-500 mb-1">
            Order Date
          </label>
          <input
            type="date"
            value={orderDate}
            onChange={(e) => setOrderDate(e.target.value)}
            className="w-full p-3 bg-white border border-line rounded text-char outline-none transition focus:border-copper"
          />
        </div>
      </div>

      <div>
        <label className="block font-mono text-xs uppercase tracking-wider text-neutral-500 mb-1">
          Full Address <span className="text-err">*</span>
        </label>
        <textarea
          value={address}
          onChange={(e) => setAddress(e.target.value)}
          rows={2}
          placeholder="House / street / area / nearby landmark"
          className={`w-full p-3 bg-white border rounded text-char outline-none transition focus:border-copper focus:ring-2 focus:ring-copper/10 ${
            errors.address ? 'border-err ring-2 ring-err/10' : 'border-line'
          }`}
        />
        {errors.address && (
          <p className="mt-1 font-mono text-[11px] text-err flex items-center gap-1">
            <AlertCircle className="w-3.5 h-3.5" /> {errors.address}
          </p>
        )}
      </div>

      {/* Order Type Selector */}
      <div>
        <label className="block font-mono text-xs uppercase tracking-wider text-neutral-500 mb-2">
          Order Type
        </label>
        <div className="flex gap-4">
          <label
            className={`flex-1 flex items-center gap-2 border p-3 rounded cursor-pointer transition select-none ${
              orderType === 'COD'
                ? 'border-copper bg-copper/5 text-copper font-medium'
                : 'border-line bg-white hover:bg-paper/50'
            }`}
          >
            <input
              type="radio"
              name="orderType"
              value="COD"
              checked={orderType === 'COD'}
              onChange={() => setOrderType('COD')}
              className="accent-copper"
            />
            Cash on Delivery (COD)
          </label>
          <label
            className={`flex-1 flex items-center gap-2 border p-3 rounded cursor-pointer transition select-none ${
              orderType === 'Advance'
                ? 'border-copper bg-copper/5 text-copper font-medium'
                : 'border-line bg-white hover:bg-paper/50'
            }`}
          >
            <input
              type="radio"
              name="orderType"
              value="Advance"
              checked={orderType === 'Advance'}
              onChange={() => setOrderType('Advance')}
              className="accent-copper"
            />
            Advance Payment
          </label>
        </div>
      </div>

      {/* Product List Wrap */}
      <div>
        <div className="flex justify-between items-center mb-3">
          <label className="block font-mono text-xs uppercase tracking-wider text-neutral-500 font-bold">
            Products Ordered
          </label>
          <button
            type="button"
            onClick={addProductItem}
            className="flex items-center gap-1 px-3 py-1 bg-char hover:bg-char-soft text-paper text-xs font-mono rounded transition cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" /> Add Product
          </button>
        </div>

        {errors.items && (
          <div className="p-3 bg-err/10 border border-err/30 text-err text-xs font-mono rounded mb-4 flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            {errors.items}
          </div>
        )}

        <div className="space-y-4">
          {items.map((item, idx) => (
            <div key={item.itemId} className="border border-line rounded-lg overflow-hidden bg-paper/30">
              <div className="flex justify-between items-center bg-line/40 px-4 py-2 border-b border-line">
                <span className="font-mono text-xs font-bold text-char-soft">Product #{idx + 1}</span>
                {items.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeProductItem(item.itemId)}
                    className="flex items-center gap-1 py-1 px-2 border border-err/20 text-err hover:bg-err hover:text-white rounded text-xs transition font-mono cursor-pointer"
                  >
                    <Trash2 className="w-3 h-3" /> Remove
                  </button>
                )}
              </div>

              <div className="p-4 space-y-4">
                {/* Selection Top row */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  <div>
                    <label className="block font-mono text-[10px] uppercase text-neutral-500 mb-1">Model / Design</label>
                    <select
                      value={item.model}
                      onChange={(e) => handleItemFieldChange(item.itemId, 'model', e.target.value)}
                      className="w-full p-2 bg-white border border-line rounded text-xs outline-none focus:border-copper"
                    >
                      {DEFAULT_MODELS.map(m => (
                        <option key={m.code} value={m.code}>
                          {m.code} {m.variant ? `(${m.variant})` : ''} - Rs {m.price.toLocaleString()}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block font-mono text-[10px] uppercase text-neutral-500 mb-1">Price (Rs)</label>
                    <input
                      type="number"
                      value={item.price}
                      min="0"
                      onChange={(e) => handleItemFieldChange(item.itemId, 'price', Number(e.target.value))}
                      className="w-full p-2 bg-white border border-line rounded text-xs outline-none focus:border-copper"
                    />
                  </div>
                  <div>
                    <label className="block font-mono text-[10px] uppercase text-neutral-500 mb-1">Quantity</label>
                    <input
                      type="number"
                      value={item.qty}
                      min="1"
                      onChange={(e) => handleItemFieldChange(item.itemId, 'qty', Number(e.target.value))}
                      className="w-full p-2 bg-white border border-line rounded text-xs outline-none focus:border-copper"
                    />
                  </div>
                </div>

                {/* Customization Grid */}
                <div className="border-t border-line/50 pt-3">
                  <span className="block font-mono text-[10px] uppercase tracking-wider text-neutral-400 mb-2">
                    ⚡ Name Plate Customizations
                  </span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                    <div>
                      <input
                        type="text"
                        placeholder="Main Name (heading)"
                        value={item.mainHeading}
                        onChange={(e) => handleItemFieldChange(item.itemId, 'mainHeading', e.target.value)}
                        className="w-full p-2 bg-white border border-line rounded text-xs outline-none focus:border-copper"
                      />
                    </div>
                    <div>
                      <input
                        type="text"
                        placeholder="Second Name (sub-heading)"
                        value={item.secondName}
                        onChange={(e) => handleItemFieldChange(item.itemId, 'secondName', e.target.value)}
                        className="w-full p-2 bg-white border border-line rounded text-xs outline-none focus:border-copper"
                      />
                    </div>
                    <div>
                      <input
                        type="text"
                        placeholder="Designation"
                        value={item.designation}
                        onChange={(e) => handleItemFieldChange(item.itemId, 'designation', e.target.value)}
                        className="w-full p-2 bg-white border border-line rounded text-xs outline-none focus:border-copper"
                      />
                    </div>
                    <div>
                      <input
                        type="text"
                        placeholder="Pencil Name"
                        value={item.pencilName}
                        onChange={(e) => handleItemFieldChange(item.itemId, 'pencilName', e.target.value)}
                        className="w-full p-2 bg-white border border-line rounded text-xs outline-none focus:border-copper"
                      />
                    </div>
                    <div>
                      <input
                        type="text"
                        placeholder="Phone Number on Plate"
                        value={item.phoneOnPlate}
                        onChange={(e) => handleItemFieldChange(item.itemId, 'phoneOnPlate', e.target.value)}
                        className="w-full p-2 bg-white border border-line rounded text-xs outline-none focus:border-copper"
                      />
                    </div>
                    <div>
                      <textarea
                        placeholder="Engraving details / notes..."
                        value={item.description}
                        onChange={(e) => handleItemFieldChange(item.itemId, 'description', e.target.value)}
                        rows={1}
                        className="w-full p-2 bg-white border border-line rounded text-xs outline-none focus:border-copper"
                      />
                    </div>
                  </div>
                </div>

                {/* Upload Section */}
                <div className="border-t border-line/50 pt-3">
                  <span className="block font-mono text-[10px] uppercase tracking-wider text-neutral-400 mb-2">
                    🖼️ Product reference images ({itemImages[item.itemId]?.length || 0} / {MAX_IMAGES_PER_ITEM})
                  </span>
                  
                  <div className="flex flex-wrap gap-2 items-center">
                    {/* Thumbs */}
                    {(itemImages[item.itemId] || []).map((imgUrl, imgIdx) => (
                      <div key={imgIdx} className="relative w-14 h-14 border border-line rounded overflow-hidden group">
                        <img src={imgUrl} alt="uploaded reference" className="w-full h-full object-cover" />
                        <button
                          type="button"
                          onClick={() => removeImage(item.itemId, imgIdx)}
                          className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 flex items-center justify-center text-white transition-opacity duration-150 cursor-pointer"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    ))}

                    {/* Upload box */}
                    {(itemImages[item.itemId] || []).length < MAX_IMAGES_PER_ITEM && (
                      <label className="w-14 h-14 border border-dashed border-neutral-400 hover:border-copper rounded flex flex-col items-center justify-center cursor-pointer transition bg-white text-neutral-400 hover:text-copper">
                        <Upload className="w-4 h-4" />
                        <span className="text-[8px] font-mono mt-1 font-bold">ADD</span>
                        <input
                          type="file"
                          accept="image/*"
                          multiple
                          className="hidden"
                          onChange={(e) => handleImageUpload(item.itemId, e.target.files)}
                        />
                      </label>
                    )}
                  </div>
                  <span className="block text-[10px] text-neutral-400 font-mono mt-1">
                    Maximum {MAX_IMAGES_PER_ITEM} images. Auto-compressed for rapid rendering.
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Global Order notes */}
      <div>
        <label className="block font-mono text-xs uppercase tracking-wider text-neutral-500 mb-1">
          Special Order Instructions / Delivery Notes (optional)
        </label>
        <textarea
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          rows={2}
          placeholder="e.g. deliver after 4 PM, call customer before arriving, discount applied, etc."
          className="w-full p-3 bg-white border border-line rounded text-char outline-none transition focus:border-copper"
        />
      </div>

      {/* Total & Action row */}
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center pt-4 border-t border-line gap-4">
        <div className="font-mono">
          <span className="text-neutral-500 text-sm">Grand Total: </span>
          <span className="text-xl font-bold text-copper ml-2">Rs {calculateTotal().toLocaleString()}</span>
        </div>
        <div className="flex gap-2">
          {editingOrder && (
            <button
              type="button"
              onClick={onCancelEdit}
              className="flex-1 sm:flex-initial px-5 py-3 border border-line text-char-soft font-mono font-bold text-sm rounded bg-white hover:bg-paper transition"
            >
              Cancel
            </button>
          )}
          <button
            type="submit"
            className="flex-1 sm:flex-initial px-6 py-3 bg-copper hover:bg-copper/90 text-white font-mono font-bold text-sm rounded transition cursor-pointer flex items-center justify-center gap-2"
          >
            <Check className="w-4 h-4" />
            {editingOrder ? 'Update Order' : 'Save Order'}
          </button>
        </div>
      </div>
    </form>
  );
}
