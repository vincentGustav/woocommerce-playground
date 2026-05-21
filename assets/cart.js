(function () {
    const { subscribe, select } = wp.data;
    const STORE = 'wc/store/cart';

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
    function init() {
        let previous = getQuantities(select(STORE).getCartData()?.items);

        subscribe(() => {
            const cartData = select(STORE).getCartData();
            if (!cartData) return;

            const current = getQuantities(cartData.items);

            // Added or quantity changed
            for (const [key, { qty, name, sku }] of Object.entries(current)) {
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
            for (const [key, { name }] of Object.entries(previous)) {
                if (!current[key]) {
                    alert(`"${name}" was removed from the cart`);
                }
            }

            previous = current;
        }, STORE);
    }

    init();
})();