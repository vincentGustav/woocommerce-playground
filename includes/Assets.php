<?php

namespace WooCommerceQuantityAlert;

defined('ABSPATH') || exit;

class Assets
{
    public string $version = WC_QUANTITY_ALERT_PLUGINVER;

    public function __construct () {
        add_action('wp_enqueue_scripts', [$this, 'scripts']);
    }

    /**
     * Handles enqueueing scripts
     */
    public function scripts() {
        if (is_cart() || is_checkout()) {
            wp_enqueue_script(
                'wc-quantity-alert-cart',
                WC_QUANTITY_ALERT_URL_ASSETS . 'cart.js',
                [
                    'jquery',
                    'wc-blocks-data-store'
                ],
                '1.0.0',
                true
            );
        }
    }

}

return new Assets();