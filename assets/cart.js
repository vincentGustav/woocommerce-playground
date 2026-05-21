(function () {

    /**
     * Handle WooCommerce "classic" cart functionality
     * - only runs when classic cart markup is present
     */
    function initClassicCart() {
        function getQuantities() {
            const map = {};

            document.querySelectorAll('.woocommerce-cart-form .cart_item').forEach((row) => {
                const key  = row.querySelector('[name^="cart"]')?.name;
                const name = row.querySelector('.product-name')?.textContent?.trim();
                const qty  = parseInt(row.querySelector('input.qty')?.value, 10);

                if (key && name && !isNaN(qty)) {
                    map[key] = { qty, name };
                }
            });

            return map;
        }

        let previous = getQuantities();
        let lastTouchedKey = null;

        // Track which input the user last interacted with, before the update fires
        jQuery(document.body).on('change', '.woocommerce-cart-form input.qty', (e) => {
            lastTouchedKey = jQuery(e.target).closest('.cart_item').find('[name^="cart"]').attr('name');
        });

        jQuery(document.body).on('updated_cart_totals', () => {
            const current = getQuantities();
            let alertMessage = null;

            if (lastTouchedKey && current[lastTouchedKey]) {
                // Prioritise the item the user actually touched
                const { qty, name } = current[lastTouchedKey];
                const prev = previous[lastTouchedKey];

                if (prev && prev.qty !== qty) {
                    alertMessage = `"${name}" quantity changed: ${prev.qty} → ${qty}`;
                }
            } else {
                // Fallback: catch removals or any change with no tracked input
                for (const [key, { name }] of Object.entries(previous)) {
                    if (!current[key]) {
                        alertMessage = `"${name}" was removed from the cart`;
                    }
                }
            }

            previous = current;
            lastTouchedKey = null;

            if (alertMessage) {
                alert(alertMessage);
            }
        });

        jQuery(document.body).on('removing_from_cart', (e, cartItemKey) => {
            const row  = document.querySelector(`[data-cart_item_key="${cartItemKey}"]`);
            const name = row?.querySelector('.product-name')?.textContent?.trim();

            if (name) {
                alert(`"${name}" was removed from the cart`);
            }
        });
    }

    /**
     * Handle WooCommerce "block" cart functionality
     * - subscribes to wc cart store and monitors changing quantities to alert users
     * todo: prevent edge-case where store event triggers when switching between carts
     */
    function initBlockCart() {
        const {subscribe, select} = wp.data;
        const STORE = 'wc/store/cart';
        let previous = getQuantities(select(STORE).getCartData()?.items);

        /**
         * Retrieve item quantity and name from the cart
         *
         * @param items
         * @returns {{}}
         */
        function getQuantities(items = []) {
            const map = {};

            for (const item of items) {
                map[item.key] = {
                    sku: item.sku,
                    qty: item.quantity,
                    name: item.name
                };
            }

            return map;
        }

        /**
         * Adds subscriber to detect changes in cart
         * - subscriber scoped to wc/store/cart store only
         */
        subscribe(() => {
            const cartData = select(STORE).getCartData();
            if (!cartData) {
                return;
            }

            const current = getQuantities(cartData.items);

            // Added or quantity changed
            for (const [key, {qty, name, sku}] of Object.entries(current)) {
                const prev = previous[key];
                if (prev === undefined) {
                    alert(`"${name}" was added to the cart (qty: ${qty})`);
                } else if (prev.qty !== qty) {
                    if (!sku) {
                        alert(`You just changed the quantity of this product to ${qty}`);
                    } else {
                        alert(`"${name}" quantity changed: ${prev.qty} to ${qty}`);
                    }
                }
            }

            // Removed
            for (const [key, {name}] of Object.entries(previous)) {
                if (!current[key]) {
                    alert(`"${name}" was removed from the cart`);
                }
            }

            previous = current;
        }, STORE);
    }


    const isClassicCart = document.querySelector('.woocommerce-cart-form') !== null;
    if (isClassicCart) {
        initClassicCart();
    }

    const isBlockCart   = document.querySelector('.wp-block-woocommerce-cart') !== null;
    if (isBlockCart && typeof wp !== 'undefined' && wp.data) {
        initBlockCart();
    }
})();