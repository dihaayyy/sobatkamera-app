"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { useAuth } from "@/contexts/AuthContext";
import {
  EMPTY_NAVBAR_DATA,
  fetchNavbarData,
  type NavbarData,
} from "@/lib/navbar-data";
import { navbarService } from "@/services/navbar.service";
import { ApiError } from "@/lib/api";
import type { AddToCartRequest } from "@/types/navbar-api";

const REFRESH_INTERVAL_MS = 60_000;

type NavbarDataContextType = NavbarData & {
  refresh: () => Promise<void>;
  markNotificationRead: (id: string) => Promise<void>;
  markAllNotificationsRead: () => Promise<void>;
  addToCart: (data: AddToCartRequest) => Promise<void>;
  removeCartItem: (id: string) => Promise<void>;
  setWishlisted: (productId: string, wishlisted: boolean) => Promise<void>;
};

const NavbarDataContext = createContext<NavbarDataContextType | undefined>(
  undefined
);

// Data navbar dibagi lewat context supaya komponen lain (kartu produk, halaman produk)
// bisa mengubah keranjang/wishlist dan badge navbar langsung ikut terbarui.
export function NavbarDataProvider({ children }: { children: ReactNode }) {
  const { token, isAuthenticated, logout } = useAuth();
  const activeToken = isAuthenticated ? token : null;
  const [data, setData] = useState<NavbarData>(EMPTY_NAVBAR_DATA);

  const refresh = useCallback(async () => {
    if (!activeToken) return;
    try {
      const updates = await fetchNavbarData(activeToken);
      setData((previous) => ({ ...previous, ...updates }));
    } catch (error) {
      // Token ditolak backend (logout dari perangkat lain / kedaluwarsa): keluarkan user.
      // Error lain (mis. server sedang mati): tetap tampilkan data terakhir.
      if (error instanceof ApiError && error.status === 401) logout();
    }
  }, [activeToken, logout]);

  // Kosong saat belum login. Saat login, diambil sekali lalu diperbarui tiap 60 detik
  // dan setiap kali tab browser kembali aktif.
  useEffect(() => {
    if (!activeToken) {
      setData(EMPTY_NAVBAR_DATA);
      return;
    }

    refresh();
    const interval = setInterval(refresh, REFRESH_INTERVAL_MS);
    const handleVisibility = () => {
      if (document.visibilityState === "visible") refresh();
    };
    document.addEventListener("visibilitychange", handleVisibility);

    return () => {
      clearInterval(interval);
      document.removeEventListener("visibilitychange", handleVisibility);
    };
  }, [activeToken, refresh]);

  const requireToken = useCallback(() => {
    if (!activeToken) throw new Error("Silakan masuk terlebih dahulu.");
    return activeToken;
  }, [activeToken]);

  const markNotificationRead = useCallback(
    async (id: string) => {
      const current = requireToken();
      const target = data.notifications.find((item) => item.id === id);
      if (!target || target.read) return;

      // Langsung tandai di UI, request berjalan di belakang
      setData((previous) => ({
        ...previous,
        notifications: previous.notifications.map((item) =>
          item.id === id ? { ...item, read: true } : item
        ),
        unreadNotificationCount: Math.max(0, previous.unreadNotificationCount - 1),
      }));

      try {
        await navbarService.markNotificationRead(id, current);
      } catch {
        await refresh(); // kembalikan ke kondisi server kalau gagal
      }
    },
    [data.notifications, refresh, requireToken]
  );

  const markAllNotificationsRead = useCallback(async () => {
    const current = requireToken();
    setData((previous) => ({
      ...previous,
      notifications: previous.notifications.map((item) => ({ ...item, read: true })),
      unreadNotificationCount: 0,
    }));

    try {
      await navbarService.markAllNotificationsRead(current);
    } catch {
      await refresh();
    }
  }, [refresh, requireToken]);

  const addToCart = useCallback(
    async (input: AddToCartRequest) => {
      await navbarService.addToCart(input, requireToken());
      await refresh();
    },
    [refresh, requireToken]
  );

  const removeCartItem = useCallback(
    async (id: string) => {
      const current = requireToken();
      setData((previous) => ({
        ...previous,
        cart: previous.cart.filter((item) => item.id !== id),
      }));

      try {
        await navbarService.removeCartItem(id, current);
      } finally {
        await refresh();
      }
    },
    [refresh, requireToken]
  );

  const setWishlisted = useCallback(
    async (productId: string, wishlisted: boolean) => {
      const current = requireToken();
      setData((previous) => ({
        ...previous,
        wishlistIds: wishlisted
          ? [...previous.wishlistIds.filter((id) => id !== productId), productId]
          : previous.wishlistIds.filter((id) => id !== productId),
      }));

      try {
        if (wishlisted) {
          await navbarService.addToWishlist(productId, current);
        } else {
          await navbarService.removeFromWishlist(productId, current);
        }
      } finally {
        await refresh();
      }
    },
    [refresh, requireToken]
  );

  const value: NavbarDataContextType = {
    ...data,
    refresh,
    markNotificationRead,
    markAllNotificationsRead,
    addToCart,
    removeCartItem,
    setWishlisted,
  };

  return (
    <NavbarDataContext.Provider value={value}>
      {children}
    </NavbarDataContext.Provider>
  );
}

export function useNavbarData() {
  const context = useContext(NavbarDataContext);
  if (context === undefined) {
    throw new Error("useNavbarData must be used within a NavbarDataProvider");
  }
  return context;
}
