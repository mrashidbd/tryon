<?php
/**
 * Plugin Name: Glass Try-On AR
 * Plugin URI: https://mrashid.me/glass-tryon-ar
 * Description: Virtual try-on feature for WooCommerce glasses store using AR technology
 * Version: 1.0.0
 * Author: Mamunur Rashid
 * Author URI: https://mrashid.me
 * License: GPL-2.0+
 * Text Domain: glass-tryon-ar
 * Domain Path: /languages
 * WC requires at least: 3.0
 * WC tested up to: 8.0
 */

// Prevent direct access
if (!defined('WPINC')) {
    die;
}

// Define plugin constants
define('GLASS_TRYON_AR_VERSION', '1.0.0');
define('GLASS_TRYON_AR_PLUGIN_URL', plugin_dir_url(__FILE__));
define('GLASS_TRYON_AR_PLUGIN_PATH', plugin_dir_path(__FILE__));

// Activation/Deactivation hooks
function activate_glass_tryon_ar() {
    require_once plugin_dir_path(__FILE__) . 'includes/class-glass-tryon-ar-activator.php';
    Glass_Tryon_AR_Activator::activate();
}

function deactivate_glass_tryon_ar() {
    require_once plugin_dir_path(__FILE__) . 'includes/class-glass-tryon-ar-deactivator.php';
    Glass_Tryon_AR_Deactivator::deactivate();
}

register_activation_hook(__FILE__, 'activate_glass_tryon_ar');
register_deactivation_hook(__FILE__, 'deactivate_glass_tryon_ar');

// Include the core plugin class
require plugin_dir_path(__FILE__) . 'includes/class-glass-tryon-ar.php';

// Initialize the plugin
function run_glass_tryon_ar() {
    $plugin = new Glass_Tryon_AR();
    $plugin->run();
}
run_glass_tryon_ar();

// Declare HPOS compatibility
add_action('before_woocommerce_init', function() {
	if (class_exists(\Automattic\WooCommerce\Utilities\FeaturesUtil::class)) {
		\Automattic\WooCommerce\Utilities\FeaturesUtil::declare_compatibility('custom_order_tables', __FILE__, true);
	}
});