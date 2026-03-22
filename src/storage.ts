import AsyncStorage from '@react-native-async-storage/async-storage';
import { STORAGE_KEY } from './constants';
import type { OrdemServico, OsStatus } from './types';

export async function getOrders(): Promise<OrdemServico[]> {
  const raw = await AsyncStorage.getItem(STORAGE_KEY);
  if (!raw) return [];
  try {
    return JSON.parse(raw) as OrdemServico[];
  } catch {
    return [];
  }
}

export async function saveOrders(items: OrdemServico[]) {
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(items));
}

export async function upsertOrder(order: OrdemServico) {
  const current = await getOrders();
  const index = current.findIndex((item) => item.id === order.id);

  if (index >= 0) {
    current[index] = order;
  } else {
    current.unshift(order);
  }

  await saveOrders(current);
  return current;
}

export async function updateOrderStatus(id: string, status: OsStatus) {
  const current = await getOrders();
  const next = current.map((item) =>
    item.id === id
      ? {
          ...item,
          status,
          updatedAt: new Date().toISOString(),
          pendingSync: true,
        }
      : item,
  );

  await saveOrders(next);
  return next;
}

export async function markAllSynced() {
  const current = await getOrders();
  const next = current.map((item) => ({
    ...item,
    pendingSync: false,
    updatedAt: new Date().toISOString(),
  }));
  await saveOrders(next);
  return next;
}