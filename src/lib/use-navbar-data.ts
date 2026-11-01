"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/contexts/AuthContext";
import { ApiError } from "@/lib/api";
import {
  EMPTY_NAVBAR_DATA,
  fetchNavbarData,
  type NavbarData,
} from "@/lib/navbar-data";
import { queryKeys } from "@/lib/query-keys";
import { navbarService } from "@/services/navbar.service";
import type { AddToCartRequest } from "@/types/navbar-api";

const REFRESH_INTERVAL_MS = 60_000;

const isUnauthorized = (error: unknown) =>
  error instanceof ApiError && error.status === 401;

function useNavbarQuery({ poll = false } = {}) {
  const { user, token, isAuthenticated, logout } = useAuth();
  const queryClient = useQueryClient();
  const activeToken = isAuthenticated ? token : null;
  const queryKey = queryKeys.navbar(user?.user_id ?? null);

  const query = useQuery({
    queryKey,
    queryFn: async () => {
      try {
        const updates = await fetchNavbarData(activeToken!);
        const previous = queryClient.getQueryData<NavbarData>(queryKey) ?? EMPTY_NAVBAR_DATA;
        return { ...previous, ...updates };
      } catch (error) {
        if (isUnauthorized(error)) void logout();
        throw error;
      }
    },
    enabled: !!activeToken,
    retry: (failureCount, error) => !isUnauthorized(error) && failureCount < 1,
    refetchInterval: poll ? REFRESH_INTERVAL_MS : false,
  });

  return { query, queryKey, activeToken };
}

export function NavbarDataSync() {
  useNavbarQuery({ poll: true });
  return null;
}


export function useNavbarData() {
  const queryClient = useQueryClient();
  const { query, queryKey, activeToken } = useNavbarQuery();
  const data = query.data ?? EMPTY_NAVBAR_DATA;

  const requireToken = () => {
    if (!activeToken) throw new Error("Silakan masuk terlebih dahulu.");
    return activeToken;
  };

  const patchCache = async (update: (previous: NavbarData) => NavbarData) => {
    await queryClient.cancelQueries({ queryKey });
    const previous = queryClient.getQueryData<NavbarData>(queryKey);
    if (previous) queryClient.setQueryData(queryKey, update(previous));
    return { previous };
  };

  const optimistic = {
    onError: (_error: unknown, _variables: unknown, context?: { previous?: NavbarData }) => {
      if (context?.previous) queryClient.setQueryData(queryKey, context.previous);
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey }),
  };

  const markNotificationReadMutation = useMutation({
    mutationFn: (id: string) => navbarService.markNotificationRead(id, requireToken()),
    onMutate: (id) =>
      patchCache((previous) => ({
        ...previous,
        notifications: previous.notifications.map((item) =>
          item.id === id ? { ...item, read: true } : item
        ),
        unreadNotificationCount: Math.max(0, previous.unreadNotificationCount - 1),
      })),
    ...optimistic,
  });

  const markAllNotificationsReadMutation = useMutation({
    mutationFn: () => navbarService.markAllNotificationsRead(requireToken()),
    onMutate: () =>
      patchCache((previous) => ({
        ...previous,
        notifications: previous.notifications.map((item) => ({ ...item, read: true })),
        unreadNotificationCount: 0,
      })),
    ...optimistic,
  });

  const addToCartMutation = useMutation({
    mutationFn: (input: AddToCartRequest) => navbarService.addToCart(input, requireToken()),
    onSuccess: () => queryClient.invalidateQueries({ queryKey }),
  });

  const removeCartItemMutation = useMutation({
    mutationFn: (id: string) => navbarService.removeCartItem(id, requireToken()),
    onMutate: (id) =>
      patchCache((previous) => ({
        ...previous,
        cart: previous.cart.filter((item) => item.id !== id),
      })),
    ...optimistic,
  });

  const setWishlistedMutation = useMutation({
    mutationFn: ({ productId, wishlisted }: { productId: string; wishlisted: boolean }) =>
      wishlisted
        ? navbarService.addToWishlist(productId, requireToken())
        : navbarService.removeFromWishlist(productId, requireToken()),
    onMutate: ({ productId, wishlisted }) =>
      patchCache((previous) => ({
        ...previous,
        wishlistIds: wishlisted
          ? [...previous.wishlistIds.filter((id) => id !== productId), productId]
          : previous.wishlistIds.filter((id) => id !== productId),
      })),
    ...optimistic,
  });

  return {
    ...data,
    refresh: async () => {
      if (activeToken) await queryClient.invalidateQueries({ queryKey });
    },
    markNotificationRead: async (id: string) => {
      const target = data.notifications.find((item) => item.id === id);
      if (!target || target.read) return;
      await markNotificationReadMutation.mutateAsync(id).catch(() => undefined);
    },
    markAllNotificationsRead: async () => {
      await markAllNotificationsReadMutation.mutateAsync().catch(() => undefined);
    },
    addToCart: async (input: AddToCartRequest) => {
      await addToCartMutation.mutateAsync(input);
    },
    removeCartItem: async (id: string) => {
      await removeCartItemMutation.mutateAsync(id);
    },
    setWishlisted: async (productId: string, wishlisted: boolean) => {
      await setWishlistedMutation.mutateAsync({ productId, wishlisted });
    },
  };
}
