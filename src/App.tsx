import { useEffect, useState } from 'react';
import { AboutSection } from './components/AboutSection';
import { BudgetFinderSection, FinderViewMode } from './components/BudgetFinderSection';
import { DemoLoginModal, DemoSession } from './components/DemoLoginModal';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { SellerDashboard } from './components/SellerDashboard';
import {
  CANTEEN_STALLS,
  CanteenStall,
  ClaimOrder,
  MEAL_ITEMS,
  MealItem,
} from './data/canteenData';

const STALLS_STORAGE_KEY = 'mealmatch_stalls_v1';
const MEALS_STORAGE_KEY = 'mealmatch_meals_v1';
const SESSION_STORAGE_KEY = 'mealmatch_demo_session_v1';
const ORDERS_STORAGE_KEY = 'mealmatch_orders_v1';

const INITIAL_SAMPLE_ORDERS: ClaimOrder[] = [
  {
    orderCode: '#MM-101',
    items: [
      {
        mealId: 'm1',
        stallId: 1,
        name: 'Chicken Adobo with Steamed Rice',
        stallNumber: 'Stall 1',
        stallName: "Ate Bing's Lutong Bahay",
        unitPrice: 65,
        quantity: 1,
        subtotal: 65,
      },
    ],
    total: 65,
    pickupTime: '12:00 PM',
    paymentMethod: 'GCash',
    status: 'Preparing',
    readyNoticeDismissed: false,
  },
  {
    orderCode: '#MM-102',
    items: [
      {
        mealId: 'm5',
        stallId: 2,
        name: 'Chicken Pastil Combo',
        stallNumber: 'Stall 2',
        stallName: 'Maranao Halal Kitchen',
        unitPrice: 45,
        quantity: 2,
        subtotal: 90,
      },
    ],
    total: 90,
    pickupTime: '12:15 PM',
    paymentMethod: 'Cash',
    status: 'Preparing',
    readyNoticeDismissed: false,
  },
];

function computePriceRangeForStall(
  stallId: number,
  allMeals: MealItem[],
  fallbackRange: string
): string {
  const stallMeals = allMeals.filter((m) => m.stallId === stallId);
  if (stallMeals.length === 0) return fallbackRange;
  const prices = stallMeals.map((m) => m.price);
  const min = Math.min(...prices);
  const max = Math.max(...prices);
  return min === max ? `₱${min}` : `₱${min} – ₱${max}`;
}

export default function App() {
  const [stalls, setStalls] = useState<CanteenStall[]>(() => {
    try {
      const raw = localStorage.getItem(STALLS_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as CanteenStall[];
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed.map((s) => ({ ...s, isOpen: s.isOpen ?? true }));
        }
      }
    } catch {
      // Ignore storage read errors
    }
    return CANTEEN_STALLS.map((s) => ({ ...s, isOpen: s.isOpen ?? true }));
  });

  const [meals, setMeals] = useState<MealItem[]>(() => {
    try {
      const raw = localStorage.getItem(MEALS_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as MealItem[];
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed;
        }
      }
    } catch {
      // Ignore storage read errors
    }
    return MEAL_ITEMS;
  });

  const [orders, setOrders] = useState<ClaimOrder[]>(() => {
    try {
      const raw = localStorage.getItem(ORDERS_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as ClaimOrder[];
        if (Array.isArray(parsed)) {
          return parsed;
        }
      }
      const legacyRaw = localStorage.getItem('mealmatch_buyer_orders_v1');
      if (legacyRaw) {
        const legacyParsed = JSON.parse(legacyRaw) as ClaimOrder[];
        if (Array.isArray(legacyParsed) && legacyParsed.length > 0) {
          return [...legacyParsed, ...INITIAL_SAMPLE_ORDERS];
        }
      }
    } catch {
      // Ignore storage read errors
    }
    return INITIAL_SAMPLE_ORDERS;
  });

  const [session, setSession] = useState<DemoSession | null>(() => {
    try {
      const raw = localStorage.getItem(SESSION_STORAGE_KEY);
      if (raw) {
        return JSON.parse(raw) as DemoSession;
      }
    } catch {
      // Ignore storage read errors
    }
    return null;
  });

  const [sellerPreviewingBuyer, setSellerPreviewingBuyer] = useState(false);
  const [loginModalOpen, setLoginModalOpen] = useState(false);

  const [maxBudget, setMaxBudget] = useState<number | null>(null);
  const [viewMode, setViewMode] = useState<FinderViewMode>('meals');
  const [initialStallFilter, setInitialStallFilter] = useState<number | 'all'>('all');
  const [focusSearchTrigger, setFocusSearchTrigger] = useState(0);

  useEffect(() => {
    try {
      localStorage.setItem(STALLS_STORAGE_KEY, JSON.stringify(stalls));
    } catch {
      // Ignore storage quota errors
    }
  }, [stalls]);

  useEffect(() => {
    try {
      localStorage.setItem(MEALS_STORAGE_KEY, JSON.stringify(meals));
    } catch {
      // Ignore storage quota errors
    }
  }, [meals]);

  useEffect(() => {
    try {
      localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(orders));
    } catch {
      // Ignore storage quota errors
    }
  }, [orders]);

  useEffect(() => {
    try {
      if (session) {
        localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(session));
      } else {
        localStorage.removeItem(SESSION_STORAGE_KEY);
      }
    } catch {
      // Ignore storage errors
    }
  }, [session]);

  const availableMealsCount = meals.filter((item) => {
    const stall = stalls.find((s) => s.id === item.stallId);
    return item.availability === 'Available' && stall?.isOpen !== false;
  }).length;

  const scrollToSection = (sectionId: string) => {
    window.requestAnimationFrame(() => {
      const el = document.getElementById(sectionId);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  };

  const navigateToSection = (sectionId: string, openStallsView = false) => {
    if (session?.role === 'seller' && !sellerPreviewingBuyer) {
      setSellerPreviewingBuyer(true);
    }
    if (sectionId === 'finder' || sectionId === 'stalls') {
      setViewMode(openStallsView || sectionId === 'stalls' ? 'stalls' : 'meals');
    }
    const targetId = sectionId === 'stalls' ? 'finder' : sectionId;
    scrollToSection(targetId);
  };

  const handleStartFinding = (presetBudget?: number) => {
    if (session?.role === 'seller') {
      setSellerPreviewingBuyer(true);
    }
    if (typeof presetBudget === 'number') {
      setMaxBudget(presetBudget);
    }
    setViewMode('meals');
    setFocusSearchTrigger((c) => c + 1);
    scrollToSection('finder');
  };

  const handleLoginSuccess = (nextSession: DemoSession) => {
    setSession(nextSession);
    setLoginModalOpen(false);

    if (nextSession.role === 'seller') {
      setSellerPreviewingBuyer(false);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    setSellerPreviewingBuyer(false);
    setViewMode('meals');
    scrollToSection('finder');
  };

  const handleLogout = () => {
    setSession(null);
    setSellerPreviewingBuyer(false);
    setInitialStallFilter('all');
  };

  const handleToggleStallOpen = (stallId: number) => {
    setStalls((prev) =>
      prev.map((s) =>
        s.id === stallId ? { ...s, isOpen: s.isOpen === false } : s
      )
    );
  };

  const handleToggleMealAvailability = (mealId: string) => {
    setMeals((prev) =>
      prev.map((m) =>
        m.id === mealId
          ? {
              ...m,
              availability: m.availability === 'Available' ? 'Sold Out' : 'Available',
            }
          : m
      )
    );
  };

  const handleUpdateMealPrice = (mealId: string, newPrice: number) => {
    if (!Number.isFinite(newPrice) || newPrice <= 0) return;
    const roundedPrice = Math.round(newPrice);
    const updatedMeals = meals.map((m) =>
      m.id === mealId ? { ...m, price: roundedPrice } : m
    );
    setMeals(updatedMeals);

    const targetMeal = updatedMeals.find((m) => m.id === mealId);
    if (targetMeal) {
      setStalls((prev) =>
        prev.map((s) =>
          s.id === targetMeal.stallId
            ? {
                ...s,
                priceRange: computePriceRangeForStall(
                  s.id,
                  updatedMeals,
                  s.priceRange
                ),
              }
            : s
        )
      );
    }
  };

  const handleUpdateMealImage = (
    mealId: string,
    imageUrl: string | undefined
  ) => {
    setMeals((prev) =>
      prev.map((m) => (m.id === mealId ? { ...m, imageUrl } : m))
    );
  };

  const handleAddMealItem = (newItem: MealItem) => {
    const updatedMeals = [newItem, ...meals];
    setMeals(updatedMeals);
    setStalls((prev) =>
      prev.map((s) =>
        s.id === newItem.stallId
          ? {
              ...s,
              priceRange: computePriceRangeForStall(
                s.id,
                updatedMeals,
                s.priceRange
              ),
            }
          : s
      )
    );
  };

  const handlePlaceOrder = (order: ClaimOrder) => {
    setOrders((prev) => [order, ...prev]);
  };

  const handleMarkOrderReady = (orderCode: string) => {
    setOrders((prev) =>
      prev.map((o) =>
        o.orderCode === orderCode
          ? { ...o, status: 'Ready for Pickup', readyNoticeDismissed: false }
          : o
      )
    );
  };

  const handleDismissReadyNotice = (orderCode: string) => {
    setOrders((prev) =>
      prev.map((o) =>
        o.orderCode === orderCode ? { ...o, readyNoticeDismissed: true } : o
      )
    );
  };

  const handleSimulateIncomingOrder = (stallId: number) => {
    const stall = stalls.find((s) => s.id === stallId);
    const candidateMeal =
      meals.find((m) => m.stallId === stallId && m.availability === 'Available') ??
      meals.find((m) => m.stallId === stallId);
    if (!stall || !candidateMeal) return;

    const nextNumber =
      orders.reduce((maxNum, o) => {
        const match = /^#MM-(\d+)$/.exec(o.orderCode);
        const parsed = match ? Number(match[1]) : 103;
        return Math.max(maxNum, parsed);
      }, 103) + 1;

    const pickupTimes = ['12:00 PM', '12:15 PM', '12:30 PM'];
    const methods: ClaimOrder['paymentMethod'][] = [
      'Cash',
      'GCash',
      'PayMaya',
      'Bank Transfer',
    ];

    const simulatedOrder: ClaimOrder = {
      orderCode: `#MM-${nextNumber}`,
      items: [
        {
          mealId: candidateMeal.id,
          stallId: stall.id,
          name: candidateMeal.name,
          stallNumber: stall.stallNumber,
          stallName: stall.name,
          unitPrice: candidateMeal.price,
          quantity: 1,
          subtotal: candidateMeal.price,
        },
      ],
      total: candidateMeal.price,
      pickupTime: pickupTimes[nextNumber % pickupTimes.length],
      paymentMethod: methods[nextNumber % methods.length],
      status: 'Preparing',
      readyNoticeDismissed: false,
    };

    setOrders((prev) => [simulatedOrder, ...prev]);
  };

  const handlePreviewBuyerMenu = (stallId: number) => {
    setInitialStallFilter(stallId);
    setViewMode('meals');
    setSellerPreviewingBuyer(true);
    scrollToSection('finder');
  };

  const showSellerProfile =
    session?.role === 'seller' && !sellerPreviewingBuyer;

  const activeSellerStall =
    session?.role === 'seller'
      ? stalls.find((s) => s.id === session.stallId) ?? stalls[0]
      : stalls[0];

  return (
    <div className="min-h-screen flex flex-col bg-white text-[#111217] overflow-x-clip">
      <Header
        onNavigate={navigateToSection}
        onOpenLogin={() => setLoginModalOpen(true)}
      />

      <main className="flex-1">
        {showSellerProfile && session?.role === 'seller' ? (
          <SellerDashboard
            stall={activeSellerStall}
            sellerUsername={session.username}
            meals={meals}
            orders={orders}
            onToggleStallOpen={handleToggleStallOpen}
            onToggleMealAvailability={handleToggleMealAvailability}
            onUpdateMealPrice={handleUpdateMealPrice}
            onUpdateMealImage={handleUpdateMealImage}
            onAddMealItem={handleAddMealItem}
            onMarkOrderReady={handleMarkOrderReady}
            onSimulateIncomingOrder={handleSimulateIncomingOrder}
            onPreviewBuyerMenu={handlePreviewBuyerMenu}
            onLogout={handleLogout}
          />
        ) : (
          <>
            <HeroSection
              totalMeals={meals.length}
              availableMealsCount={availableMealsCount}
              onStartFinding={handleStartFinding}
            />

            <BudgetFinderSection
              stalls={stalls}
              meals={meals}
              orders={orders}
              session={session}
              maxBudget={maxBudget}
              onBudgetChange={setMaxBudget}
              viewMode={viewMode}
              onViewModeChange={setViewMode}
              focusSearchTrigger={focusSearchTrigger}
              initialStallFilter={initialStallFilter}
              isSellerPreviewing={sellerPreviewingBuyer}
              onBackToStallProfile={() => {
                setSellerPreviewingBuyer(false);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              onPlaceOrder={handlePlaceOrder}
              onDismissReadyNotice={handleDismissReadyNotice}
              onLogout={handleLogout}
            />

            <AboutSection onJumpToFinder={() => handleStartFinding()} />
          </>
        )}
      </main>

      <Footer onNavigate={navigateToSection} />

      <DemoLoginModal
        isOpen={loginModalOpen}
        session={session}
        stalls={stalls}
        initialSellerStallId={session?.role === 'seller' ? session.stallId : 1}
        onClose={() => setLoginModalOpen(false)}
        onLoginSuccess={handleLoginSuccess}
        onLogout={handleLogout}
      />
    </div>
  );
}
