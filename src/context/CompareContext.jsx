import { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';

const CompareContext = createContext(null);

export const MAX_COMPARE_ITEMS = 3;
const STORAGE_KEY = 'dharani_compare_products';

const readSaved = () => {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    const parsed = saved ? JSON.parse(saved) : [];
    return Array.isArray(parsed)
      ? parsed.filter((p) => p && p.id !== undefined && p.id !== null).slice(0, MAX_COMPARE_ITEMS)
      : [];
  } catch {
    return [];
  }
};

export function CompareProvider({ children }) {
  const [compareItems, setCompareItems] = useState(readSaved);
  const [notice, setNotice] = useState('');
  const noticeTimer = useRef(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(compareItems));
    } catch {
      // storage unavailable - comparison still works for this visit
    }
  }, [compareItems]);

  useEffect(() => () => clearTimeout(noticeTimer.current), []);

  const showNotice = useCallback((message) => {
    setNotice(message);
    clearTimeout(noticeTimer.current);
    noticeTimer.current = setTimeout(() => setNotice(''), 2600);
  }, []);

  const isInCompare = useCallback(
    (id) => compareItems.some((p) => String(p.id) === String(id)),
    [compareItems]
  );

  const removeFromCompare = useCallback((id) => {
    setCompareItems((prev) => prev.filter((p) => String(p.id) !== String(id)));
  }, []);

  const toggleCompare = useCallback(
    (product) => {
      if (!product || product.id === undefined || product.id === null) return;
      const exists = compareItems.some((p) => String(p.id) === String(product.id));
      if (exists) {
        setCompareItems((prev) => prev.filter((p) => String(p.id) !== String(product.id)));
        return;
      }
      if (compareItems.length >= MAX_COMPARE_ITEMS) {
        showNotice(`You can compare up to ${MAX_COMPARE_ITEMS} products. Remove one to add another.`);
        return;
      }
      setCompareItems((prev) => [...prev, product]);
    },
    [compareItems, showNotice]
  );

  const clearCompare = useCallback(() => setCompareItems([]), []);

  return (
    <CompareContext.Provider
      value={{ compareItems, notice, isInCompare, toggleCompare, removeFromCompare, clearCompare }}
    >
      {children}
    </CompareContext.Provider>
  );
}

export function useCompare() {
  const ctx = useContext(CompareContext);
  if (!ctx) {
    // Safe fallback so a card rendered outside the provider never crashes the page
    return {
      compareItems: [],
      notice: '',
      isInCompare: () => false,
      toggleCompare: () => {},
      removeFromCompare: () => {},
      clearCompare: () => {}
    };
  }
  return ctx;
}
