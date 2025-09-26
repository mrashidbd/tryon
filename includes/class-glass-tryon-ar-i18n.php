<?php
/**
 * Define the internationalization functionality
 */
class Glass_Tryon_AR_i18n {
	/**
	 * Load the plugin text domain for translation.
	 */
	public function load_plugin_textdomain() {
		load_plugin_textdomain(
			'glass-tryon-ar',
			false,
			dirname(dirname(plugin_basename(__FILE__))) . '/languages/'
		);
	}
}