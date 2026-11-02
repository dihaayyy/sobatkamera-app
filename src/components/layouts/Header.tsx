"use client";

import Link from "next/link";
import { useState, useEffect } from "react";
import { useAuth } from "@/contexts/AuthContext";
import {
  Menu,
  X,
  LogOut,
  Camera,
  ChevronDown,
  Heart,
  ShoppingCart,
  Search,
  LayoutGrid,
} from "lucide-react";
import { categories, categoryHref } from "@/lib/categories";
import { useNavbarData } from "@/lib/use-navbar-data";
import NavDropdown, { DotBadge } from "@/components/layouts/navbar/NavDropdown";
import NotificationMenu from "@/components/layouts/navbar/NotificationMenu";
import MessageMenu from "@/components/layouts/navbar/MessageMenu";
import CartMenu from "@/components/layouts/navbar/CartMenu";
import WishlistMenu from "@/components/layouts/navbar/WishlistMenu";
import AccountMenu, {
  Avatar,
  LinkCount,
  visibleAccountLinks,
} from "@/components/layouts/navbar/AccountMenu";

// Form pencarian: submit ke /catalog?q=..., jalan tanpa JavaScript tambahan.
function SearchForm({ className = "" }: { className?: string }) {
  return (
    <form action="/catalog" method="get" role="search" className={className}>
      <label className="flex h-11 w-full items-center gap-3 rounded-xl border border-gray-200 bg-gray-100 px-4 transition-colors focus-within:border-gray-900 focus-within:bg-white">
        <Search className="h-5 w-5 shrink-0 text-gray-900" />
        <input
          type="search"
          name="q"
          placeholder="Cari yang anda inginkan..."
          className="w-full bg-transparent text-sm text-gray-900 outline-none placeholder:text-gray-400"
        />
      </label>
    </form>
  );
}

export default function Header() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const { user, isAuthenticated, logout, isLoading } = useAuth();
  const {
    notifications,
    unreadNotificationCount,
    chats,
    complaints,
    pendingReviews,
    cart,
    wishlist,
    wishlistIds,
    store,
    activeOrders,
    markNotificationRead,
    markAllNotificationsRead,
    removeCartItem,
  } = useNavbarData();

  // Close mobile menu when screen size changes
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 768) {
        setIsMobileMenuOpen(false);
      }
    };

    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const handleLogout = () => {
    setIsMobileMenuOpen(false);
    void logout();
  };

  const toggleMobileMenu = () => {
    setIsMobileMenuOpen(!isMobileMenuOpen);
  };

  const logo = (
    <Link href="/" className="flex shrink-0 items-center gap-3">
      <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-black text-white">
        <Camera className="h-5 w-5" />
      </span>
      <span
        className={`text-xl font-bold text-gray-900 lg:text-2xl ${
          isAuthenticated ? "hidden min-[400px]:inline" : ""
        }`}
      >
        SobatKamera
      </span>
    </Link>
  );

  // Tamu yang klik wishlist/keranjang diarahkan ke halaman login dulu
  const guestIconClass =
    "flex h-10 w-10 items-center justify-center rounded-lg text-gray-900 transition-colors hover:bg-gray-100";
  const guestLinks = (
    <>
      <Link href="/login?redirect=/wishlist" aria-label="Wishlist" className={guestIconClass}>
        <Heart className="h-6 w-6" />
      </Link>
      <Link href="/login" aria-label="Keranjang" className={guestIconClass}>
        <ShoppingCart className="h-6 w-6" />
      </Link>
    </>
  );

  const userMenus = (
    <>
      <NotificationMenu
        notifications={notifications}
        unreadCount={unreadNotificationCount}
        onRead={markNotificationRead}
        onReadAll={markAllNotificationsRead}
      />
      <MessageMenu
        chats={chats}
        complaints={complaints}
        pendingReviews={pendingReviews}
      />
      <WishlistMenu items={wishlist} total={wishlistIds.length} />
      <CartMenu cart={cart} onRemove={removeCartItem} />
    </>
  );

  // Show loading skeleton during auth check
  if (isLoading) {
    return (
      <header className="bg-white shadow-sm fixed top-0 w-full z-50">
        <div className="container mx-auto px-4 py-3 flex items-center gap-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gray-200 rounded-lg animate-pulse"></div>
            <div className="w-32 h-6 bg-gray-200 rounded animate-pulse"></div>
          </div>
          <div className="hidden md:block h-11 flex-1 bg-gray-200 rounded-xl animate-pulse"></div>
          <div className="ml-auto flex items-center gap-4">
            <div className="w-20 h-9 bg-gray-200 rounded-lg animate-pulse"></div>
            <div className="w-20 h-9 bg-gray-200 rounded-lg animate-pulse"></div>
          </div>
        </div>
      </header>
    );
  }

  return (
    <header className="bg-white shadow-sm fixed top-0 w-full z-50">
      <div className="container mx-auto px-4">
        <div className="flex items-center gap-4 py-3 md:gap-6">
          {logo}

          {/* Search (desktop) */}
          <SearchForm className="hidden flex-1 md:block" />

          {/* Desktop Actions */}
          <div className="ml-auto hidden items-center gap-2 md:flex">
            <NavDropdown
              label="Kategori"
              triggerClassName="mr-2 flex items-center gap-1 font-semibold text-gray-900 transition-colors hover:text-gray-600"
              panelClassName="md:w-[480px]"
              trigger={
                <>
                  <LayoutGrid className="h-6 w-6 lg:hidden" />
                  <span className="hidden lg:inline">Kategori</span>
                  <ChevronDown className="h-4 w-4" />
                </>
              }
            >
              <div className="grid grid-cols-2 gap-1 p-2">
                {categories.map(({ slug, label, description, icon: Icon }) => (
                  <Link
                    key={slug}
                    href={categoryHref(slug)}
                    className="flex items-center gap-3 rounded-md px-3 py-2 hover:bg-gray-50"
                  >
                    <Icon className="w-5 h-5 shrink-0 text-gray-900" />
                    <span>
                      <span className="block text-sm font-medium text-gray-900">
                        {label}
                      </span>
                      <span className="block text-xs text-gray-500">
                        {description}
                      </span>
                    </span>
                  </Link>
                ))}
              </div>
            </NavDropdown>

            {isAuthenticated ? (
              <>
                {userMenus}
                <div className="ml-2">
                  <AccountMenu
                    user={user}
                    store={store}
                    activeOrders={activeOrders}
                    onLogout={handleLogout}
                  />
                </div>
              </>
            ) : (
              <>
                {guestLinks}
                <div className="ml-2 flex items-center gap-2">
                  <Link
                    href="/login"
                    className="rounded-lg border border-gray-900 px-5 py-2 text-sm font-medium text-gray-900 transition-colors hover:bg-gray-100"
                  >
                    Masuk
                  </Link>
                  <Link
                    href="/register"
                    className="rounded-lg border border-black bg-black px-5 py-2 text-sm font-medium text-white transition-colors hover:bg-gray-800"
                  >
                    Daftar
                  </Link>
                </div>
              </>
            )}
          </div>

          {/* Mobile Actions */}
          <div className="ml-auto flex items-center gap-1 md:hidden">
            {isAuthenticated ? userMenus : guestLinks}
            <button
              onClick={toggleMobileMenu}
              aria-label={`Menu${isAuthenticated && activeOrders.total ? `, ${activeOrders.total} pesanan berjalan` : ""}`}
              aria-expanded={isMobileMenuOpen}
              className="relative flex h-10 w-10 items-center justify-center rounded-lg text-gray-900 transition-colors hover:bg-gray-100"
            >
              {isMobileMenuOpen ? (
                <X className="w-6 h-6" />
              ) : (
                <Menu className="w-6 h-6" />
              )}
              <DotBadge show={isAuthenticated && !isMobileMenuOpen && activeOrders.total > 0} />
            </button>
          </div>
        </div>

        {/* Search (mobile) */}
        <SearchForm className="pb-3 md:hidden" />

        {/* Mobile Navigation */}
        {isMobileMenuOpen && (
          <div className="md:hidden max-h-[calc(100vh-8rem)] overflow-y-auto border-t border-gray-200 py-4">
            <nav className="space-y-4">
              {isAuthenticated && (
                <div className="pb-4 border-b border-gray-200">
                  <div className="flex items-center gap-3">
                    <Avatar user={user} />
                    <div className="min-w-0">
                      <p className="truncate font-semibold text-gray-900">
                        {user?.name}
                      </p>
                      {user?.email && (
                        <p className="truncate text-xs text-gray-500">
                          {user.email}
                        </p>
                      )}
                    </div>
                  </div>
                  <div className="mt-4 grid grid-cols-2 gap-x-4 gap-y-3">
                    {visibleAccountLinks(user, store, activeOrders).map(
                      ({ href, label, icon: Icon, count }) => (
                        <Link
                          key={label}
                          href={href}
                          className="flex items-center gap-2 text-sm text-gray-600 hover:text-gray-900 transition-colors"
                          onClick={() => setIsMobileMenuOpen(false)}
                        >
                          <Icon className="w-4 h-4 shrink-0" />
                          {label}
                          <LinkCount count={count} />
                        </Link>
                      )
                    )}
                  </div>
                </div>
              )}

              <div>
                <p className="mb-3 text-sm font-semibold text-gray-900">
                  Kategori
                </p>
                <div className="grid grid-cols-2 gap-x-4 gap-y-3">
                  {categories.map(({ slug, label, icon: Icon }) => (
                    <Link
                      key={slug}
                      href={categoryHref(slug)}
                      className="flex items-center gap-2 text-sm text-gray-600 hover:text-gray-900 transition-colors"
                      onClick={() => setIsMobileMenuOpen(false)}
                    >
                      <Icon className="w-4 h-4 shrink-0" />
                      {label}
                    </Link>
                  ))}
                </div>
              </div>

              {isAuthenticated ? (
                <div className="pt-4 border-t border-gray-200">
                  <button
                    onClick={handleLogout}
                    className="flex items-center gap-2 text-sm font-medium text-red-600 hover:text-red-700 transition-colors"
                  >
                    <LogOut className="h-4 w-4" />
                    Keluar
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-3 pt-4 border-t border-gray-200">
                  <Link
                    href="/login"
                    className="rounded-lg border border-gray-900 px-4 py-2 text-center font-medium text-gray-900 transition-colors hover:bg-gray-100"
                    onClick={() => setIsMobileMenuOpen(false)}
                  >
                    Masuk
                  </Link>
                  <Link
                    href="/register"
                    className="rounded-lg bg-black px-4 py-2 text-center font-medium text-white transition-colors hover:bg-gray-800"
                    onClick={() => setIsMobileMenuOpen(false)}
                  >
                    Daftar
                  </Link>
                </div>
              )}
            </nav>
          </div>
        )}
      </div>
    </header>
  );
}
