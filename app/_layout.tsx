import { store } from './src/stores/groceryStore';
import { initMMKV } from './src/services/storage';

initMMKV();
// Initialize store with default data
const setItems = store.getState().setItems;
if (!store.getState().items || store.getState().items.length === 0) {
  setItems([]);
}

export default function RootLayout() {
  return null;
}
