"use client";

import Link from "next/link";
import Image from "next/image";
import { useState, useEffect } from "react";
import { useAuth } from "@/contexts/AuthContext";
import {
  Menu,
  X,
  User,
  Settings,
  LogOut,
  Camera,
  Heart,
  ChevronDown,
  Shield,
  ShoppingCart,
  ListOrdered,
  Clock5,
  Search,
} from "lucide-react";
import { categories, categoryHref } from "@/lib/categories";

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
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const [cartCount] = useState(3); // Dummy jumlah item di keranjang

  const { user, isAuthenticated, logout, isLoading } = useAuth();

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
    logout();
    setIsUserMenuOpen(false);
  };

  const toggleMobileMenu = () => {
    setIsMobileMenuOpen(!isMobileMenuOpen);
  };

  const toggleUserMenu = () => {
    setIsUserMenuOpen(!isUserMenuOpen);
  };

  // Tamu yang klik keranjang diarahkan ke halaman login dulu
  const cartHref = isAuthenticated ? "/cart" : "/login";

  const logo = (
    <Link href="/" className="flex shrink-0 items-center gap-3">
      <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-black text-white">
        <Camera className="h-5 w-5" />
      </span>
      <span className="text-xl font-bold text-gray-900 md:text-2xl">
        SobatKamera
      </span>
    </Link>
  );

  const cartButton = (
    <Link
      href={cartHref}
      aria-label="Keranjang"
      className="relative p-2 text-gray-900 transition-colors hover:text-gray-600"
    >
      <ShoppingCart className="h-6 w-6" />
      {isAuthenticated && cartCount > 0 && (
        <span className="absolute -top-0.5 -right-0.5 flex h-5 w-5 items-center justify-center rounded-full bg-red-500 text-xs text-white">
          {cartCount}
        </span>
      )}
    </Link>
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
          <div className="ml-auto hidden items-center gap-4 md:flex">
            {/* Kategori Dropdown */}
            <div className="group relative">
              <button
                type="button"
                className="flex items-center gap-1 font-semibold text-gray-900 transition-colors hover:text-gray-600"
              >
                Kategori
                <ChevronDown className="w-4 h-4 transition-transform group-hover:rotate-180 group-focus-within:rotate-180" />
              </button>

              <div className="invisible absolute right-0 top-full z-50 pt-3 opacity-0 transition-opacity group-hover:visible group-hover:opacity-100 group-focus-within:visible group-focus-within:opacity-100">
                <div className="grid w-[480px] grid-cols-2 gap-1 rounded-lg border border-gray-200 bg-white p-2 shadow-lg">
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
              </div>
            </div>

            {cartButton}

            {isAuthenticated ? (
              <>
                {/* Favorites */}
                <Link
                  href="/favorites"
                  aria-label="Favorit"
                  className="p-2 text-gray-900 transition-colors hover:text-red-600"
                >
                  <Heart className="w-6 h-6" />
                </Link>

                {/* User Menu */}
                <div className="relative">
                  <button
                    onClick={toggleUserMenu}
                    className="flex items-center gap-2 text-gray-900 transition-colors hover:text-gray-600"
                  >
                    <div className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center overflow-hidden">
                      {user?.avatar ? (
                        <Image
                          src={user.avatar}
                          alt={user.name}
                          width={32}
                          height={32}
                          className="rounded-full object-cover"
                        />
                      ) : (
                        <User className="w-4 h-4" />
                      )}
                    </div>
                    <span className="max-w-[120px] truncate font-medium">
                      {user?.name || "User"}
                    </span>
                    {user?.role === "ADMIN" && (
                      <span className="text-xs bg-purple-100 text-purple-800 px-2 py-1 rounded-full flex items-center">
                        <Shield className="w-3 h-3 mr-1" />
                        Admin
                      </span>
                    )}
                    <ChevronDown className="w-4 h-4" />
                  </button>

                  {/* User Dropdown Menu */}
                  {isUserMenuOpen && (
                    <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg border border-gray-200 py-2 z-50">
                      <Link
                        href="/dashboard"
                        className="flex items-center px-4 py-2 text-gray-700 hover:bg-gray-50"
                        onClick={() => setIsUserMenuOpen(false)}
                      >
                        <User className="w-4 h-4 mr-3" />
                        Profil Saya
                      </Link>

                      {user?.role === "ADMIN" && (
                        <Link
                          href="/admin"
                          className="flex items-center px-4 py-2 text-gray-700 hover:bg-gray-50"
                          onClick={() => setIsUserMenuOpen(false)}
                        >
                          <Shield className="w-4 h-4 mr-3" />
                          Admin Panel
                        </Link>
                      )}
                      <Link
                        href="/dashboard/products"
                        className="flex items-center px-4 py-2 text-gray-700 hover:bg-gray-50"
                        onClick={() => setIsUserMenuOpen(false)}
                      >
                        <ListOrdered className="w-4 h-4 mr-3" />
                        Pesanan Saya
                      </Link>

                      <Link
                        href="/dashboard/products"
                        className="flex items-center px-4 py-2 text-gray-700 hover:bg-gray-50"
                        onClick={() => setIsUserMenuOpen(false)}
                      >
                        <Heart className="w-4 h-4 mr-3" />
                        Favorit
                      </Link>

                      <Link
                        href="/dashboard/profile"
                        className="flex items-center px-4 py-2 text-gray-700 hover:bg-gray-50"
                        onClick={() => setIsUserMenuOpen(false)}
                      >
                        <Clock5 className="w-4 h-4 mr-3" />
                        Riwayat Sewa
                      </Link>

                      <Link
                        href="/dashboard/profile"
                        className="flex items-center px-4 py-2 text-gray-700 hover:bg-gray-50"
                        onClick={() => setIsUserMenuOpen(false)}
                      >
                        <Settings className="w-4 h-4 mr-3" />
                        Pengaturan
                      </Link>

                      <hr className="my-2" />

                      <button
                        onClick={handleLogout}
                        className="flex items-center w-full px-4 py-2 text-red-600 hover:bg-red-50"
                      >
                        <LogOut className="w-4 h-4 mr-3" />
                        Keluar
                      </button>
                    </div>
                  )}
                </div>
              </>
            ) : (
              <div className="flex items-center gap-2">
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
            )}
          </div>

          {/* Mobile Actions */}
          <div className="ml-auto flex items-center gap-1 md:hidden">
            {cartButton}
            <button
              onClick={toggleMobileMenu}
              aria-label="Menu"
              className="p-2 text-gray-900 transition-colors hover:text-gray-600"
            >
              {isMobileMenuOpen ? (
                <X className="w-6 h-6" />
              ) : (
                <Menu className="w-6 h-6" />
              )}
            </button>
          </div>
        </div>

        {/* Search (mobile) */}
        <SearchForm className="pb-3 md:hidden" />

        {/* Mobile Navigation */}
        {isMobileMenuOpen && (
          <div className="md:hidden max-h-[calc(100vh-8rem)] overflow-y-auto border-t border-gray-200 py-4">
            <nav className="space-y-4">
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
                <div className="space-y-4 pt-4 border-t border-gray-200">
                  <div className="flex items-center space-x-2">
                    <div className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center overflow-hidden">
                      {user?.avatar ? (
                        <Image
                          src={user.avatar}
                          alt={user.name}
                          width={32}
                          height={32}
                          className="rounded-full object-cover"
                        />
                      ) : (
                        <User className="w-4 h-4 text-gray-900" />
                      )}
                    </div>
                    <span className="font-medium text-gray-800">
                      {user?.name}
                    </span>
                    {user?.role === "ADMIN" && (
                      <span className="text-xs bg-purple-100 text-purple-800 px-2 py-1 rounded-full">
                        Admin
                      </span>
                    )}
                  </div>

                  <Link
                    href="/dashboard"
                    className="block text-gray-600 hover:text-gray-900 transition-colors"
                    onClick={() => setIsMobileMenuOpen(false)}
                  >
                    Dashboard
                  </Link>

                  {user?.role === "ADMIN" && (
                    <Link
                      href="/admin"
                      className="block text-gray-600 hover:text-gray-900 transition-colors"
                      onClick={() => setIsMobileMenuOpen(false)}
                    >
                      Admin Panel
                    </Link>
                  )}

                  <Link
                    href="/favorites"
                    className="block text-gray-600 hover:text-gray-900 transition-colors"
                    onClick={() => setIsMobileMenuOpen(false)}
                  >
                    Favorit
                  </Link>

                  <button
                    onClick={handleLogout}
                    className="block text-red-600 hover:text-red-700 transition-colors"
                  >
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

      {/* Click Outside Handler for User Menu */}
      {isUserMenuOpen && (
        <div
          className="fixed inset-0 bg-transparent z-40"
          onClick={() => setIsUserMenuOpen(false)}
        />
      )}
    </header>
  );
}
