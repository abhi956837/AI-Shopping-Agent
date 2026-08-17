import { createSlice, createSelector } from '@reduxjs/toolkit';

const cartSlice = createSlice({
  name: 'cart',
  initialState: {
    items: [],
    totalAmount: 0,
  },
  reducers: {
    setCart: (state, action) => {
      state.items = action.payload;
      state.totalAmount = action.payload.reduce(
        (sum, item) => sum + item.price * item.quantity,
        0
      );
    },
    clearCart: (state) => {
      state.items = [];
      state.totalAmount = 0;
    },
  },
});

export const { setCart, clearCart } = cartSlice.actions;

export const selectCartCount = createSelector(
  (state) => state.cart.items,
  (items) => items.reduce((sum, item) => sum + (item.quantity || 0), 0)
);

export default cartSlice.reducer;
