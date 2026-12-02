import { defineStore } from 'pinia';

export const useCartStore = defineStore('cart', {
    state: () => ({
        items: [],
    }),
    getters: {
        totalItems: (state) => state.items.reduce((total, item) => total + item.soLuongMuon, 0),
        getQuantityInCart: (state) => (bookId) => {
            const item = state.items.find((i) => i._id === bookId);
            return item ? item.soLuongMuon : 0;
        },
    },
    actions: {
        addToCart(book, maxBooksAllowed = 5) {
            if (this.totalItems >= maxBooksAllowed) {
                return { added: false, atMax: true };
            }

            const currentQtyInCart = this.getQuantityInCart(book._id);
            if (currentQtyInCart >= book.soQuyenHienTai) {
                return { added: false, atMax: true };
            }

            const existingItem = this.items.find((item) => item._id === book._id);
            if (existingItem) {
                existingItem.soLuongMuon += 1;
            } else {
                this.items.push({ ...book, soLuongMuon: 1 });
            }

            const newQty = this.getQuantityInCart(book._id);
            const atMax = this.totalItems >= maxBooksAllowed || newQty >= book.soQuyenHienTai;
            return { added: true, atMax };
        },

        decreaseQuantity(bookId) {
            const existingItem = this.items.find((item) => item._id === bookId);
            if (existingItem) {
                existingItem.soLuongMuon -= 1;
                if (existingItem.soLuongMuon <= 0) {
                    this.items = this.items.filter((item) => item._id !== bookId);
                }
            }
        },

        removeFromCart(bookId) {
            this.items = this.items.filter((item) => item._id !== bookId);
        },

        clearCart() {
            this.items = [];
        },
    },
    persist: true,
});
