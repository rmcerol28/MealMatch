import React, { useEffect, useState } from 'react';
import { Eye, EyeOff, GraduationCap, LogOut, Sparkles, Store, X } from 'lucide-react';
import { CanteenStall } from '../data/canteenData';

export type UserRole = 'buyer' | 'seller';

export type DemoSession =
  | {
      role: 'buyer';
      username: string;
    }
  | {
      role: 'seller';
      username: string;
      stallId: number;
    };

interface DemoLoginModalProps {
  isOpen: boolean;
  session: DemoSession | null;
  stalls: CanteenStall[];
  initialSellerStallId: number;
  onClose: () => void;
  onLoginSuccess: (nextSession: DemoSession) => void;
  onLogout: () => void;
}

export const DemoLoginModal: React.FC<DemoLoginModalProps> = ({
  isOpen,
  session,
  stalls,
  initialSellerStallId,
  onClose,
  onLoginSuccess,
  onLogout,
}) => {
  const [selectedRole, setSelectedRole] = useState<UserRole>(
    session?.role ?? 'buyer'
  );
  const [chosenStallId, setChosenStallId] = useState<number>(
    session?.role === 'seller' ? session.stallId : initialSellerStallId
  );
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setSelectedRole(session?.role ?? 'buyer');
    setChosenStallId(
      session?.role === 'seller' ? session.stallId : initialSellerStallId
    );
    setUsername(session?.username ?? '');
    setPassword('');
    setShowPassword(false);
    setErrorMsg(null);
  }, [isOpen, session, initialSellerStallId]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleQuickFill = () => {
    if (selectedRole === 'buyer') {
      setUsername('iit_buyer_demo');
      setPassword('demo1234');
    } else {
      setUsername(`stall${chosenStallId}_demo`);
      setPassword('demo1234');
    }
    setErrorMsg(null);
  };

  const handleRoleSelect = (role: UserRole) => {
    setSelectedRole(role);
    setErrorMsg(null);
    if (
      username === 'iit_buyer_demo' ||
      /^stall\d+_demo$/.test(username)
    ) {
      setUsername(role === 'buyer' ? 'iit_buyer_demo' : `stall${chosenStallId}_demo`);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedUser = username.trim();
    const trimmedPass = password.trim();

    if (!trimmedUser || !trimmedPass) {
      setErrorMsg(
        'Enter any test username and password, or tap "Quick-fill demo account".'
      );
      return;
    }

    if (selectedRole === 'buyer') {
      onLoginSuccess({
        role: 'buyer',
        username: trimmedUser,
      });
      return;
    }

    onLoginSuccess({
      role: 'seller',
      username: trimmedUser,
      stallId: chosenStallId,
    });
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="login-modal-title"
      className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4 sm:p-6"
      onClick={onClose}
    >
      <div
        className="bg-white border border-[#D4D4D8] rounded-2xl max-w-xl w-full shadow-2xl max-h-[92vh] overflow-y-auto p-6 sm:p-8"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 pb-5 border-b border-[#D4D4D8]">
          <div>
            <p className="text-base font-bold text-[#D91B24] mb-1">
              MealMatch Demo Access
            </p>
            <h2
              id="login-modal-title"
              className="font-display text-2xl sm:text-3xl font-extrabold text-[#111217]"
            >
              Who&apos;s pulling up?
            </h2>
            <p className="text-base text-[#27272A] mt-1">
              Pick your vibe below. Simulated campus demo only—no real personal data needed.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close login modal"
            className="w-11 h-11 rounded-full bg-white border border-[#D4D4D8] hover:border-[#111217] text-[#111217] inline-flex items-center justify-center shrink-0 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate className="pt-6 space-y-5">
          {/* Two Casual Gen-Z Role Choices */}
          <div>
            <p className="text-base font-bold text-[#111217] mb-2.5">
              Choose how you&apos;re using MealMatch
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                aria-pressed={selectedRole === 'buyer'}
                onClick={() => handleRoleSelect('buyer')}
                className={`text-left p-4 rounded-2xl border-2 transition-colors cursor-pointer flex items-start gap-3 ${
                  selectedRole === 'buyer'
                    ? 'border-[#D91B24] bg-[#FFF1F2]'
                    : 'border-[#D4D4D8] bg-white hover:border-[#111217]'
                }`}
              >
                <div className="w-10 h-10 rounded-xl bg-white border border-[#D4D4D8] flex items-center justify-center shrink-0">
                  <GraduationCap
                    className={`w-5 h-5 ${
                      selectedRole === 'buyer' ? 'text-[#D91B24]' : 'text-[#111217]'
                    }`}
                    aria-hidden="true"
                  />
                </div>
                <div className="min-w-0">
                  <p className="text-base font-extrabold text-[#111217] leading-snug">
                    Hungry &amp; Browsing (Buyer)
                  </p>
                  <p className="text-base text-[#27272A] mt-0.5 leading-snug">
                    Check stall menus, budget meals &amp; your orders
                  </p>
                </div>
              </button>

              <button
                type="button"
                aria-pressed={selectedRole === 'seller'}
                onClick={() => handleRoleSelect('seller')}
                className={`text-left p-4 rounded-2xl border-2 transition-colors cursor-pointer flex items-start gap-3 ${
                  selectedRole === 'seller'
                    ? 'border-[#D91B24] bg-[#FFF1F2]'
                    : 'border-[#D4D4D8] bg-white hover:border-[#111217]'
                }`}
              >
                <div className="w-10 h-10 rounded-xl bg-white border border-[#D4D4D8] flex items-center justify-center shrink-0">
                  <Store
                    className={`w-5 h-5 ${
                      selectedRole === 'seller' ? 'text-[#D91B24]' : 'text-[#111217]'
                    }`}
                    aria-hidden="true"
                  />
                </div>
                <div className="min-w-0">
                  <p className="text-base font-extrabold text-[#111217] leading-snug">
                    Running a Stall (Seller)
                  </p>
                  <p className="text-base text-[#27272A] mt-0.5 leading-snug">
                    Open your stall profile, prices &amp; menu items
                  </p>
                </div>
              </button>
            </div>
          </div>

          {/* Stall Selection (Shown when Seller is chosen) */}
          {selectedRole === 'seller' && (
            <div>
              <label
                htmlFor="login-stall-select"
                className="block text-base font-bold text-[#111217] mb-1.5"
              >
                Your Canteen Stall (Stall 1–10)
              </label>
              <select
                id="login-stall-select"
                value={chosenStallId}
                onChange={(e) => {
                  const nextId = Number(e.target.value);
                  setChosenStallId(nextId);
                  if (/^stall\d+_demo$/.test(username)) {
                    setUsername(`stall${nextId}_demo`);
                  }
                }}
                className="w-full px-4 py-3 text-base font-bold text-[#111217] bg-white border border-[#D4D4D8] focus:border-[#111217] rounded-xl min-h-[48px] cursor-pointer"
              >
                {stalls.map((stall) => (
                  <option key={stall.id} value={stall.id}>
                    {stall.stallNumber} — {stall.name}
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Quick-fill demo helper */}
          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
            <span className="text-base text-[#27272A]">
              Demo credentials (for testing):
            </span>
            <button
              type="button"
              onClick={handleQuickFill}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-base font-bold text-[#D91B24] bg-[#FFF1F2] hover:bg-rose-100 border border-[#D91B24]/40 rounded-lg cursor-pointer transition-colors"
            >
              <Sparkles className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Quick-fill demo account</span>
            </button>
          </div>

          {/* Labeled Username & Password Inputs */}
          <div className="space-y-4">
            <div>
              <label
                htmlFor="login-username"
                className="block text-base font-bold text-[#111217] mb-1.5"
              >
                Username
              </label>
              <input
                id="login-username"
                type="text"
                autoComplete="off"
                value={username}
                onChange={(e) => {
                  setUsername(e.target.value);
                  if (errorMsg) setErrorMsg(null);
                }}
                placeholder={
                  selectedRole === 'buyer'
                    ? 'e.g. iit_buyer_demo'
                    : `e.g. stall${chosenStallId}_demo`
                }
                className="w-full px-4 py-3 text-base font-semibold text-[#111217] placeholder:font-normal placeholder:text-[#52525B] bg-white border border-[#D4D4D8] focus:border-[#111217] rounded-xl outline-none min-h-[48px]"
              />
            </div>

            <div>
              <label
                htmlFor="login-password"
                className="block text-base font-bold text-[#111217] mb-1.5"
              >
                Password
              </label>
              <div className="relative flex items-center">
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="off"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (errorMsg) setErrorMsg(null);
                  }}
                  placeholder="Enter demo password"
                  className="w-full pl-4 pr-12 py-3 text-base font-semibold text-[#111217] placeholder:font-normal placeholder:text-[#52525B] bg-white border border-[#D4D4D8] focus:border-[#111217] rounded-xl outline-none min-h-[48px]"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-2 w-9 h-9 inline-flex items-center justify-center rounded-lg text-[#27272A] hover:text-[#111217] hover:bg-zinc-100 cursor-pointer"
                >
                  {showPassword ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>
          </div>

          {errorMsg && (
            <p role="alert" className="text-base font-bold text-[#D91B24]">
              {errorMsg}
            </p>
          )}

          <div className="pt-2 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <button
              type="submit"
              className="flex-1 py-3.5 px-6 text-base font-bold text-white bg-[#D91B24] hover:bg-[#B5141C] rounded-xl min-h-[48px] cursor-pointer transition-colors"
            >
              {selectedRole === 'buyer'
                ? 'Continue as Buyer'
                : `Enter Stall ${chosenStallId} Profile`}
            </button>

            {session && (
              <button
                type="button"
                onClick={() => {
                  onLogout();
                  onClose();
                }}
                className="inline-flex items-center justify-center gap-2 py-3.5 px-5 text-base font-bold text-[#111217] bg-white border border-[#D4D4D8] hover:border-[#111217] rounded-xl min-h-[48px] whitespace-nowrap cursor-pointer"
              >
                <LogOut className="w-4 h-4 text-[#D91B24]" aria-hidden="true" />
                <span>Log out</span>
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
};
