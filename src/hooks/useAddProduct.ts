import { useState, useCallback } from 'react';
import { usePriceStore } from '../stores/priceStore';
import { useHapticFeedback } from './useHapticFeedback';
import { CATEGORIES, STORES } from '../types';

export function useAddProduct() {
  const addItem = usePriceStore((s) => s.addItem);
  const haptic = useHapticFeedback();

  const [name, setName] = useState('');
  const [price, setPrice] = useState('');
  const [store, setStore] = useState(STORES[0]);
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [previousPrice, setPreviousPrice] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const resetForm = useCallback(() => {
    setName('');
    setPrice('');
    setStore(STORES[0]);
    setCategory(CATEGORIES[0]);
    setPreviousPrice('');
    setErrors({});
  }, []);

  const validate = useCallback(() => {
    const errs: Record<string, string> = {};
    if (!name.trim()) errs.name = 'Product name is required';
    if (!price || parseFloat(price) <= 0) errs.price = 'Valid price is required';
    if (previousPrice && parseFloat(previousPrice) < 0) errs.previousPrice = 'Invalid previous price';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  }, [name, price, previousPrice]);

  const submit = useCallback(() => {
    if (!validate()) return;
    addItem({
      name: name.trim(),
      price: parseFloat(price),
      previousPrice: previousPrice ? parseFloat(previousPrice) : null,
      store,
      category,
      date: new Date().toISOString(),
    });
    haptic('success');
    resetForm();
    setShowForm(false);
  }, [name, price, previousPrice, store, category, addItem, haptic, validate, resetForm]);

  return {
    name, setName,
    price, setPrice,
    store, setStore,
    category, setCategory,
    previousPrice, setPreviousPrice,
    showForm, setShowForm,
    errors,
    submit,
    resetForm,
    validate,
    CATEGORIES,
    STORES,
  };
}
