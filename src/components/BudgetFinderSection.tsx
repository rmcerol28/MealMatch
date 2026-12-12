import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  BellRing,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  Coffee,
  Cookie,
  Heart,
  LayoutGrid,
  LogOut,
  MapPin,
  Minus,
  Plus,
  Receipt,
  RotateCcw,
  Search,
  ShoppingBag,
  Store,
  Trash2,
  Utensils,
  Wallet,
  X,
  XCircle,
} from 'lucide-react';
import {
  CanteenStall,
  ClaimOrder,
  MealCategory,
  MealItem,
  PaymentMethod,
} from '../data/canteenData';
import { DemoSession } from './DemoLoginModal';
import { DishIllustration } from './DishIllustration';

export type FinderViewMode = 'meals' | 'stalls';

interface TrayEntry {
  mealId: string;
  quantity: number;
}

interface BudgetFinderSectionProps {
  stalls: CanteenStall[];
  meals: MealItem[];
  orders: ClaimOrder[];
  session: DemoSession | null;
  maxBudget: number | null;
  onBudgetChange: (budget: number | null) => void;
  viewMode: FinderViewMode;
  onViewModeChange: (mode: FinderViewMode) => void;
  focusSearchTrigger: number;
  initialStallFilter?: number | 'all';
  isSellerPreviewing?: boolean;
  onBackToStallProfile?: () => void;
  onPlaceOrder: (order: ClaimOrder) => void;
  onDismissReadyNotice: (orderCode: string) => void;
  onLogout: () => void;
}

const CATEGORY_PILLS: Array<{
  value: 'All' | MealCategory;
  label: string;
  Icon: React.ComponentType<{ className?: string }>;
}> = [
  { value: 'All', label: 'All', Icon: LayoutGrid },
  { value: 'Rice Meals', label: 'Rice Meals', Icon: Utensils },
  { value: 'Snacks', label: 'Snacks', Icon: Cookie },
  { value: 'Beverages', label: 'Beverages', Icon: Coffee },
];

type BudgetRangePreset = 'all' | 'under-60' | '60-100';
type PickupPreset = '12:00 PM' | '12:15 PM' | '12:30 PM' | 'Custom';

const PICKUP_TIME_OPTIONS: Array<{ value: PickupPreset; label: string }> = [
  { value: '12:00 PM', label: '12:00 PM' },
  { value: '12:15 PM', label: '12:15 PM' },
  { value: '12:30 PM', label: '12:30 PM' },
  { value: 'Custom', label: 'Custom time' },
];

const PAYMENT_METHODS: PaymentMethod[] = [
  'Cash',
  'GCash',
  'PayMaya',
  'Bank Transfer',
];

function formatTime24To12(time24: string): string {
  const [hStr, mStr] = time24.split(':');
  const h = Number(hStr);
  const m = Number(mStr);
  if (Number.isNaN(h) || Number.isNaN(m)) return time24;
  const suffix = h >= 12 ? 'PM' : 'AM';
  const hour12 = h % 12 === 0 ? 12 : h % 12;
  return `${hour12}:${String(m).padStart(2, '0')} ${suffix}`;
}

export const BudgetFinderSection: React.FC<BudgetFinderSectionProps> = ({
  stalls,
  meals,
  orders,
  session,
  maxBudget,
  onBudgetChange,
  viewMode,
  onViewModeChange,
  focusSearchTrigger,
  initialStallFilter,
  isSellerPreviewing = false,
  onBackToStallProfile,
  onPlaceOrder,
  onDismissReadyNotice,
  onLogout,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<'All' | MealCategory>('All');
  const [selectedStallId, setSelectedStallId] = useState<number | 'all'>(
    initialStallFilter ?? 'all'
  );
  const [availableOnly, setAvailableOnly] = useState(false);
  const [savedOnly, setSavedOnly] = useState(false);
  const [sortBy, setSortBy] = useState<'price-asc' | 'price-desc' | 'stall'>('price-asc');
  const [priceRange, setPriceRange] = useState<BudgetRangePreset>('all');
  const [customBudgetInput, setCustomBudgetInput] = useState<string>(
    maxBudget !== null ? String(maxBudget) : ''
  );
  const [budgetError, setBudgetError] = useState<string | null>(null);
  const [trayExpanded, setTrayExpanded] = useState(false);
  const [activeMeal, setActiveMeal] = useState<MealItem | null>(null);
  const [pickupPreset, setPickupPreset] = useState<PickupPreset>('12:00 PM');
  const [customPickupTime, setCustomPickupTime] = useState<string>('12:45');
  const [pickupTimeError, setPickupTimeError] = useState<string | null>(null);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('Cash');
  const [ordersExpanded, setOrdersExpanded] = useState(true);
  const [activeReceiptCode, setActiveReceiptCode] = useState<string | null>(null);

  const sampleReceipt = useMemo(
    () =>
      activeReceiptCode
        ? orders.find((o) => o.orderCode === activeReceiptCode) ?? null
        : null,
    [activeReceiptCode, orders]
  );

  const readyOrderNotifications = useMemo(
    () =>
      orders.filter(
        (o) => o.status === 'Ready for Pickup' && !o.readyNoticeDismissed
      ),
    [orders]
  );

  const [savedIds, setSavedIds] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem('mealmatch_saved_meals');
      return raw ? (JSON.parse(raw) as string[]) : [];
    } catch {
      return [];
    }
  });

  const [tray, setTray] = useState<TrayEntry[]>(() => {
    try {
      const raw = localStorage.getItem('mealmatch_budget_tray');
      return raw ? (JSON.parse(raw) as TrayEntry[]) : [];
    } catch {
      return [];
    }
  });

  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    try {
      localStorage.setItem('mealmatch_saved_meals', JSON.stringify(savedIds));
    } catch {
      // Ignore storage errors in private browsing
    }
  }, [savedIds]);

  useEffect(() => {
    try {
      localStorage.setItem('mealmatch_budget_tray', JSON.stringify(tray));
    } catch {
      // Ignore storage errors in private browsing
    }
  }, [tray]);

  useEffect(() => {
    if (focusSearchTrigger > 0) {
      searchInputRef.current?.focus({ preventScroll: true });
    }
  }, [focusSearchTrigger]);

  useEffect(() => {
    if (maxBudget !== null) {
      setPriceRange('all');
      setCustomBudgetInput(String(maxBudget));
      setBudgetError(null);
    }
  }, [maxBudget]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setActiveMeal(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  useEffect(() => {
    if (initialStallFilter !== undefined) {
      setSelectedStallId(initialStallFilter);
    }
  }, [initialStallFilter]);

  const stallMap = useMemo(() => {
    const map = new Map<number, CanteenStall>();
    stalls.forEach((s) => map.set(s.id, s));
    return map;
  }, [stalls]);

  const mealMap = useMemo(() => {
    const map = new Map<string, MealItem>();
    meals.forEach((m) => map.set(m.id, m));
    return map;
  }, [meals]);

  const filteredMeals = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    const list = meals.filter((meal) => {
      const stall = stallMap.get(meal.stallId);
      const isStallClosed = stall?.isOpen === false;
      if (priceRange === 'under-60' && meal.price >= 60) return false;
      if (priceRange === '60-100' && (meal.price < 60 || meal.price > 100)) return false;
      if (maxBudget !== null && meal.price > maxBudget) return false;
      if (selectedCategory !== 'All' && meal.category !== selectedCategory) return false;
      if (selectedStallId !== 'all' && meal.stallId !== selectedStallId) return false;
      if (availableOnly && (meal.availability === 'Sold Out' || isStallClosed)) return false;
      if (savedOnly && !savedIds.includes(meal.id)) return false;

      if (query) {
        const haystack = [
          meal.name,
          meal.description,
          meal.category,
          ...meal.dietaryNotes,
          stall?.name ?? '',
          stall?.stallNumber ?? '',
        ]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(query)) return false;
      }

      return true;
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'price-asc') return a.price - b.price || a.stallId - b.stallId;
      if (sortBy === 'price-desc') return b.price - a.price || a.stallId - b.stallId;
      return a.stallId - b.stallId || a.price - b.price;
    });
  }, [
    meals,
    searchQuery,
    priceRange,
    maxBudget,
    selectedCategory,
    selectedStallId,
    availableOnly,
    savedOnly,
    savedIds,
    sortBy,
    stallMap,
  ]);

  const toggleSaved = (mealId: string) => {
    setSavedIds((prev) =>
      prev.includes(mealId) ? prev.filter((id) => id !== mealId) : [...prev, mealId]
    );
  };

  const addToTray = (mealId: string) => {
    const meal = mealMap.get(mealId);
    const stall = meal ? stallMap.get(meal.stallId) : undefined;
    if (!meal || meal.availability === 'Sold Out' || stall?.isOpen === false) return;

    setActiveReceiptCode(null);
    setTray((prev) => {
      const existing = prev.find((item) => item.mealId === mealId);
      if (existing) {
        return prev.map((item) =>
          item.mealId === mealId ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [...prev, { mealId, quantity: 1 }];
    });
  };

  const updateTrayQty = (mealId: string, delta: number) => {
    setTray((prev) =>
      prev
        .map((item) =>
          item.mealId === mealId ? { ...item, quantity: item.quantity + delta } : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const removeFromTray = (mealId: string) => {
    setTray((prev) => prev.filter((item) => item.mealId !== mealId));
  };

  const resetAllFilters = () => {
    setSearchQuery('');
    setPriceRange('all');
    setCustomBudgetInput('');
    setBudgetError(null);
    onBudgetChange(null);
    setSelectedCategory('All');
    setSelectedStallId('all');
    setAvailableOnly(false);
    setSavedOnly(false);
    setSortBy('price-asc');
  };

  const trayDetails = useMemo(() => {
    return tray
      .map((entry) => {
        const meal = mealMap.get(entry.mealId);
        if (!meal) return null;
        return {
          ...entry,
          meal,
          stall: stallMap.get(meal.stallId),
          subtotal: meal.price * entry.quantity,
        };
      })
      .filter((x): x is NonNullable<typeof x> => x !== null);
  }, [tray, mealMap, stallMap]);

  const trayTotal = trayDetails.reduce((sum, item) => sum + item.subtotal, 0);
  const trayCount = trayDetails.reduce((sum, item) => sum + item.quantity, 0);

  const handleConfirmSampleOrder = () => {
    if (trayDetails.length === 0) return;

    let resolvedPickupTime: string = pickupPreset;
    if (pickupPreset === 'Custom') {
      const trimmed = customPickupTime.trim();
      if (!trimmed) {
        setPickupTimeError('Please select a custom pickup time');
        return;
      }
      resolvedPickupTime = formatTime24To12(trimmed);
    }

    setPickupTimeError(null);

    const nextNumber =
      orders.reduce((maxNum, o) => {
        const match = /^#MM-(\d+)$/.exec(o.orderCode);
        const parsed = match ? Number(match[1]) : 103;
        return Math.max(maxNum, parsed);
      }, 103) + 1;

    const receipt: ClaimOrder = {
      orderCode: `#MM-${nextNumber}`,
      items: trayDetails.map(({ meal, stall, quantity, subtotal }) => ({
        mealId: meal.id,
        stallId: meal.stallId,
        name: meal.name,
        stallNumber: stall?.stallNumber ?? `Stall ${meal.stallId}`,
        stallName: stall?.name ?? 'University Canteen',
        unitPrice: meal.price,
        quantity,
        subtotal,
      })),
      total: trayTotal,
      pickupTime: resolvedPickupTime,
      paymentMethod,
      status: 'Preparing',
    };

    onPlaceOrder(receipt);
    setActiveReceiptCode(receipt.orderCode);
    setTray([]);
    setTrayExpanded(true);
    setOrdersExpanded(true);
  };

  const renderAvailability = (
    status: MealItem['availability'],
    isStallClosed = false
  ) => {
    if (isStallClosed) {
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 text-base font-bold text-[#D91B24] bg-[#FFF1F2] border border-[#D91B24] rounded-md">
          <XCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>Closed</span>
        </span>
      );
    }
    if (status === 'Available') {
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 text-base font-bold text-[#14532D] bg-emerald-50 border border-emerald-300 rounded-md">
          <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>Available</span>
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 text-base font-bold text-[#111217] bg-white border border-[#D4D4D8] rounded-md">
        <XCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
        <span>Sold Out</span>
      </span>
    );
  };

  const activeStall = activeMeal ? stallMap.get(activeMeal.stallId) : undefined;
  const activeStallClosed = activeStall?.isOpen === false;

  return (
    <section id="finder" className="bg-white py-12 sm:py-18">
      <div className="max-w-7xl mx-auto px-4 sm:px-8">
        {/* Seller Preview Return Banner */}
        {isSellerPreviewing && session?.role === 'seller' && onBackToStallProfile && (
          <div className="mb-6 bg-[#FFF1F2] border border-[#D91B24] rounded-2xl p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3">
            <p className="text-base font-bold text-[#111217]">
              Previewing Buyer Menu as{' '}
              <span className="text-[#D91B24]">
                Stall {session.stallId} (@{session.username})
              </span>
            </p>
            <button
              type="button"
              onClick={onBackToStallProfile}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-base font-bold text-white bg-[#D91B24] hover:bg-[#B5141C] rounded-xl min-h-[44px] whitespace-nowrap cursor-pointer transition-colors"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              <span>Back to Stall Profile</span>
            </button>
          </div>
        )}

        {/* Visible Red Ready for Pickup Notification Banner on Buyer View */}
        {readyOrderNotifications.length > 0 && (
          <div
            role="status"
            aria-live="polite"
            className="mb-6 space-y-3"
          >
            {readyOrderNotifications.map((readyOrder) => {
              const stallLabels = Array.from(
                new Set(readyOrder.items.map((item) => item.stallNumber))
              ).join(', ');
              return (
                <div
                  key={readyOrder.orderCode}
                  className="bg-[#D91B24] text-white rounded-2xl p-4 sm:p-5 shadow-md flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="flex items-start gap-3 min-w-0">
                    <div className="w-10 h-10 rounded-xl bg-white/15 flex items-center justify-center shrink-0 mt-0.5">
                      <BellRing className="w-5 h-5 text-white" aria-hidden="true" />
                    </div>
                    <div className="min-w-0">
                      <p className="font-display text-lg sm:text-xl font-extrabold text-white leading-snug">
                        Order {readyOrder.orderCode} is Ready for Pickup!
                      </p>
                      <p className="text-base text-white/95 mt-0.5">
                        {stallLabels} · Pickup at <strong>{readyOrder.pickupTime}</strong> ·{' '}
                        <strong className="tabular-nums">₱{readyOrder.total}</strong> ({readyOrder.paymentMethod})
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        setActiveReceiptCode(readyOrder.orderCode);
                        setTrayExpanded(true);
                      }}
                      className="px-4 py-2.5 text-base font-bold text-[#111217] bg-white hover:bg-zinc-100 rounded-xl min-h-[44px] whitespace-nowrap cursor-pointer transition-colors"
                    >
                      View Claim Receipt
                    </button>
                    <button
                      type="button"
                      onClick={() => onDismissReadyNotice(readyOrder.orderCode)}
                      aria-label={`Dismiss ready notification for ${readyOrder.orderCode}`}
                      className="w-11 h-11 inline-flex items-center justify-center rounded-xl bg-white/15 hover:bg-white/25 text-white cursor-pointer transition-colors"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Buyer Account & Orders Section (When Logged in as Buyer) */}
        {session?.role === 'buyer' && (
          <div className="mb-7 bg-white border border-[#D4D4D8] rounded-2xl p-5 sm:p-6 shadow-[0_4px_20px_rgba(17,18,23,0.05)]">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-base font-bold text-[#D91B24]">
                  Buyer View · @{session.username}
                </p>
                <h2 className="font-display text-xl sm:text-2xl font-extrabold text-[#111217]">
                  Your Buyer Orders ({orders.length})
                </h2>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => setOrdersExpanded((prev) => !prev)}
                  className="inline-flex items-center gap-2 px-4 py-2.5 text-base font-bold text-[#111217] bg-white border border-[#D4D4D8] hover:border-[#111217] rounded-xl min-h-[44px] whitespace-nowrap cursor-pointer"
                >
                  <Receipt className="w-4 h-4 text-[#D91B24]" aria-hidden="true" />
                  <span>{ordersExpanded ? 'Hide Orders' : 'Show Orders'}</span>
                </button>
                <button
                  type="button"
                  onClick={onLogout}
                  className="inline-flex items-center gap-2 px-4 py-2.5 text-base font-bold text-[#111217] bg-white border border-[#D4D4D8] hover:border-[#D91B24] hover:text-[#D91B24] rounded-xl min-h-[44px] whitespace-nowrap cursor-pointer"
                >
                  <LogOut className="w-4 h-4" aria-hidden="true" />
                  <span>Log out</span>
                </button>
              </div>
            </div>

            {ordersExpanded && (
              <div className="mt-4 pt-4 border-t border-[#D4D4D8]">
                {orders.length === 0 ? (
                  <p className="text-base text-[#27272A]">
                    No orders placed yet. Tap <strong className="font-bold text-[#D91B24]">+ Add</strong> on any meal, open <strong className="font-bold text-[#111217]">Your Meal Tray</strong>, and click <strong className="font-bold text-[#111217]">Confirm Order</strong> to see your Claim Receipt here.
                  </p>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {orders.map((order) => {
                      const isReady = order.status === 'Ready for Pickup';
                      return (
                      <div
                        key={order.orderCode}
                        className={`bg-white rounded-xl p-4 flex flex-col justify-between gap-3 border-2 ${
                          isReady ? 'border-[#D91B24]' : 'border-[#D4D4D8]'
                        }`}
                      >
                        <div>
                          <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                            <span className="font-display text-lg font-extrabold text-[#111217] tabular-nums">
                              {order.orderCode}
                            </span>
                            <span
                              className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 text-base font-bold rounded-md border ${
                                isReady
                                  ? 'bg-[#D91B24] text-white border-[#D91B24]'
                                  : 'text-[#111217] bg-[#FFF1F2] border-[#D91B24]'
                              }`}
                            >
                              {isReady ? (
                                <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                              ) : (
                                <Clock className="w-4 h-4 text-[#D91B24] shrink-0" aria-hidden="true" />
                              )}
                              <span>{order.status}</span>
                            </span>
                          </div>
                          <p className="text-base text-[#27272A] tabular-nums">
                            Pickup <strong className="font-bold text-[#111217]">{order.pickupTime}</strong> · {order.paymentMethod} ·{' '}
                            <strong className="font-extrabold text-[#111217]">₱{order.total}</strong>
                          </p>
                          <p className="text-base text-[#27272A] mt-1">
                            {order.items.map((i) => `${i.quantity}× ${i.name}`).join(', ')}
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={() => {
                            setActiveReceiptCode(order.orderCode);
                            setTrayExpanded(true);
                          }}
                          className="self-start px-4 py-2 text-base font-bold text-white bg-[#D91B24] hover:bg-[#B5141C] rounded-xl min-h-[44px] cursor-pointer transition-colors"
                        >
                          View Claim Receipt
                        </button>
                      </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* Section Header & View Toggle */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-5 mb-6 sm:mb-8">
          <div className="min-w-0">
            <p className="text-base font-bold text-[#D91B24] mb-2">
              {session?.role === 'buyer'
                ? 'Buyer Menu & Budget Finder'
                : 'Canteen Menu & Budget Finder'}
            </p>
            <h2
              className="font-display text-2xl sm:text-4xl font-extrabold tracking-tight text-[#111217]"
              style={{ textWrap: 'balance' }}
            >
              Match today&apos;s campus menu to your budget
            </h2>
          </div>

          {/* Menu Grid vs 10 Stalls Switch */}
          <div
            role="tablist"
            aria-label="Finder view mode"
            className="inline-flex flex-wrap p-1.5 bg-white border border-[#D4D4D8] rounded-xl self-start md:self-auto max-w-full"
          >
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === 'meals'}
              onClick={() => onViewModeChange('meals')}
              className={`inline-flex items-center gap-2 px-3.5 sm:px-4 py-2.5 text-base font-bold rounded-lg transition-colors whitespace-nowrap min-h-[44px] cursor-pointer ${
                viewMode === 'meals'
                  ? 'bg-[#111217] text-white'
                  : 'text-[#27272A] hover:text-[#111217]'
              }`}
            >
              <Utensils className="w-4 h-4" aria-hidden="true" />
              <span>Menu Finder</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === 'stalls'}
              onClick={() => onViewModeChange('stalls')}
              className={`inline-flex items-center gap-2 px-3.5 sm:px-4 py-2.5 text-base font-bold rounded-lg transition-colors whitespace-nowrap min-h-[44px] cursor-pointer ${
                viewMode === 'stalls'
                  ? 'bg-[#111217] text-white'
                  : 'text-[#27272A] hover:text-[#111217]'
              }`}
            >
              <Store className="w-4 h-4" aria-hidden="true" />
              <span>All 10 Stalls</span>
            </button>
          </div>
        </div>

        {/* Search & Stall Toolbar */}
        <div className="bg-white border border-[#D4D4D8] rounded-2xl p-4 sm:p-6 shadow-[0_4px_20px_rgba(17,18,23,0.05)] mb-5 sm:mb-6">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
            {/* Search Input */}
            <div className="flex-1 min-w-0">
              <label
                htmlFor="meal-search-input"
                className="block text-base font-bold text-[#111217] mb-2"
              >
                Search by food name or stall name
              </label>
              <div className="relative">
                <Search
                  className="w-5 h-5 text-[#27272A] absolute left-3.5 sm:left-4 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  ref={searchInputRef}
                  id="meal-search-input"
                  type="text"
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    if (viewMode === 'stalls') onViewModeChange('meals');
                  }}
                  placeholder="Try adobo, pastil, Maranao, Stall 2..."
                  className="w-full pl-11 sm:pl-12 pr-11 py-3.5 text-base sm:text-lg text-[#111217] placeholder:text-[#52525B] bg-white border border-[#D4D4D8] focus:border-[#111217] rounded-xl outline-none transition-colors min-h-[52px]"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    aria-label="Clear search"
                    className="absolute right-2 top-1/2 -translate-y-1/2 w-9 h-9 inline-flex items-center justify-center rounded-lg text-[#27272A] hover:text-[#111217] hover:bg-zinc-100 cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>

            {/* Stall Dropdown & Sort */}
            <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-end gap-3 min-w-0">
              <div className="min-w-0">
                <label
                  htmlFor="stall-filter-select"
                  className="block text-base font-bold text-[#111217] mb-2"
                >
                  Filter by stall
                </label>
                <select
                  id="stall-filter-select"
                  value={selectedStallId}
                  onChange={(e) => {
                    const v = e.target.value;
                    setSelectedStallId(v === 'all' ? 'all' : Number(v));
                    if (viewMode === 'stalls') onViewModeChange('meals');
                  }}
                  className="w-full sm:w-auto max-w-full min-w-0 px-4 py-3 text-base font-bold text-[#111217] bg-white border border-[#D4D4D8] rounded-xl min-h-[52px] cursor-pointer"
                >
                  <option value="all">All 10 Canteen Stalls</option>
                  {stalls.map((stall) => (
                    <option key={stall.id} value={stall.id}>
                      {stall.stallNumber} — {stall.name}
                      {stall.isOpen === false ? ' (Closed)' : ''}
                    </option>
                  ))}
                </select>
              </div>

              <div className="min-w-0">
                <label
                  htmlFor="sort-meals-select"
                  className="block text-base font-bold text-[#111217] mb-2"
                >
                  Sort by
                </label>
                <select
                  id="sort-meals-select"
                  value={sortBy}
                  onChange={(e) =>
                    setSortBy(e.target.value as 'price-asc' | 'price-desc' | 'stall')
                  }
                  className="w-full sm:w-auto max-w-full min-w-0 px-4 py-3 text-base font-bold text-[#111217] bg-white border border-[#D4D4D8] rounded-xl min-h-[52px] cursor-pointer"
                >
                  <option value="price-asc">Lowest Price First</option>
                  <option value="price-desc">Highest Price First</option>
                  <option value="stall">Stall Number (1–10)</option>
                </select>
              </div>
            </div>
          </div>

          {/* Secondary Filter Controls */}
          <div className="mt-4 pt-4 border-t border-[#D4D4D8] flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                role="switch"
                aria-checked={availableOnly}
                onClick={() => {
                  setAvailableOnly((prev) => !prev);
                  if (viewMode === 'stalls') onViewModeChange('meals');
                }}
                className={`inline-flex items-center gap-3 px-4 py-2.5 text-base font-bold rounded-xl border transition-colors min-h-[44px] whitespace-nowrap cursor-pointer select-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#111217] ${
                  availableOnly
                    ? 'bg-[#FFF1F2] border-[#D91B24] text-[#111217]'
                    : 'bg-white border-[#D4D4D8] text-[#111217] hover:border-[#111217]'
                }`}
              >
                <span
                  aria-hidden="true"
                  className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors ${
                    availableOnly ? 'bg-[#D91B24]' : 'bg-[#A1A1AA]'
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 rounded-full bg-white shadow-sm transition-transform ${
                      availableOnly ? 'translate-x-6' : 'translate-x-1'
                    }`}
                  />
                </span>
                <span>Available Only</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setSavedOnly((prev) => !prev);
                  if (viewMode === 'stalls') onViewModeChange('meals');
                }}
                className={`inline-flex items-center gap-2 px-4 py-2.5 text-base font-bold rounded-xl border transition-colors min-h-[44px] whitespace-nowrap cursor-pointer ${
                  savedOnly
                    ? 'bg-[#FFF1F2] border-[#D91B24] text-[#D91B24]'
                    : 'bg-white border-[#D4D4D8] text-[#111217] hover:border-[#111217]'
                }`}
              >
                <Heart
                  className={`w-4 h-4 ${savedOnly ? 'fill-[#D91B24]' : ''}`}
                  aria-hidden="true"
                />
                <span className="tabular-nums">Saved ({savedIds.length})</span>
              </button>
            </div>

            <button
              type="button"
              onClick={resetAllFilters}
              className="inline-flex items-center gap-1.5 px-3.5 py-2.5 text-base font-semibold text-[#27272A] hover:text-[#111217] rounded-xl hover:bg-zinc-50 min-h-[44px] whitespace-nowrap cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
              <span>Reset</span>
            </button>
          </div>
        </div>

        {/* Budget Filter Bar Above the Menu */}
        <div className="bg-white border border-[#D4D4D8] rounded-2xl p-4 sm:p-5 mb-5 flex flex-col lg:flex-row lg:items-start justify-between gap-4">
          <div className="min-w-0">
            <span className="block text-base font-bold text-[#111217] mb-2">
              Quick budget filter
            </span>
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                aria-pressed={priceRange === 'all' && maxBudget === null}
                onClick={() => {
                  setPriceRange('all');
                  setCustomBudgetInput('');
                  setBudgetError(null);
                  onBudgetChange(null);
                  if (viewMode === 'stalls') onViewModeChange('meals');
                }}
                className={`px-4 py-2.5 text-base font-bold rounded-full border transition-colors whitespace-nowrap min-h-[44px] cursor-pointer ${
                  priceRange === 'all' && maxBudget === null
                    ? 'bg-[#D91B24] border-[#D91B24] text-white'
                    : 'bg-white border-[#D4D4D8] text-[#111217] hover:border-[#111217]'
                }`}
              >
                All Prices
              </button>

              <button
                type="button"
                aria-pressed={priceRange === 'under-60' && maxBudget === null}
                onClick={() => {
                  setPriceRange('under-60');
                  setCustomBudgetInput('');
                  setBudgetError(null);
                  onBudgetChange(null);
                  if (viewMode === 'stalls') onViewModeChange('meals');
                }}
                className={`px-4 py-2.5 text-base font-bold rounded-full border transition-colors whitespace-nowrap min-h-[44px] tabular-nums cursor-pointer ${
                  priceRange === 'under-60' && maxBudget === null
                    ? 'bg-[#D91B24] border-[#D91B24] text-white'
                    : 'bg-white border-[#D4D4D8] text-[#111217] hover:border-[#111217]'
                }`}
              >
                Under ₱60
              </button>

              <button
                type="button"
                aria-pressed={priceRange === '60-100' && maxBudget === null}
                onClick={() => {
                  setPriceRange('60-100');
                  setCustomBudgetInput('');
                  setBudgetError(null);
                  onBudgetChange(null);
                  if (viewMode === 'stalls') onViewModeChange('meals');
                }}
                className={`px-4 py-2.5 text-base font-bold rounded-full border transition-colors whitespace-nowrap min-h-[44px] tabular-nums cursor-pointer ${
                  priceRange === '60-100' && maxBudget === null
                    ? 'bg-[#D91B24] border-[#D91B24] text-white'
                    : 'bg-white border-[#D4D4D8] text-[#111217] hover:border-[#111217]'
                }`}
              >
                ₱60–₱100
              </button>
            </div>
          </div>

          {/* Custom Max Budget Input with Label Above & Validation Helper Below */}
          <div className="flex flex-col items-stretch sm:items-start lg:w-64 shrink-0">
            <label
              htmlFor="custom-max-budget"
              className="block text-base font-bold text-[#111217] mb-2"
            >
              Maximum budget (₱)
            </label>
            <div className="relative flex items-center w-full sm:w-48">
              <span
                aria-hidden="true"
                className="absolute left-3.5 text-base font-extrabold text-[#111217] pointer-events-none"
              >
                ₱
              </span>
              <input
                id="custom-max-budget"
                type="text"
                inputMode="decimal"
                value={customBudgetInput}
                aria-invalid={Boolean(budgetError)}
                aria-describedby={budgetError ? 'custom-max-budget-error' : undefined}
                onChange={(e) => {
                  const raw = e.target.value;
                  setCustomBudgetInput(raw);
                  if (viewMode === 'stalls') onViewModeChange('meals');

                  const trimmed = raw.trim();
                  if (trimmed === '') {
                    setBudgetError(null);
                    onBudgetChange(null);
                    return;
                  }

                  const isValidNumberFormat = /^\d+(\.\d+)?$/.test(trimmed);
                  const parsed = Number(trimmed);
                  if (!isValidNumberFormat || !Number.isFinite(parsed) || parsed <= 0) {
                    setBudgetError('Please enter a valid budget above ₱0');
                    onBudgetChange(null);
                    return;
                  }

                  setBudgetError(null);
                  setPriceRange('all');
                  onBudgetChange(parsed);
                }}
                placeholder="e.g. 75"
                className={`w-full pl-8 pr-9 py-2.5 text-base font-bold text-[#111217] placeholder:font-normal placeholder:text-[#52525B] bg-white border rounded-xl outline-none tabular-nums min-h-[44px] ${
                  budgetError
                    ? 'border-[#D91B24] focus:border-[#D91B24]'
                    : 'border-[#D4D4D8] focus:border-[#111217]'
                }`}
              />
              {customBudgetInput !== '' && (
                <button
                  type="button"
                  aria-label="Clear maximum budget"
                  onClick={() => {
                    setCustomBudgetInput('');
                    setBudgetError(null);
                    onBudgetChange(null);
                  }}
                  className="absolute right-1.5 w-8 h-8 inline-flex items-center justify-center rounded-lg text-[#27272A] hover:text-[#111217] hover:bg-zinc-100 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
            {budgetError && (
              <p
                id="custom-max-budget-error"
                role="alert"
                className="text-base font-bold text-[#D91B24] mt-1.5 leading-snug"
              >
                {budgetError}
              </p>
            )}
          </div>
        </div>

        {/* Airbnb-Style Category Filter Pills Above the Menu (wraps cleanly on 375px) */}
        <div
          role="group"
          aria-label="Filter menu by category"
          className="flex flex-wrap items-center gap-2.5 sm:gap-3 mb-6"
        >
          {CATEGORY_PILLS.map(({ value, label, Icon }) => {
            const isActive = selectedCategory === value;
            return (
              <button
                key={value}
                type="button"
                aria-pressed={isActive}
                onClick={() => {
                  setSelectedCategory(value);
                  if (viewMode === 'stalls') onViewModeChange('meals');
                }}
                className={`inline-flex items-center gap-2 sm:gap-2.5 px-4 sm:px-5 py-2.5 sm:py-3 text-base font-bold rounded-full border transition-all whitespace-nowrap shrink-0 min-h-[44px] sm:min-h-[48px] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#111217] ${
                  isActive
                    ? 'bg-[#D91B24] border-[#D91B24] text-white shadow-sm'
                    : 'bg-white border-[#D4D4D8] text-[#111217] hover:border-[#111217] hover:bg-zinc-50'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{label}</span>
              </button>
            );
          })}
        </div>

        {/* VIEW 1: MEALS GRID */}
        {viewMode === 'meals' ? (
          <>
            <div className="flex flex-wrap items-center justify-between gap-2 mb-6">
              <p className="text-base sm:text-lg font-medium text-[#27272A] tabular-nums">
                Showing <strong className="font-bold text-[#111217]">{filteredMeals.length}</strong>{' '}
                {filteredMeals.length === 1 ? 'dish' : 'dishes'}
                {maxBudget !== null ? (
                  <>
                    {' '}
                    at <strong className="font-bold text-[#111217]">₱{maxBudget}</strong> or less
                  </>
                ) : priceRange === 'under-60' ? (
                  <>
                    {' '}
                    under <strong className="font-bold text-[#111217]">₱60</strong>
                  </>
                ) : priceRange === '60-100' ? (
                  <>
                    {' '}
                    from <strong className="font-bold text-[#111217]">₱60 to ₱100</strong>
                  </>
                ) : null}
                {selectedStallId !== 'all' ? (
                  <>
                    {' '}
                    from{' '}
                    <strong className="font-bold text-[#111217]">
                      {stallMap.get(selectedStallId)?.stallNumber}
                    </strong>
                  </>
                ) : (
                  ' across MSU-IIT stalls'
                )}
              </p>
            </div>

            {filteredMeals.length === 0 ? (
              <div
                role="status"
                className="bg-white border border-[#D4D4D8] rounded-2xl p-8 sm:p-10 text-center"
              >
                <h3 className="font-display text-2xl font-extrabold text-[#111217] mb-2">
                  No meals match your search or budget
                </h3>
                <p className="text-base sm:text-lg text-[#27272A] max-w-lg mx-auto mb-6">
                  Try increasing your peso budget, choosing another category, or
                  clearing your search to see available campus meals.
                </p>
                <button
                  type="button"
                  onClick={resetAllFilters}
                  className="px-6 py-3 text-base font-bold text-white bg-[#D91B24] hover:bg-[#B5141C] rounded-xl min-h-[48px] cursor-pointer transition-colors"
                >
                  Reset Filters
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
                {filteredMeals.map((meal) => {
                  const stall = stallMap.get(meal.stallId);
                  const isSaved = savedIds.includes(meal.id);
                  const inTray = tray.find((t) => t.mealId === meal.id);
                  const isStallClosed = stall?.isOpen === false;
                  const isSoldOut = meal.availability === 'Sold Out';
                  const isAddDisabled = isStallClosed || isSoldOut;

                  return (
                    <article
                      key={meal.id}
                      className="bg-white border border-[#D4D4D8] rounded-2xl overflow-hidden flex flex-col transition-transform duration-150 hover:-translate-y-0.5 hover:shadow-[0_10px_28px_rgba(17,18,23,0.08)]"
                    >
                      <button
                        type="button"
                        onClick={() => setActiveMeal(meal)}
                        className="text-left block w-full cursor-pointer focus-visible:outline-2 focus-visible:outline-[#D91B24]"
                      >
                        <DishIllustration
                          artType={meal.artType}
                          imageUrl={meal.imageUrl}
                          alt={meal.name}
                          soldOut={isSoldOut}
                          closed={isStallClosed}
                        />
                      </button>

                      <div className="p-5 sm:p-6 flex-1 flex flex-col justify-between gap-4">
                        <div>
                          {/* Bold Stall Name & Metadata Row (>=16px) */}
                          <p className="text-base text-[#27272A] mb-1.5 tabular-nums">
                            <strong className="font-bold text-[#111217]">
                              {stall?.stallNumber} · {stall?.name}
                            </strong>{' '}
                            · {meal.prepMinutes} min
                          </p>

                          {/* Dish Name + Save Heart */}
                          <div className="flex items-start justify-between gap-3 mb-2">
                            <h3 className="font-display text-xl font-bold text-[#111217] leading-snug">
                              <button
                                type="button"
                                onClick={() => setActiveMeal(meal)}
                                className="text-left hover:text-[#D91B24] transition-colors cursor-pointer"
                              >
                                {meal.name}
                              </button>
                            </h3>
                            <button
                              type="button"
                              onClick={() => toggleSaved(meal.id)}
                              aria-label={
                                isSaved
                                  ? `Remove ${meal.name} from saved`
                                  : `Save ${meal.name}`
                              }
                              className="w-10 h-10 -mr-2 -mt-1 shrink-0 inline-flex items-center justify-center rounded-xl text-[#27272A] hover:text-[#D91B24] hover:bg-[#FFF1F2] transition-colors cursor-pointer"
                            >
                              <Heart
                                className={`w-5 h-5 ${
                                  isSaved ? 'fill-[#D91B24] text-[#D91B24]' : ''
                                }`}
                              />
                            </button>
                          </div>

                          <p className="text-base text-[#27272A] leading-relaxed mb-3">
                            {meal.description}
                          </p>

                          {/* Clean unboxed dietary & serving info */}
                          <p className="text-base text-[#27272A]">
                            {meal.servingInfo}
                            {meal.dietaryNotes.length > 0
                              ? ` · ${meal.dietaryNotes.join(' · ')}`
                              : ''}
                          </p>
                        </div>

                        {/* Price, Availability & Action Row */}
                        <div className="pt-4 border-t border-[#D4D4D8] flex flex-wrap items-center justify-between gap-3">
                          <div>
                            <p className="font-display text-2xl font-extrabold text-[#111217] tabular-nums leading-none mb-2">
                              ₱{meal.price}
                            </p>
                            {renderAvailability(meal.availability, isStallClosed)}
                          </div>

                          <div className="flex items-center gap-2 shrink-0">
                            <button
                              type="button"
                              onClick={() => setActiveMeal(meal)}
                              className="px-3.5 py-2.5 text-base font-bold text-[#111217] bg-white border border-[#D4D4D8] hover:border-[#111217] rounded-xl min-h-[44px] whitespace-nowrap cursor-pointer"
                            >
                              Details
                            </button>
                            <button
                              type="button"
                              disabled={isAddDisabled}
                              aria-disabled={isAddDisabled}
                              onClick={() => {
                                if (!isAddDisabled) addToTray(meal.id);
                              }}
                              aria-label={
                                isStallClosed
                                  ? `${stall?.stallNumber} is closed`
                                  : isSoldOut
                                    ? `${meal.name} is sold out`
                                    : `Add ${meal.name} to Your Meal Tray${
                                        inTray ? ` (${inTray.quantity} currently in tray)` : ''
                                      }`
                              }
                              className={`px-4 py-2.5 text-base font-bold rounded-xl min-h-[44px] whitespace-nowrap transition-colors tabular-nums ${
                                isAddDisabled
                                  ? 'bg-zinc-100 border border-[#D4D4D8] text-[#52525B] opacity-85 cursor-not-allowed select-none'
                                  : 'bg-[#D91B24] text-white font-bold hover:bg-[#B5141C] cursor-pointer'
                              }`}
                            >
                              {isStallClosed
                                ? 'Closed'
                                : isSoldOut
                                  ? 'Sold Out'
                                  : inTray
                                    ? `+ Add (${inTray.quantity})`
                                    : '+ Add'}
                            </button>
                          </div>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </>
        ) : (
          /* VIEW 2: ALL 10 CANTEEN STALLS DIRECTORY */
          <div id="stalls">
            <p className="text-base sm:text-lg font-medium text-[#27272A] mb-6">
              Browse all 10 MSU-IIT University Canteen stalls. Select any stall to view
              its full menu and prices.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {stalls.map((stall) => {
                const stallMeals = meals.filter((m) => m.stallId === stall.id);
                const isStallClosed = stall.isOpen === false;
                const availableCount = isStallClosed
                  ? 0
                  : stallMeals.filter((m) => m.availability === 'Available').length;

                return (
                  <div
                    key={stall.id}
                    className="bg-white border border-[#D4D4D8] rounded-2xl p-6 flex flex-col justify-between gap-5 hover:border-[#111217] transition-colors"
                  >
                    <div>
                      <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                        <div className="flex items-center gap-2">
                          <span className="text-base font-bold text-[#D91B24] tabular-nums">
                            {stall.stallNumber}
                          </span>
                          <span
                            className={`inline-flex items-center px-2.5 py-0.5 text-base font-bold rounded-md border ${
                              isStallClosed
                                ? 'bg-[#FFF1F2] text-[#D91B24] border-[#D91B24]'
                                : 'bg-emerald-50 text-[#14532D] border-emerald-300'
                            }`}
                          >
                            {isStallClosed ? 'Closed' : 'Open'}
                          </span>
                        </div>
                        <span className="text-base font-medium text-[#27272A] tabular-nums">
                          {stall.hours}
                        </span>
                      </div>

                      <h3 className="font-display text-2xl font-extrabold text-[#111217] mb-2">
                        {stall.name}
                      </h3>

                      <p className="text-base text-[#27272A] mb-4">
                        {stall.specialty}
                      </p>

                      <div className="space-y-1.5 text-base text-[#27272A]">
                        <p className="flex items-center gap-2">
                          <MapPin className="w-4 h-4 text-[#D91B24] shrink-0" aria-hidden="true" />
                          <span>{stall.locationNote}</span>
                        </p>
                        <p className="tabular-nums">
                          Price range:{' '}
                          <strong className="font-extrabold text-[#111217]">
                            {stall.priceRange}
                          </strong>
                          {' · '}
                          Avg wait ~{stall.avgWaitMinutes} min
                          {stall.halalFriendly ? ' · Halal-friendly' : ''}
                        </p>
                      </div>
                    </div>

                    <div className="pt-4 border-t border-[#D4D4D8] flex flex-wrap items-center justify-between gap-3">
                      <span
                        className={`text-base font-bold tabular-nums ${
                          isStallClosed ? 'text-[#D91B24]' : 'text-[#14532D]'
                        }`}
                      >
                        {isStallClosed
                          ? 'Stall currently closed'
                          : `${availableCount} of ${stallMeals.length} dishes available`}
                      </span>

                      <button
                        type="button"
                        onClick={() => {
                          setSelectedStallId(stall.id);
                          setSelectedCategory('All');
                          onViewModeChange('meals');
                        }}
                        className="px-5 py-2.5 text-base font-bold text-white bg-[#D91B24] hover:bg-[#B5141C] rounded-xl min-h-[44px] whitespace-nowrap cursor-pointer"
                      >
                        View {stall.stallNumber} Menu
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Meal & Stall Detail Modal */}
      {activeMeal && activeStall && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="meal-detail-title"
          className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4 sm:p-6"
          onClick={() => setActiveMeal(null)}
        >
          <div
            className="bg-white rounded-2xl max-w-xl w-full overflow-hidden border border-[#D4D4D8] shadow-2xl max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative">
              <DishIllustration
                artType={activeMeal.artType}
                imageUrl={activeMeal.imageUrl}
                alt={activeMeal.name}
                soldOut={activeMeal.availability === 'Sold Out'}
                closed={activeStallClosed}
              />
              <button
                type="button"
                onClick={() => setActiveMeal(null)}
                aria-label="Close dish details"
                className="absolute top-3 right-3 w-11 h-11 rounded-full bg-white text-[#111217] border border-[#D4D4D8] hover:border-[#111217] inline-flex items-center justify-center shadow-md cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 sm:p-8">
              <p className="text-base font-bold text-[#D91B24] mb-1 tabular-nums">
                {activeStall.stallNumber} · {activeStall.name}
              </p>

              <div className="flex items-start justify-between gap-4 mb-3">
                <h3
                  id="meal-detail-title"
                  className="font-display text-2xl sm:text-3xl font-extrabold text-[#111217]"
                >
                  {activeMeal.name}
                </h3>
                <span className="font-display text-2xl sm:text-3xl font-extrabold text-[#111217] tabular-nums shrink-0">
                  ₱{activeMeal.price}
                </span>
              </div>

              <div className="mb-4">
                {renderAvailability(activeMeal.availability, activeStallClosed)}
              </div>

              <p className="text-lg text-[#27272A] leading-relaxed mb-6">
                {activeMeal.description}
              </p>

              <dl className="divide-y divide-[#D4D4D8] border-y border-[#D4D4D8] text-base mb-6">
                <div className="py-3 flex justify-between gap-4">
                  <dt className="font-bold text-[#111217]">Serving Size</dt>
                  <dd className="text-[#27272A] text-right">{activeMeal.servingInfo}</dd>
                </div>
                <div className="py-3 flex justify-between gap-4">
                  <dt className="font-bold text-[#111217]">Dietary &amp; Notes</dt>
                  <dd className="text-[#27272A] text-right">
                    {activeMeal.category}
                    {activeMeal.dietaryNotes.length > 0
                      ? ` · ${activeMeal.dietaryNotes.join(' · ')}`
                      : ''}
                  </dd>
                </div>
                <div className="py-3 flex justify-between gap-4">
                  <dt className="font-bold text-[#111217]">Stall Location</dt>
                  <dd className="text-[#27272A] text-right">{activeStall.locationNote}</dd>
                </div>
                <div className="py-3 flex justify-between gap-4">
                  <dt className="font-bold text-[#111217]">Stall Hours</dt>
                  <dd className="text-[#27272A] text-right tabular-nums">
                    {activeStall.hours} (~{activeMeal.prepMinutes} min wait)
                  </dd>
                </div>
              </dl>

              <div className="flex flex-wrap gap-3">
                <button
                  type="button"
                  disabled={activeMeal.availability === 'Sold Out' || activeStallClosed}
                  aria-disabled={activeMeal.availability === 'Sold Out' || activeStallClosed}
                  onClick={() => {
                    if (activeMeal.availability === 'Sold Out' || activeStallClosed) return;
                    addToTray(activeMeal.id);
                    setActiveMeal(null);
                  }}
                  className={`flex-1 py-3.5 px-5 text-base font-bold rounded-xl min-h-[48px] transition-colors ${
                    activeMeal.availability === 'Sold Out' || activeStallClosed
                      ? 'bg-zinc-100 border border-[#D4D4D8] text-[#52525B] opacity-85 cursor-not-allowed select-none'
                      : 'bg-[#D91B24] hover:bg-[#B5141C] text-white font-bold cursor-pointer'
                  }`}
                >
                  {activeStallClosed
                    ? 'Closed'
                    : activeMeal.availability === 'Sold Out'
                      ? 'Sold Out'
                      : 'Add to Your Meal Tray'}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setSelectedStallId(activeStall.id);
                    setSelectedCategory('All');
                    onViewModeChange('meals');
                    setActiveMeal(null);
                  }}
                  className="py-3.5 px-5 text-base font-bold text-[#111217] bg-white border border-[#D4D4D8] hover:border-[#111217] rounded-xl min-h-[48px] whitespace-nowrap cursor-pointer"
                >
                  See All from {activeStall.stallNumber}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Sticky Bottom "Your Meal Tray" Bar & Expandable Summary */}
      <div
        role="region"
        aria-label="Your Meal Tray"
        className="fixed bottom-0 inset-x-0 z-40 shadow-[0_-10px_32px_rgba(17,18,23,0.18)]"
      >
          {/* Expandable White Tray Summary Drawer */}
          {trayExpanded && (
            <div className="bg-white text-[#111217] border-t border-[#D4D4D8]">
              <div className="max-w-7xl mx-auto px-4 sm:px-8 py-5 max-h-[75vh] overflow-y-auto">
                <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#D4D4D8]">
                  <div>
                    <h3 className="font-display text-lg sm:text-xl font-extrabold text-[#111217]">
                      {sampleReceipt
                        ? `Claim Receipt (${sampleReceipt.orderCode})`
                        : `Tray Summary (${trayCount} ${trayCount === 1 ? 'item' : 'items'})`}
                    </h3>
                    <div className="flex flex-wrap items-center gap-2.5 mt-1">
                      {sampleReceipt ? (
                        <span className="text-base font-extrabold text-[#111217] tabular-nums">
                          Total: ₱{sampleReceipt.total}
                        </span>
                      ) : (
                      <>
                        <span className="text-base font-extrabold text-[#111217] tabular-nums">
                          Total: ₱{trayTotal}
                        </span>
                        {maxBudget !== null && (
                          <span
                            className={`inline-flex items-center px-2.5 py-0.5 text-base font-bold rounded-md border tabular-nums ${
                              trayTotal <= maxBudget
                                ? 'bg-emerald-50 text-[#14532D] border-emerald-300'
                                : 'bg-rose-50 text-[#D91B24] border-rose-300'
                            }`}
                          >
                            {trayTotal <= maxBudget
                              ? `Within budget (₱${maxBudget} max)`
                              : `Over budget by ₱${trayTotal - maxBudget}`}
                          </span>
                        )}
                      </>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  {trayDetails.length > 0 && !sampleReceipt && (
                    <button
                      type="button"
                      onClick={() => {
                        setTray([]);
                        setTrayExpanded(false);
                      }}
                      className="inline-flex items-center gap-1.5 px-4 py-2 text-base font-bold text-[#111217] bg-white hover:border-[#111217] border border-[#D4D4D8] rounded-xl min-h-[44px] cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4 text-[#D91B24]" aria-hidden="true" />
                      <span>Clear Tray</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setTrayExpanded(false)}
                    aria-label="Close tray summary"
                    className="w-10 h-10 inline-flex items-center justify-center rounded-xl bg-white border border-[#D4D4D8] text-[#111217] hover:border-[#111217] cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {sampleReceipt ? (
                /* Claim Receipt Card & Order Tracker */
                <div className="pt-5">
                  <div className="bg-white border-2 border-[#111217] rounded-2xl p-5 sm:p-6 space-y-5">
                    {/* Header with Unique Order Code */}
                    <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-[#D4D4D8]">
                      <div className="flex items-start gap-3">
                        <div className="w-11 h-11 rounded-xl bg-[#FFF1F2] border border-[#D91B24]/30 flex items-center justify-center shrink-0">
                          <Receipt className="w-5 h-5 text-[#D91B24]" aria-hidden="true" />
                        </div>
                        <div>
                          <p className="text-base font-bold text-[#D91B24]">
                            Claim Receipt
                          </p>
                          <h4 className="font-display text-2xl font-extrabold text-[#111217] tabular-nums">
                            Order Code: {sampleReceipt.orderCode}
                          </h4>
                        </div>
                      </div>

                      <span
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-base font-bold rounded-lg border ${
                          sampleReceipt.status === 'Ready for Pickup'
                            ? 'bg-[#D91B24] text-white border-[#D91B24]'
                            : 'text-[#111217] bg-[#FFF1F2] border-[#D91B24]'
                        }`}
                      >
                        {sampleReceipt.status === 'Ready for Pickup' ? (
                          <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                        ) : (
                          <Clock className="w-4 h-4 text-[#D91B24] shrink-0" aria-hidden="true" />
                        )}
                        <span>Status: {sampleReceipt.status}</span>
                      </span>
                    </div>

                    {/* Order Tracker */}
                    <div className="bg-white border border-[#D4D4D8] rounded-xl p-4">
                      <p className="text-base font-bold text-[#111217] mb-3">
                        Order Tracker
                      </p>
                      <ol className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <li className="flex items-center gap-2.5 p-3 rounded-xl border border-[#D4D4D8] bg-white">
                          <CheckCircle2 className="w-5 h-5 text-[#14532D] shrink-0" aria-hidden="true" />
                          <div>
                            <p className="text-base font-bold text-[#111217]">1. Placed</p>
                            <p className="text-base text-[#27272A]">Order received</p>
                          </div>
                        </li>
                        <li
                          aria-current={sampleReceipt.status === 'Preparing' ? 'step' : undefined}
                          className={`flex items-center gap-2.5 p-3 rounded-xl ${
                            sampleReceipt.status === 'Preparing'
                              ? 'border-2 border-[#D91B24] bg-[#FFF1F2]'
                              : 'border border-[#D4D4D8] bg-white'
                          }`}
                        >
                          {sampleReceipt.status === 'Ready for Pickup' ? (
                            <CheckCircle2 className="w-5 h-5 text-[#14532D] shrink-0" aria-hidden="true" />
                          ) : (
                            <Clock className="w-5 h-5 text-[#D91B24] shrink-0" aria-hidden="true" />
                          )}
                          <div>
                            <p
                              className={`text-base font-extrabold ${
                                sampleReceipt.status === 'Preparing'
                                  ? 'text-[#D91B24]'
                                  : 'text-[#111217]'
                              }`}
                            >
                              2. Preparing
                            </p>
                            <p className="text-base font-semibold text-[#111217]">
                              {sampleReceipt.status === 'Ready for Pickup'
                                ? 'Completed'
                                : 'Current status'}
                            </p>
                          </div>
                        </li>
                        <li
                          aria-current={
                            sampleReceipt.status === 'Ready for Pickup' ? 'step' : undefined
                          }
                          className={`flex items-center gap-2.5 p-3 rounded-xl ${
                            sampleReceipt.status === 'Ready for Pickup'
                              ? 'border-2 border-[#D91B24] bg-[#FFF1F2]'
                              : 'border border-[#D4D4D8] bg-white'
                          }`}
                        >
                          <ShoppingBag
                            className={`w-5 h-5 shrink-0 ${
                              sampleReceipt.status === 'Ready for Pickup'
                                ? 'text-[#D91B24]'
                                : 'text-[#52525B]'
                            }`}
                            aria-hidden="true"
                          />
                          <div>
                            <p
                              className={`text-base font-extrabold ${
                                sampleReceipt.status === 'Ready for Pickup'
                                  ? 'text-[#D91B24]'
                                  : 'text-[#27272A]'
                              }`}
                            >
                              3. Ready for Pickup
                            </p>
                            <p className="text-base font-semibold text-[#111217]">
                              {sampleReceipt.status === 'Ready for Pickup'
                                ? `Claim at ${sampleReceipt.pickupTime}`
                                : `At ${sampleReceipt.pickupTime}`}
                            </p>
                          </div>
                        </li>
                      </ol>
                    </div>

                    {/* Pickup Time & Payment Method Summary */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div className="p-3.5 rounded-xl border border-[#D4D4D8] bg-white">
                        <p className="text-base font-semibold text-[#27272A]">Pickup Time</p>
                        <p className="text-lg font-extrabold text-[#111217] mt-0.5 tabular-nums">
                          {sampleReceipt.pickupTime}
                        </p>
                      </div>
                      <div className="p-3.5 rounded-xl border border-[#D4D4D8] bg-white">
                        <p className="text-base font-semibold text-[#27272A]">Payment Method</p>
                        <p className="text-lg font-extrabold text-[#111217] mt-0.5">
                          {sampleReceipt.paymentMethod}
                        </p>
                      </div>
                    </div>

                    {/* Itemized Order List */}
                    <div>
                      <p className="text-base font-bold text-[#111217] mb-2.5">
                        Itemized Order
                      </p>
                      <ul className="divide-y divide-[#D4D4D8] border border-[#D4D4D8] rounded-xl bg-white">
                        {sampleReceipt.items.map((item) => (
                          <li
                            key={item.mealId}
                            className="px-4 py-3 flex flex-wrap items-center justify-between gap-2"
                          >
                            <div className="min-w-0">
                              <p className="text-base font-bold text-[#111217]">
                                {item.quantity} × {item.name}
                              </p>
                              <p className="text-base text-[#27272A] tabular-nums">
                                <strong className="font-bold text-[#111217]">
                                  {item.stallNumber} · {item.stallName}
                                </strong>{' '}
                                (₱{item.unitPrice} each)
                              </p>
                            </div>
                            <span className="text-base font-extrabold text-[#111217] tabular-nums">
                              ₱{item.subtotal}
                            </span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    {/* Receipt Total & Actions */}
                    <div className="pt-4 border-t border-[#D4D4D8] flex flex-wrap items-center justify-between gap-4">
                      <div>
                        <p className="text-base text-[#27272A]">
                          Simulated canteen order — no real payment, personal info, or passwords required.
                        </p>
                        <p className="font-display text-2xl font-extrabold text-[#111217] tabular-nums mt-1">
                          Total: ₱{sampleReceipt.total}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => setActiveReceiptCode(null)}
                        className="px-5 py-3 text-base font-bold text-white bg-[#D91B24] hover:bg-[#B5141C] rounded-xl min-h-[48px] whitespace-nowrap cursor-pointer transition-colors"
                      >
                        Start New Order
                      </button>
                    </div>
                  </div>
                </div>
              ) : trayDetails.length === 0 ? (
                <p className="py-6 text-base text-[#27272A] text-center">
                  Your tray is empty—tap <strong className="font-bold text-[#D91B24]">+ Add</strong> on any available meal.
                </p>
              ) : (
                <div className="pt-4 space-y-6">
                  {/* Tray Items Grid */}
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                    {trayDetails.map(({ meal, stall, quantity, subtotal }) => (
                      <div
                        key={meal.id}
                        className="bg-white border border-[#D4D4D8] rounded-xl px-4 py-3 flex items-center justify-between gap-3"
                      >
                        <div className="min-w-0">
                          <p className="text-base font-bold text-[#111217] truncate">
                            {meal.name}
                          </p>
                          <p className="text-base text-[#27272A] tabular-nums">
                            <strong className="font-bold text-[#111217]">
                              {stall?.stallNumber}
                            </strong>{' '}
                            · <strong className="font-bold text-[#111217]">₱{meal.price}</strong>{' '}
                            each ·{' '}
                            <strong className="font-extrabold text-[#111217]">
                              ₱{subtotal}
                            </strong>
                          </p>
                        </div>

                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            onClick={() => updateTrayQty(meal.id, -1)}
                            aria-label={`Decrease ${meal.name} quantity`}
                            className="w-9 h-9 rounded-lg bg-white border border-[#D4D4D8] text-[#111217] hover:border-[#111217] inline-flex items-center justify-center cursor-pointer"
                          >
                            <Minus className="w-4 h-4" />
                          </button>
                          <span className="w-6 text-center text-base font-bold text-[#111217] tabular-nums">
                            {quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => updateTrayQty(meal.id, 1)}
                            aria-label={`Increase ${meal.name} quantity`}
                            className="w-9 h-9 rounded-lg bg-white border border-[#D4D4D8] text-[#111217] hover:border-[#111217] inline-flex items-center justify-center cursor-pointer"
                          >
                            <Plus className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => removeFromTray(meal.id)}
                            aria-label={`Remove ${meal.name} from tray`}
                            title="Remove item"
                            className="w-9 h-9 ml-1 rounded-lg bg-white border border-[#D4D4D8] text-[#27272A] hover:text-[#D91B24] hover:border-[#D91B24] inline-flex items-center justify-center cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Checkout & Pickup Step */}
                  <div className="border-t border-[#D4D4D8] pt-5">
                    <div className="bg-white border border-[#D4D4D8] rounded-2xl p-4 sm:p-6 space-y-5">
                      <div>
                        <h4 className="font-display text-lg sm:text-xl font-extrabold text-[#111217]">
                          Checkout &amp; Pickup
                        </h4>
                        <p className="text-base text-[#27272A] mt-0.5">
                          Choose your pickup time and payment method. No real payment, personal info, or passwords required.
                        </p>
                      </div>

                      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                        {/* Pickup Time Selection */}
                        <div className="space-y-3">
                          <p className="flex items-center gap-2 text-base font-bold text-[#111217]">
                            <Clock className="w-4 h-4 text-[#D91B24] shrink-0" aria-hidden="true" />
                            <span>Pickup Time</span>
                          </p>
                          <div className="flex flex-wrap gap-2">
                            {PICKUP_TIME_OPTIONS.map((option) => {
                              const isSelected = pickupPreset === option.value;
                              return (
                                <button
                                  key={option.value}
                                  type="button"
                                  aria-pressed={isSelected}
                                  onClick={() => {
                                    setPickupPreset(option.value);
                                    setPickupTimeError(null);
                                  }}
                                  className={`px-4 py-2.5 text-base font-bold rounded-full border transition-colors whitespace-nowrap min-h-[44px] cursor-pointer ${
                                    isSelected
                                      ? 'bg-[#D91B24] border-[#D91B24] text-white'
                                      : 'bg-white border-[#D4D4D8] text-[#111217] hover:border-[#111217]'
                                  }`}
                                >
                                  {option.label}
                                </button>
                              );
                            })}
                          </div>

                          {pickupPreset === 'Custom' && (
                            <div className="pt-1 max-w-xs">
                              <label
                                htmlFor="custom-pickup-time"
                                className="block text-base font-bold text-[#111217] mb-1.5"
                              >
                                Custom pickup time
                              </label>
                              <input
                                id="custom-pickup-time"
                                type="time"
                                value={customPickupTime}
                                onChange={(e) => {
                                  setCustomPickupTime(e.target.value);
                                  if (e.target.value.trim()) {
                                    setPickupTimeError(null);
                                  }
                                }}
                                className="w-full px-3.5 py-2.5 text-base font-bold text-[#111217] bg-white border border-[#D4D4D8] focus:border-[#111217] rounded-xl outline-none min-h-[44px]"
                              />
                              {pickupTimeError && (
                                <p
                                  role="alert"
                                  className="text-base font-bold text-[#D91B24] mt-1.5"
                                >
                                  {pickupTimeError}
                                </p>
                              )}
                            </div>
                          )}
                        </div>

                        {/* Payment Method Selection */}
                        <div className="space-y-3">
                          <p className="flex items-center gap-2 text-base font-bold text-[#111217]">
                            <Wallet className="w-4 h-4 text-[#D91B24] shrink-0" aria-hidden="true" />
                            <span>Payment Method</span>
                          </p>
                          <div className="flex flex-wrap gap-2">
                            {PAYMENT_METHODS.map((method) => {
                              const isSelected = paymentMethod === method;
                              return (
                                <button
                                  key={method}
                                  type="button"
                                  aria-pressed={isSelected}
                                  onClick={() => setPaymentMethod(method)}
                                  className={`px-4 py-2.5 text-base font-bold rounded-full border transition-colors whitespace-nowrap min-h-[44px] cursor-pointer ${
                                    isSelected
                                      ? 'bg-[#D91B24] border-[#D91B24] text-white'
                                      : 'bg-white border-[#D4D4D8] text-[#111217] hover:border-[#111217]'
                                  }`}
                                >
                                  {method}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      </div>

                      <div className="pt-4 border-t border-[#D4D4D8] flex flex-wrap items-center justify-between gap-4">
                        <div className="text-base text-[#27272A]">
                          <span>Selected pickup: </span>
                          <strong className="font-bold text-[#111217]">
                            {pickupPreset === 'Custom'
                              ? customPickupTime
                                ? formatTime24To12(customPickupTime)
                                : 'Choose time'
                              : pickupPreset}
                          </strong>
                          <span> · </span>
                          <strong className="font-bold text-[#111217]">
                            {paymentMethod}
                          </strong>
                          <span> · </span>
                          <strong className="font-extrabold text-[#111217] tabular-nums">
                            ₱{trayTotal}
                          </strong>
                        </div>

                        <button
                          type="button"
                          onClick={handleConfirmSampleOrder}
                          className="w-full sm:w-auto px-6 py-3 text-base font-bold text-white bg-[#D91B24] hover:bg-[#B5141C] rounded-xl min-h-[48px] whitespace-nowrap cursor-pointer transition-colors"
                        >
                          Confirm Order
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Tappable Sticky Bottom Bar */}
        <button
          type="button"
          aria-expanded={trayExpanded}
          onClick={() => setTrayExpanded((prev) => !prev)}
          className="w-full bg-[#111217] hover:bg-[#1C1D24] text-white border-t border-white/15 transition-colors cursor-pointer text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D91B24]"
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-8 h-16 flex items-center justify-between gap-2 sm:gap-3">
            <div className="flex items-center gap-1.5 sm:gap-3 min-w-0">
              <ShoppingBag className="w-5 h-5 text-[#D91B24] shrink-0" aria-hidden="true" />
              <span className="font-display text-base sm:text-lg font-bold whitespace-nowrap truncate">
                Your Meal Tray
              </span>
              {sampleReceipt && trayCount === 0 ? (
                <span className="text-base text-zinc-200 tabular-nums whitespace-nowrap truncate">
                  · {sampleReceipt.orderCode} ({sampleReceipt.status})
                </span>
              ) : (
                <span className="text-base text-zinc-200 tabular-nums whitespace-nowrap shrink-0">
                  · {trayCount} {trayCount === 1 ? 'item' : 'items'}
                </span>
              )}
              {maxBudget !== null && trayCount > 0 && (
                <span
                  className={`hidden md:inline-flex items-center px-2.5 py-0.5 text-base font-bold rounded-md tabular-nums whitespace-nowrap ${
                    trayTotal <= maxBudget
                      ? 'bg-emerald-950 text-emerald-100 border border-emerald-700/70'
                      : 'bg-[#D91B24] text-white font-bold'
                  }`}
                >
                  {trayTotal <= maxBudget
                    ? 'Within budget'
                    : `Over budget by ₱${trayTotal - maxBudget}`}
                </span>
              )}
            </div>

            <div className="flex items-center gap-2 sm:gap-3 shrink-0">
              <div className="text-right whitespace-nowrap">
                <span className="hidden sm:inline text-base text-zinc-200 mr-1.5">Total:</span>
                <span className="font-display text-base sm:text-xl font-extrabold text-white tabular-nums">
                  ₱{sampleReceipt && trayCount === 0 ? sampleReceipt.total : trayTotal}
                </span>
              </div>

              <span className="inline-flex items-center gap-1 px-2.5 sm:px-3 py-1.5 text-base font-bold bg-white/15 text-white rounded-full whitespace-nowrap">
                <span className="hidden sm:inline">
                  {trayExpanded ? 'Hide' : sampleReceipt && trayCount === 0 ? 'Receipt' : 'Summary'}
                </span>
                {trayExpanded ? (
                  <ChevronDown className="w-4 h-4" aria-hidden="true" />
                ) : (
                  <ChevronUp className="w-4 h-4" aria-hidden="true" />
                )}
              </span>
            </div>
          </div>
        </button>
      </div>
    </section>
  );
};
