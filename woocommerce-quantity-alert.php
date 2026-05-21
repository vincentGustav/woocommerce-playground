<?php
/**
* Plugin Name: WooCommerce Quantity Alert
* Description: Alert Customers when cart quantity changes
* Version: 1.0.0
* Author: Chris Soder-Duncan
* Developer: Example Industries
* Text Domain: woocommerce-quantity-alert
* Domain Path: /languages
* Requires Plugins: woocommerce
*
* License: GNU General Public License v3.0
* License URI: http://www.gnu.org/licenses/gpl-3.0.html
*/

namespace WooCommerceQuantityAlert;

defined( 'ABSPATH' ) || exit;

/**
 * Plugin meta
 */
define( 'WC_QUANTITY_ALERT_PLUGINVER', '1.0.0' ); // Should match plugin ver in this file header.

/**
 * Plugin paths
 */
define('WC_QUANTITY_ALERT_DS', DIRECTORY_SEPARATOR);
define('WC_QUANTITY_ALERT_PATH', __DIR__ . WC_QUANTITY_ALERT_DS);

/**
 * Plugin URLs
 */
define( 'WC_QUANTITY_ALERT_URL', plugin_dir_url( __FILE__ ) );
define( 'WC_QUANTITY_ALERT_URL_ASSETS', WC_QUANTITY_ALERT_URL . 'assets/' );

/**
 * Code that runs when the plugin is activated.
 * todo: implement any activation steps
 */
function WooCommerceQuantityAlertActivate() {}
register_activation_hook( __FILE__, __NAMESPACE__ . '\WooCommerceQuantityAlertActivate' );

/**
 * Code that runs when the plugin is deactivated.
 *  todo: implement any deactivation steps
 */
function WooCommerceQuantityAlertDeactivate() {}
register_deactivation_hook( __FILE__, __NAMESPACE__ . '\WooCommerceQuantityAlertDeactivate' );

/**
 * Code that runs when the plugin is uninstalled.
 *  todo: implement any cleanup steps
 */
function WooCommerceQuantityAlertUninstall() {}
register_uninstall_hook( __FILE__, __NAMESPACE__ . '\WooCommerceQuantityAlertUninstall' );

/**
 * Run the plugin
 */
require_once( 'includes/WooCommerceQuantityAlert.php' );