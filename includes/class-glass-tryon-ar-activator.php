<?php
/**
 * Fired during plugin activation
 */
class Glass_Tryon_AR_Activator {
	/**
	 * Run on plugin activation
	 */
	public static function activate() {
		// Check if WooCommerce is active
		if (!class_exists('WooCommerce')) {
			deactivate_plugins(plugin_basename(__FILE__));
			wp_die('Glass Try-On AR requires WooCommerce to be installed and active.');
		}

		// Create database tables if needed
		self::create_tables();

		// Set default options
		self::set_default_options();

		// Clear permalinks
		flush_rewrite_rules();
	}

	/**
	 * Create custom database tables
	 */
	private static function create_tables() {
		// No custom tables needed for now
		// This is a placeholder for future functionality
	}

	/**
	 * Set default plugin options
	 */
	private static function set_default_options() {
		add_option('glass_tryon_ar_version', GLASS_TRYON_AR_VERSION);
		add_option('glass_tryon_ar_settings', array(
			'enable_on_shop' => 'yes',
			'enable_on_product' => 'yes',
			'button_text' => __('Try On', 'glass-tryon-ar')
		));
	}
}