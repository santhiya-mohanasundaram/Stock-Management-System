import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  seedCategories,
  seedProducts,
  seedPurchaseOrders,
  seedStockInward,
  seedStockOutward,
  seedSuppliers
} from '../data/seedData';
import { readJSON, removeKey, STORAGE_KEYS, writeJSON } from '../utils/storage';

export function useInventoryStore() {
  const [authUser, setAuthUser] = useState(() => readJSON(STORAGE_KEYS.AUTH, null));
  const [products, setProducts] = useState(() => readJSON(STORAGE_KEYS.PRODUCTS, seedProducts));
  const [categories, setCategories] = useState(() => readJSON(STORAGE_KEYS.CATEGORIES, seedCategories));
  const [suppliers, setSuppliers] = useState(() => readJSON(STORAGE_KEYS.SUPPLIERS, seedSuppliers));
  const [purchaseOrders, setPurchaseOrders] = useState(() =>
    readJSON(STORAGE_KEYS.PURCHASE_ORDERS, seedPurchaseOrders)
  );
  const [stockInward, setStockInward] = useState(() =>
    readJSON(STORAGE_KEYS.STOCK_INWARD, seedStockInward)
  );
  const [stockOutward, setStockOutward] = useState(() =>
    readJSON(STORAGE_KEYS.STOCK_OUTWARD, seedStockOutward)
  );

  useEffect(() => writeJSON(STORAGE_KEYS.PRODUCTS, products), [products]);
  useEffect(() => writeJSON(STORAGE_KEYS.CATEGORIES, categories), [categories]);
  useEffect(() => writeJSON(STORAGE_KEYS.SUPPLIERS, suppliers), [suppliers]);
  useEffect(() => writeJSON(STORAGE_KEYS.PURCHASE_ORDERS, purchaseOrders), [purchaseOrders]);
  useEffect(() => writeJSON(STORAGE_KEYS.STOCK_INWARD, stockInward), [stockInward]);
  useEffect(() => writeJSON(STORAGE_KEYS.STOCK_OUTWARD, stockOutward), [stockOutward]);

  const login = useCallback((user) => {
    writeJSON(STORAGE_KEYS.AUTH, user);
    setAuthUser(user);
  }, []);

  const logout = useCallback(() => {
    removeKey(STORAGE_KEYS.AUTH);
    setAuthUser(null);
  }, []);

  const lowStockItems = useMemo(
    () =>
      products
        .filter((p) => (Number(p.quantity) || 0) <= (Number(p.minStockLevel) || 0))
        .sort((a, b) => a.quantity - b.quantity),
    [products]
  );

  return {
    authUser,
    isAuthenticated: Boolean(authUser?.email),
    login,
    logout,
    products,
    setProducts,
    categories,
    setCategories,
    suppliers,
    setSuppliers,
    purchaseOrders,
    setPurchaseOrders,
    stockInward,
    setStockInward,
    stockOutward,
    setStockOutward,
    lowStockItems
  };
}
