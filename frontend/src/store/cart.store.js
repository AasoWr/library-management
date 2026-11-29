import { defineStore } from 'pinia';
import Swal from 'sweetalert2';

// ─── Minimal toast helper ─────────────────────────────────────────────────────
const toast = (message, icon = 'success') => {
    Swal.fire({
        toast: true,
        position: 'top-end',
        icon,
        title: message,
        showConfirmButton: false,
        timer: 1800,
        timerProgressBar: false,
        customClass: {
            popup: 'cart-toast-popup',
            title: 'cart-toast-title',
            icon: 'cart-toast-icon',
        },
        didOpen: (popup) => {
            popup.style.cssText += `
                padding: 8px 14px 8px 10px !important;
                min-width: 0 !important;
                width: auto !important;
                max-width: 280px !important;
                border-radius: 10px !important;
                box-shadow: 0 4px 20px rgba(0,0,0,0.1) !important;
                gap: 6px !important;
            `;
            const iconEl = popup.querySelector('.swal2-icon');
            if (iconEl) {
                iconEl.style.cssText += `
                    width: 22px !important; height: 22px !important;
                    min-width: 22px !important;
                    margin: 0 !important;
                    font-size: 10px !important;
                    border-width: 2px !important;
                `;
            }
            const titleEl = popup.querySelector('.swal2-title');
            if (titleEl) {
                titleEl.style.cssText += `
                    font-size: 13px !important;
                    font-weight: 600 !important;
                    color: #374151 !important;
                    margin: 0 !important;
                    padding: 0 !important;
                    line-height: 1.3 !important;
                `;
            }
        }
    });
};

export const useCartStore = defineStore('cart', {
    state: () => ({
        items: [],
    }),
    getters: {
        totalItems: (state) => state.items.reduce((total, item) => total + item.soLuongMuon, 0),
        getQuantityInCart: (state) => (bookId) => {
            const item = state.items.find(i => i._id === bookId);
            return item ? item.soLuongMuon : 0;
        }
    },
    actions: {
        // Returns: { added: bool, atMax: bool }
        addToCart(book, maxBooksAllowed = 5) {
            // Check total limit (silent block — UI already locks the + button)
            if (this.totalItems >= maxBooksAllowed) {
                return { added: false, atMax: true };
            }

            // Check stock (silent block)
            const currentQtyInCart = this.getQuantityInCart(book._id);
            if (currentQtyInCart >= book.soQuyenHienTai) {
                return { added: false, atMax: true };
            }

            // Add or increment
            const existingItem = this.items.find(item => item._id === book._id);
            if (existingItem) {
                existingItem.soLuongMuon += 1;
            } else {
                this.items.push({ ...book, soLuongMuon: 1 });
            }

            const newQty = this.getQuantityInCart(book._id);
            const atMax = this.totalItems >= maxBooksAllowed || newQty >= book.soQuyenHienTai;
            return { added: true, atMax };
        },

        // Silent — no toast
        decreaseQuantity(bookId) {
            const existingItem = this.items.find(item => item._id === bookId);
            if (existingItem) {
                existingItem.soLuongMuon -= 1;
                if (existingItem.soLuongMuon <= 0) {
                    this.items = this.items.filter(item => item._id !== bookId);
                }
            }
        },

        // Silent — no toast
        removeFromCart(bookId) {
            this.items = this.items.filter(item => item._id !== bookId);
        },

        clearCart() {
            this.items = [];
        }
    },
    persist: true
});