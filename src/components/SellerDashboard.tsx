import React, { useEffect, useRef, useState } from 'react';
import {
  BellRing,
  CheckCircle2,
  Clock,
  Eye,
  ImagePlus,
  LogOut,
  MapPin,
  Plus,
  RotateCcw,
  Store,
  Trash2,
  Wallet,
  XCircle,
} from 'lucide-react';
import {
  CanteenStall,
  ClaimOrder,
  DishArtType,
  MealCategory,
  MealItem,
} from '../data/canteenData';
import { DishIllustration } from './DishIllustration';

interface SellerDashboardProps {
  stall: CanteenStall;
  sellerUsername: string;
  meals: MealItem[];
  orders: ClaimOrder[];
  onToggleStallOpen: (stallId: number) => void;
  onToggleMealAvailability: (mealId: string) => void;
  onUpdateMealPrice: (mealId: string, newPrice: number) => void;
  onUpdateMealImage: (mealId: string, imageUrl: string | undefined) => void;
  onAddMealItem: (item: MealItem) => void;
  onMarkOrderReady: (orderCode: string) => void;
  onSimulateIncomingOrder: (stallId: number) => void;
  onPreviewBuyerMenu: (stallId: number) => void;
  onLogout: () => void;
}

const CATEGORY_OPTIONS: MealCategory[] = ['Rice Meals', 'Snacks', 'Beverages'];

function getDefaultArtType(category: MealCategory): DishArtType {
  if (category === 'Beverages') return 'cold-drink';
  if (category === 'Snacks') return 'merienda';
  return 'rice-bowl';
}

async function compressImageFileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read selected image file.'));
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      if (!result) {
        reject(new Error('Invalid image data.'));
        return;
      }

      const img = new Image();
      img.onerror = () => resolve(result);
      img.onload = () => {
        const maxWidth = 640;
        const maxHeight = 480;
        let { width, height } = img;

        if (width > maxWidth || height > maxHeight) {
          const ratio = Math.min(maxWidth / width, maxHeight / height);
          width = Math.round(width * ratio);
          height = Math.round(height * ratio);
        }

        try {
          const canvas = document.createElement('canvas');
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          if (!ctx) {
            resolve(result);
            return;
          }
          ctx.fillStyle = '#FFFFFF';
          ctx.fillRect(0, 0, width, height);
          ctx.drawImage(img, 0, 0, width, height);
          resolve(canvas.toDataURL('image/jpeg', 0.82));
        } catch {
          resolve(result);
        }
      };
      img.src = result;
    };
    reader.readAsDataURL(file);
  });
}

export const SellerDashboard: React.FC<SellerDashboardProps> = ({
  stall,
  sellerUsername,
  meals,
  orders,
  onToggleStallOpen,
  onToggleMealAvailability,
  onUpdateMealPrice,
  onUpdateMealImage,
  onAddMealItem,
  onMarkOrderReady,
  onSimulateIncomingOrder,
  onPreviewBuyerMenu,
  onLogout,
}) => {
  const isStallOpen = stall.isOpen !== false;
  const stallMeals = meals.filter((m) => m.stallId === stall.id);
  const incomingOrders = orders.filter((order) =>
    order.items.some((item) => item.stallId === stall.id)
  );
  const preparingCount = incomingOrders.filter(
    (o) => o.status === 'Preparing'
  ).length;

  const [priceDrafts, setPriceDrafts] = useState<Record<string, string>>({});
  const [priceErrors, setPriceErrors] = useState<Record<string, string>>({});
  const [savedNoticeId, setSavedNoticeId] = useState<string | null>(null);
  const [photoNoticeId, setPhotoNoticeId] = useState<string | null>(null);
  const [photoErrorById, setPhotoErrorById] = useState<Record<string, string>>({});

  const [newName, setNewName] = useState('');
  const [newCategory, setNewCategory] = useState<MealCategory>('Rice Meals');
  const [newPrice, setNewPrice] = useState('');
  const [newDescription, setNewDescription] = useState('');
  const [newImageUrl, setNewImageUrl] = useState<string | null>(null);
  const [newImageName, setNewImageName] = useState<string>('');
  const [formError, setFormError] = useState<string | null>(null);
  const [formSuccess, setFormSuccess] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const nextDrafts: Record<string, string> = {};
    stallMeals.forEach((meal) => {
      nextDrafts[meal.id] = String(meal.price);
    });
    setPriceDrafts(nextDrafts);
    setPriceErrors({});
  }, [stall.id, meals]);

  const handlePriceDraftChange = (mealId: string, raw: string) => {
    setPriceDrafts((prev) => ({ ...prev, [mealId]: raw }));
    const trimmed = raw.trim();

    if (trimmed === '') {
      setPriceErrors((prev) => ({
        ...prev,
        [mealId]: 'Please enter a valid price above ₱0',
      }));
      return;
    }

    const isValidFormat = /^\d+(\.\d+)?$/.test(trimmed);
    const parsed = Number(trimmed);
    if (!isValidFormat || !Number.isFinite(parsed) || parsed <= 0) {
      setPriceErrors((prev) => ({
        ...prev,
        [mealId]: 'Please enter a valid price above ₱0',
      }));
      return;
    }

    setPriceErrors((prev) => {
      const next = { ...prev };
      delete next[mealId];
      return next;
    });
    onUpdateMealPrice(mealId, Math.round(parsed));
    setSavedNoticeId(mealId);
    window.setTimeout(() => {
      setSavedNoticeId((curr) => (curr === mealId ? null : curr));
    }, 1500);
  };

  const handleExistingItemPhotoChange = async (
    mealId: string,
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setPhotoErrorById((prev) => ({
        ...prev,
        [mealId]: 'Please choose a PNG, JPG, or WebP image file.',
      }));
      return;
    }

    try {
      const dataUrl = await compressImageFileToDataUrl(file);
      onUpdateMealImage(mealId, dataUrl);
      setPhotoErrorById((prev) => {
        const next = { ...prev };
        delete next[mealId];
        return next;
      });
      setPhotoNoticeId(mealId);
      window.setTimeout(() => {
        setPhotoNoticeId((curr) => (curr === mealId ? null : curr));
      }, 2000);
    } catch {
      setPhotoErrorById((prev) => ({
        ...prev,
        [mealId]: 'Could not load image preview. Try another photo.',
      }));
    } finally {
      e.target.value = '';
    }
  };

  const handleImageFileChange = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setFormError('Please upload a valid image file (PNG, JPG, or WebP).');
      return;
    }

    try {
      const dataUrl = await compressImageFileToDataUrl(file);
      setNewImageUrl(dataUrl);
      setNewImageName(file.name);
      setFormError(null);
    } catch {
      setFormError('Could not load image preview. Please try another photo.');
    }
  };

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = newName.trim();
    const trimmedPrice = newPrice.trim();

    if (!trimmedName) {
      setFormError('Please enter a food name.');
      setFormSuccess(null);
      return;
    }

    const isValidFormat = /^\d+(\.\d+)?$/.test(trimmedPrice);
    const parsedPrice = Number(trimmedPrice);
    if (
      !trimmedPrice ||
      !isValidFormat ||
      !Number.isFinite(parsedPrice) ||
      parsedPrice <= 0
    ) {
      setFormError('Please enter a valid ₱ price above ₱0.');
      setFormSuccess(null);
      return;
    }

    const createdItem: MealItem = {
      id: `custom-${stall.id}-${Date.now()}`,
      stallId: stall.id,
      name: trimmedName,
      description:
        newDescription.trim() ||
        `Freshly prepared ${newCategory.toLowerCase()} option from ${stall.name}.`,
      price: Math.round(parsedPrice),
      category: newCategory,
      dietaryNotes: stall.halalFriendly
        ? ['Halal-friendly']
        : ['Freshly prepared'],
      availability: 'Available',
      servingInfo: '1 regular serving',
      prepMinutes: stall.avgWaitMinutes,
      artType: getDefaultArtType(newCategory),
      imageUrl: newImageUrl ?? undefined,
    };

    onAddMealItem(createdItem);
    setNewName('');
    setNewPrice('');
    setNewDescription('');
    setNewImageUrl(null);
    setNewImageName('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
    setFormError(null);
    setFormSuccess(
      `Added "${createdItem.name}" (₱${createdItem.price}) to ${stall.stallNumber}.`
    );
  };

  const availableCount = stallMeals.filter(
    (m) => m.availability === 'Available'
  ).length;

  return (
    <section
      aria-labelledby="seller-profile-heading"
      className="bg-white py-10 sm:py-14"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-8 space-y-8">
        {/* Stall Profile Header Card */}
        <div className="bg-white border border-[#D4D4D8] rounded-2xl p-6 sm:p-8 shadow-[0_4px_20px_rgba(17,18,23,0.05)]">
          <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-6">
            <div className="min-w-0 space-y-2.5">
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="text-base font-bold text-[#D91B24]">
                  {stall.stallNumber} Profile
                </span>
                <span className="text-base text-[#27272A]">·</span>
                <span className="text-base font-bold text-[#111217]">
                  @{sellerUsername}
                </span>
                <span
                  className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 text-base font-bold rounded-md border ${
                    isStallOpen
                      ? 'bg-emerald-50 text-[#14532D] border-emerald-300'
                      : 'bg-[#FFF1F2] text-[#D91B24] border-[#D91B24]'
                  }`}
                >
                  {isStallOpen ? (
                    <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                  ) : (
                    <XCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                  )}
                  <span>{isStallOpen ? 'Open' : 'Closed'}</span>
                </span>
              </div>

              <h1
                id="seller-profile-heading"
                className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-[#111217]"
                style={{ textWrap: 'balance' }}
              >
                {stall.name}
              </h1>

              <p className="text-base sm:text-lg text-[#27272A] max-w-2xl">
                {stall.specialty}
              </p>

              <div className="pt-1 flex flex-wrap items-center gap-x-5 gap-y-2 text-base text-[#27272A]">
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="w-4 h-4 text-[#D91B24] shrink-0" aria-hidden="true" />
                  <span>{stall.locationNote}</span>
                </span>
                <span className="inline-flex items-center gap-1.5 tabular-nums">
                  <Clock className="w-4 h-4 text-[#D91B24] shrink-0" aria-hidden="true" />
                  <span>{stall.hours}</span>
                </span>
                <span className="tabular-nums">
                  Price range:{' '}
                  <strong className="font-extrabold text-[#111217]">
                    {stall.priceRange}
                  </strong>
                </span>
                <span className="tabular-nums">
                  <strong className="font-extrabold text-[#111217]">
                    {availableCount} of {stallMeals.length}
                  </strong>{' '}
                  items Available
                </span>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <button
                type="button"
                role="switch"
                aria-checked={isStallOpen}
                onClick={() => onToggleStallOpen(stall.id)}
                className={`inline-flex items-center gap-3 px-4 py-2.5 text-base font-bold rounded-xl border transition-colors min-h-[48px] whitespace-nowrap cursor-pointer ${
                  isStallOpen
                    ? 'bg-emerald-50 border-emerald-400 text-[#14532D]'
                    : 'bg-[#FFF1F2] border-[#D91B24] text-[#D91B24]'
                }`}
              >
                <span
                  aria-hidden="true"
                  className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors ${
                    isStallOpen ? 'bg-[#15803D]' : 'bg-[#D91B24]'
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 rounded-full bg-white shadow-sm transition-transform ${
                      isStallOpen ? 'translate-x-6' : 'translate-x-1'
                    }`}
                  />
                </span>
                <span>{isStallOpen ? 'Stall Open' : 'Stall Closed'}</span>
              </button>

              <button
                type="button"
                onClick={() => onPreviewBuyerMenu(stall.id)}
                className="inline-flex items-center gap-2 px-4 py-2.5 text-base font-bold text-[#111217] bg-white border border-[#D4D4D8] hover:border-[#111217] rounded-xl min-h-[48px] whitespace-nowrap cursor-pointer transition-colors"
              >
                <Eye className="w-4 h-4 text-[#D91B24]" aria-hidden="true" />
                <span>Preview Buyer Menu</span>
              </button>

              <button
                type="button"
                onClick={onLogout}
                className="inline-flex items-center gap-2 px-4 py-2.5 text-base font-bold text-[#111217] bg-white border border-[#D4D4D8] hover:border-[#D91B24] hover:text-[#D91B24] rounded-xl min-h-[48px] whitespace-nowrap cursor-pointer transition-colors"
              >
                <LogOut className="w-4 h-4" aria-hidden="true" />
                <span>Log out</span>
              </button>
            </div>
          </div>

          {!isStallOpen && (
            <div
              role="status"
              className="mt-5 p-4 rounded-xl bg-[#FFF1F2] border border-[#D91B24] text-base font-bold text-[#D91B24]"
            >
              {stall.stallNumber} is currently Closed. Buyer view displays a &ldquo;Closed&rdquo; badge and disables ordering for all items in your stall.
            </div>
          )}
        </div>

        {/* Incoming Orders Section */}
        <div
          aria-labelledby="incoming-orders-heading"
          className="bg-white border border-[#D4D4D8] rounded-2xl p-5 sm:p-6 shadow-[0_4px_20px_rgba(17,18,23,0.05)]"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 mb-5 pb-4 border-b border-[#D4D4D8]">
            <div>
              <div className="flex items-center gap-2.5 mb-1">
                <BellRing className="w-5 h-5 text-[#D91B24] shrink-0" aria-hidden="true" />
                <h2
                  id="incoming-orders-heading"
                  className="font-display text-xl sm:text-2xl font-extrabold text-[#111217]"
                >
                  Incoming Orders ({incomingOrders.length})
                </h2>
              </div>
              <p className="text-base text-[#27272A]">
                {preparingCount > 0
                  ? `${preparingCount} ${preparingCount === 1 ? 'order is' : 'orders are'} currently preparing for ${stall.stallNumber}.`
                  : `All incoming orders for ${stall.stallNumber} are up to date.`}
              </p>
            </div>

            <button
              type="button"
              onClick={() => onSimulateIncomingOrder(stall.id)}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-base font-bold text-[#111217] bg-white border border-[#D4D4D8] hover:border-[#111217] rounded-xl min-h-[44px] whitespace-nowrap cursor-pointer transition-colors"
            >
              <Plus className="w-4 h-4 text-[#D91B24]" aria-hidden="true" />
              <span>Add Sample Order</span>
            </button>
          </div>

          {incomingOrders.length === 0 ? (
            <div className="py-6 text-center">
              <p className="text-base text-[#27272A]">
                No incoming orders for {stall.stallNumber} yet. Orders placed by buyers—or added via &ldquo;Add Sample Order&rdquo;—will appear here.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {incomingOrders.map((order) => {
                const stallOrderItems = order.items.filter(
                  (item) => item.stallId === stall.id
                );
                const stallOrderSubtotal = stallOrderItems.reduce(
                  (sum, item) => sum + item.subtotal,
                  0
                );
                const isReady = order.status === 'Ready for Pickup';

                return (
                  <div
                    key={order.orderCode}
                    className={`bg-white rounded-2xl p-5 flex flex-col justify-between gap-4 border-2 ${
                      isReady ? 'border-emerald-300' : 'border-[#D4D4D8]'
                    }`}
                  >
                    <div className="space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-display text-2xl font-extrabold text-[#111217] tabular-nums">
                          {order.orderCode}
                        </span>
                        <span
                          className={`inline-flex items-center gap-1.5 px-3 py-1 text-base font-bold rounded-md border ${
                            isReady
                              ? 'bg-emerald-50 text-[#14532D] border-emerald-300'
                              : 'bg-[#FFF1F2] text-[#D91B24] border-[#D91B24]'
                          }`}
                        >
                          {isReady ? (
                            <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                          ) : (
                            <Clock className="w-4 h-4 shrink-0" aria-hidden="true" />
                          )}
                          <span>{order.status}</span>
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-base text-[#27272A]">
                        <span className="inline-flex items-center gap-1.5 tabular-nums">
                          <Clock className="w-4 h-4 text-[#D91B24]" aria-hidden="true" />
                          <span>
                            Pickup:{' '}
                            <strong className="font-bold text-[#111217]">
                              {order.pickupTime}
                            </strong>
                          </span>
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                          <Wallet className="w-4 h-4 text-[#D91B24]" aria-hidden="true" />
                          <span>
                            Payment:{' '}
                            <strong className="font-bold text-[#111217]">
                              {order.paymentMethod}
                            </strong>
                          </span>
                        </span>
                      </div>

                      <ul className="divide-y divide-[#D4D4D8] border border-[#D4D4D8] rounded-xl bg-white">
                        {stallOrderItems.map((item) => (
                          <li
                            key={`${order.orderCode}-${item.mealId}`}
                            className="px-3.5 py-2.5 flex items-center justify-between gap-2 text-base"
                          >
                            <span className="font-bold text-[#111217]">
                              {item.quantity} × {item.name}
                            </span>
                            <span className="font-extrabold text-[#111217] tabular-nums shrink-0">
                              ₱{item.subtotal}
                            </span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="pt-3 border-t border-[#D4D4D8] flex flex-wrap items-center justify-between gap-3">
                      <span className="text-base text-[#27272A] tabular-nums">
                        Stall total:{' '}
                        <strong className="text-lg font-extrabold text-[#111217]">
                          ₱{stallOrderSubtotal}
                        </strong>
                      </span>

                      <button
                        type="button"
                        disabled={isReady}
                        onClick={() => onMarkOrderReady(order.orderCode)}
                        className={`px-4 py-2.5 text-base font-bold rounded-xl min-h-[44px] whitespace-nowrap transition-colors ${
                          isReady
                            ? 'bg-emerald-50 border border-emerald-300 text-[#14532D] cursor-default'
                            : 'bg-[#D91B24] hover:bg-[#B5141C] text-white cursor-pointer'
                        }`}
                      >
                        {isReady ? 'Marked Ready for Pickup' : 'Mark Ready for Pickup'}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Add New Food Item Form */}
        <form
          onSubmit={handleAddSubmit}
          noValidate
          className="bg-white border border-[#D4D4D8] rounded-2xl p-5 sm:p-6 shadow-[0_4px_20px_rgba(17,18,23,0.05)]"
        >
          <div className="flex items-center gap-2.5 mb-4">
            <Store className="w-5 h-5 text-[#D91B24] shrink-0" aria-hidden="true" />
            <h2 className="font-display text-xl sm:text-2xl font-extrabold text-[#111217]">
              Add New Food Item to {stall.stallNumber}
            </h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label
                  htmlFor="seller-new-name"
                  className="block text-base font-bold text-[#111217] mb-1.5"
                >
                  Food name
                </label>
                <input
                  id="seller-new-name"
                  type="text"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="e.g. Chicken Pastil with Boiled Egg"
                  className="w-full px-4 py-3 text-base font-semibold text-[#111217] placeholder:font-normal placeholder:text-[#52525B] bg-white border border-[#D4D4D8] focus:border-[#111217] rounded-xl outline-none min-h-[48px]"
                />
              </div>

              <div>
                <label
                  htmlFor="seller-new-category"
                  className="block text-base font-bold text-[#111217] mb-1.5"
                >
                  Category
                </label>
                <select
                  id="seller-new-category"
                  value={newCategory}
                  onChange={(e) => setNewCategory(e.target.value as MealCategory)}
                  className="w-full px-4 py-3 text-base font-bold text-[#111217] bg-white border border-[#D4D4D8] rounded-xl min-h-[48px] cursor-pointer"
                >
                  {CATEGORY_OPTIONS.map((category) => (
                    <option key={category} value={category}>
                      {category}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="seller-new-price"
                  className="block text-base font-bold text-[#111217] mb-1.5"
                >
                  Price (₱)
                </label>
                <div className="relative flex items-center">
                  <span
                    aria-hidden="true"
                    className="absolute left-3.5 text-base font-extrabold text-[#111217] pointer-events-none"
                  >
                    ₱
                  </span>
                  <input
                    id="seller-new-price"
                    type="text"
                    inputMode="decimal"
                    value={newPrice}
                    onChange={(e) => setNewPrice(e.target.value)}
                    placeholder="e.g. 55"
                    className="w-full pl-8 pr-4 py-3 text-base font-bold text-[#111217] placeholder:font-normal placeholder:text-[#52525B] bg-white border border-[#D4D4D8] focus:border-[#111217] rounded-xl outline-none tabular-nums min-h-[48px]"
                  />
                </div>
              </div>

              <div className="sm:col-span-2">
                <label
                  htmlFor="seller-new-description"
                  className="block text-base font-bold text-[#111217] mb-1.5"
                >
                  Short description (optional)
                </label>
                <input
                  id="seller-new-description"
                  type="text"
                  value={newDescription}
                  onChange={(e) => setNewDescription(e.target.value)}
                  placeholder="e.g. Served warm with steamed rice and spiced soy glaze"
                  className="w-full px-4 py-3 text-base text-[#111217] placeholder:text-[#52525B] bg-white border border-[#D4D4D8] focus:border-[#111217] rounded-xl outline-none min-h-[48px]"
                />
              </div>

              <div className="sm:col-span-2">
                <label
                  htmlFor="seller-new-image"
                  className="block text-base font-bold text-[#111217] mb-1.5"
                >
                  Food photo upload
                </label>
                <div className="flex flex-wrap items-center gap-3">
                  <label
                    htmlFor="seller-new-image"
                    className="inline-flex items-center gap-2 px-4 py-2.5 text-base font-bold text-[#111217] bg-white border border-[#D4D4D8] hover:border-[#111217] rounded-xl min-h-[44px] cursor-pointer"
                  >
                    <ImagePlus className="w-4 h-4 text-[#D91B24]" aria-hidden="true" />
                    <span>{newImageUrl ? 'Change Photo' : 'Upload Food Image'}</span>
                  </label>
                  <input
                    ref={fileInputRef}
                    id="seller-new-image"
                    type="file"
                    accept="image/*"
                    onChange={handleImageFileChange}
                    className="sr-only"
                  />
                  {newImageUrl && (
                    <button
                      type="button"
                      onClick={() => {
                        setNewImageUrl(null);
                        setNewImageName('');
                        if (fileInputRef.current) fileInputRef.current.value = '';
                      }}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2.5 text-base font-bold text-[#D91B24] bg-white border border-[#D91B24]/50 hover:border-[#D91B24] rounded-xl min-h-[44px] cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" aria-hidden="true" />
                      <span>Remove Photo</span>
                    </button>
                  )}
                  {newImageName && (
                    <span className="text-base text-[#27272A] truncate max-w-[220px]">
                      {newImageName}
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* Live Image Upload Preview Box */}
            <div className="lg:col-span-4 space-y-2">
              <p className="text-base font-bold text-[#111217]">
                Photo upload preview
              </p>
              <div className="border border-[#D4D4D8] rounded-2xl overflow-hidden bg-white">
                <DishIllustration
                  artType={getDefaultArtType(newCategory)}
                  imageUrl={newImageUrl ?? undefined}
                  alt={newName.trim() || 'Uploaded dish preview'}
                />
                <div className="px-4 py-3 border-t border-[#D4D4D8] flex items-center justify-between gap-2">
                  <span className="text-base font-bold text-[#111217] truncate">
                    {newName.trim() || 'New Food Item'}
                  </span>
                  <span className="text-base font-extrabold text-[#111217] tabular-nums shrink-0">
                    {newPrice.trim() &&
                    !Number.isNaN(Number(newPrice)) &&
                    Number(newPrice) > 0
                      ? `₱${Math.round(Number(newPrice))}`
                      : '₱--'}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {formError && (
            <p role="alert" className="text-base font-bold text-[#D91B24] mt-4">
              {formError}
            </p>
          )}
          {formSuccess && (
            <p
              role="status"
              className="text-base font-bold text-[#14532D] bg-emerald-50 border border-emerald-300 rounded-xl px-4 py-2.5 mt-4"
            >
              {formSuccess}
            </p>
          )}

          <div className="mt-5 pt-4 border-t border-[#D4D4D8] flex justify-end">
            <button
              type="submit"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 text-base font-bold text-white bg-[#D91B24] hover:bg-[#B5141C] rounded-xl min-h-[48px] cursor-pointer transition-colors"
            >
              <Plus className="w-5 h-5" aria-hidden="true" />
              <span>Add Food Item</span>
            </button>
          </div>
        </form>

        {/* Stall Menu Items Editor (Existing Items Photo Upload, Price Edit & Sold Out Toggle) */}
        <div>
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
            <h2 className="font-display text-xl sm:text-2xl font-extrabold text-[#111217]">
              {stall.stallNumber} Menu Items ({stallMeals.length})
            </h2>
            <p className="text-base text-[#27272A]">
              Upload dish photos, edit ₱ prices, or toggle Available / Sold Out.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {stallMeals.map((meal) => {
              const isAvailable = meal.availability === 'Available';
              const draftValue = priceDrafts[meal.id] ?? String(meal.price);
              const draftError = priceErrors[meal.id];
              const photoError = photoErrorById[meal.id];
              const photoInputId = `seller-item-photo-${meal.id}`;

              return (
                <div
                  key={meal.id}
                  className="bg-white border border-[#D4D4D8] rounded-2xl overflow-hidden flex flex-col"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-12 flex-1">
                    <div className="sm:col-span-5 flex flex-col bg-[#F7F7F7]">
                      <DishIllustration
                        artType={meal.artType}
                        imageUrl={meal.imageUrl}
                        alt={meal.name}
                        soldOut={!isAvailable}
                        closed={!isStallOpen}
                        className="flex-1"
                      />
                      <div className="p-2.5 bg-white border-t border-[#D4D4D8] flex flex-wrap items-center gap-2">
                        <label
                          htmlFor={photoInputId}
                          className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 text-base font-bold text-[#111217] bg-white border border-[#D4D4D8] hover:border-[#111217] rounded-xl min-h-[42px] whitespace-nowrap cursor-pointer"
                        >
                          <ImagePlus className="w-4 h-4 text-[#D91B24] shrink-0" aria-hidden="true" />
                          <span>{meal.imageUrl ? 'Change Photo' : 'Upload Photo'}</span>
                        </label>
                        <input
                          id={photoInputId}
                          type="file"
                          accept="image/*"
                          onChange={(e) => handleExistingItemPhotoChange(meal.id, e)}
                          className="sr-only"
                        />
                        {meal.imageUrl && (
                          <button
                            type="button"
                            onClick={() => onUpdateMealImage(meal.id, undefined)}
                            aria-label={`Reset ${meal.name} photo to default`}
                            title="Reset to default sample photo"
                            className="w-10 h-10 inline-flex items-center justify-center rounded-xl bg-white border border-[#D4D4D8] hover:border-[#D91B24] text-[#27272A] hover:text-[#D91B24] cursor-pointer"
                          >
                            <RotateCcw className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                      {photoNoticeId === meal.id && (
                        <p className="px-2.5 pb-2 bg-white text-base font-bold text-[#14532D]">
                          Photo updated
                        </p>
                      )}
                      {photoError && (
                        <p
                          role="alert"
                          className="px-2.5 pb-2 bg-white text-base font-bold text-[#D91B24]"
                        >
                          {photoError}
                        </p>
                      )}
                    </div>

                    <div className="sm:col-span-7 p-4 sm:p-5 flex flex-col justify-between gap-4">
                      <div>
                        <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                          <span className="text-base font-bold text-[#D91B24]">
                            {meal.category}
                          </span>
                          <span
                            className={`inline-flex items-center gap-1 px-2.5 py-0.5 text-base font-bold rounded-md border ${
                              isAvailable
                                ? 'bg-emerald-50 text-[#14532D] border-emerald-300'
                                : 'bg-white text-[#111217] border-[#D4D4D8]'
                            }`}
                          >
                            {isAvailable ? (
                              <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                            ) : (
                              <XCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                            )}
                            <span>{meal.availability}</span>
                          </span>
                        </div>

                        <h3 className="font-display text-lg font-extrabold text-[#111217] leading-snug mb-1">
                          {meal.name}
                        </h3>
                        <p className="text-base text-[#27272A] line-clamp-2">
                          {meal.description}
                        </p>
                      </div>

                      <div className="space-y-3 pt-3 border-t border-[#D4D4D8]">
                        <div>
                          <div className="flex items-center justify-between gap-2 mb-1">
                            <label
                              htmlFor={`seller-price-${meal.id}`}
                              className="block text-base font-bold text-[#111217]"
                            >
                              Edit price (₱)
                            </label>
                            {savedNoticeId === meal.id && (
                              <span className="text-base font-bold text-[#14532D]">
                                Updated
                              </span>
                            )}
                          </div>
                          <div className="relative flex items-center">
                            <span
                              aria-hidden="true"
                              className="absolute left-3 text-base font-extrabold text-[#111217] pointer-events-none"
                            >
                              ₱
                            </span>
                            <input
                              id={`seller-price-${meal.id}`}
                              type="text"
                              inputMode="decimal"
                              value={draftValue}
                              aria-invalid={Boolean(draftError)}
                              onChange={(e) =>
                                handlePriceDraftChange(meal.id, e.target.value)
                              }
                              className={`w-full pl-8 pr-3 py-2 text-base font-bold text-[#111217] bg-white border rounded-xl outline-none tabular-nums min-h-[44px] ${
                                draftError
                                  ? 'border-[#D91B24] focus:border-[#D91B24]'
                                  : 'border-[#D4D4D8] focus:border-[#111217]'
                              }`}
                            />
                          </div>
                          {draftError && (
                            <p
                              role="alert"
                              className="text-base font-bold text-[#D91B24] mt-1"
                            >
                              {draftError}
                            </p>
                          )}
                        </div>

                        <button
                          type="button"
                          onClick={() => onToggleMealAvailability(meal.id)}
                          className={`w-full py-2.5 px-4 text-base font-bold rounded-xl min-h-[44px] cursor-pointer transition-colors ${
                            isAvailable
                              ? 'bg-white border border-[#D4D4D8] hover:border-[#111217] text-[#111217]'
                              : 'bg-[#D91B24] hover:bg-[#B5141C] text-white'
                          }`}
                        >
                          {isAvailable ? 'Mark as Sold Out' : 'Mark as Available'}
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};
