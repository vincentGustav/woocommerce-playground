<?php

namespace WooCommerceQuantityAlert;

defined('ABSPATH') || exit;

if (!class_exists( 'WooCommerceQuantityAlert')) :
    /**
     * WooCommerceQuantityAlert core class
     */
    class WooCommerceQuantityAlert {

        /**
         * The single instance of the class.
         */
        protected static $_instance = null;

        /**
         * Constructor.
         */
        protected function __construct() {
            $this->init();
        }

        /**
         * Main Extension Instance.
         */
        public static function instance() {
            if (is_null(self::$_instance)) {
                self::$_instance = new self();
            }

            return self::$_instance;
        }

        /**
         * Cloning is forbidden.
         */
        public function __clone() {
            wc_doing_it_wrong(__FUNCTION__, 'Cloning is forbidden.', '1.0');
        }

        /**
         * Unserializing instances of this class is forbidden.
         */
        public function __wakeup() {
            wc_doing_it_wrong(__FUNCTION__, 'Wakeup is forbidden.', '1.0');
        }

        /**
         * Function for getting everything set up and ready to run.
         */
        private function init() {
            require_once WC_QUANTITY_ALERT_PATH . 'includes/Assets.php';
            require_once WC_QUANTITY_ALERT_PATH . 'includes/Helper.php';
        }
    }
endif;

/**
 * Function for delaying initialization of the extension until after WooCommerce is loaded.
 */
function WooCommerceQuantityAlertInitialize() {
    if (!class_exists('WooCommerce')) {
        wp_admin_notice( 'WooCommerce Quantity Alert required WooCommerce to be installed.', [ 'type' => 'error' ] );
        return;
    }

    $GLOBALS['wc_quantity_alert'] = WooCommerceQuantityAlert::instance();
}

add_action('plugins_loaded', __NAMESPACE__ . '\WooCommerceQuantityAlertInitialize');