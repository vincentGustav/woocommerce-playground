(function () {

    /**
     * Handle WooCommerce "classic" cart functionality
     * - only runs when classic cart markup is present
     */
    async function initClassicCart() {
        let previous = await getQuantities();
        let lastTouchedKey = null;

        /**
         * fetch item quantities from rest endpoint
         *
         * @returns {Promise<{}>}
         */
        async function getQuantities() {
            try {
                const res = await fetch('/wp-json/wc/store/v1/cart', {
                    credentials: 'include',
                });

                if (!res.ok) {
                    return {};
                }

                const cart = await res.json();
                const map  = {};

                for (const item of cart.items) {
                    map[item.key] = {
                        sku: item.sku,
                        qty: item.quantity,
                        name: item.name
                    };
                }

                return map;
            } catch {
                return {};
            }
        }

        /**
         * grab last touched item in cart to alert only on latest
         * - delegated to persist on re-renders after ajax
         * - extract key from name attribute: ie get "abc123" out of "cart[abc123][qty]"
         */
        jQuery(document.body).on('change', '.woocommerce-cart-form input.qty', (e) => {
            const name = jQuery(e.target).closest('.cart_item').find('[name^="cart"]').attr('name');
            const match = name?.match(/cart\[([^\]]+)\]/);
            lastTouchedKey = match ? match[1] : null;
        });

        /**
         * On updated_cart_total check cart status and alert user on cart change
         * - alert only on most recently interacted with item
         * - add edge-case handling for items without sku
         */
        jQuery(document.body).on('updated_cart_totals', async () => {
            const current = await getQuantities();
            let alertMessage = null;

            if (lastTouchedKey && current[lastTouchedKey]) {
                // Prioritise the item the user actually touched
                const { qty, name, sku } = current[lastTouchedKey];
                const prev = previous[lastTouchedKey];

                if (prev && prev.qty !== qty) {
                    if (!sku) {
                        alert(`You just changed the quantity of this product to ${qty}`);
                    } else {
                        alert(`"${name}" quantity changed: ${prev.qty} to ${qty}`);
                    }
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
     */
    function initBlockCart() {
        const {subscribe, select} = wp.data;
        const STORE = 'wc/store/cart';
        let previous = null
        let isReady = false;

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

            // Wait until the store has fully resolved before doing anything
            if (!isReady) {
                if (!select(STORE).hasFinishedResolution('getCartData', [])) {
                    return;
                }

                previous = getQuantities(cartData.items);
                isReady = true;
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
        initClassicCart().catch(console.error);
    }

    const isBlockCart   = document.querySelector('.wp-block-woocommerce-cart') !== null;
    if (isBlockCart && typeof wp !== 'undefined' && wp.data) {
        initBlockCart();
    }
})();