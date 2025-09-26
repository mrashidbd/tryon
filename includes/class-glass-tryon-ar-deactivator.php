<?php
/**
 * Fired during plugin deactivation
 */
class Glass_Tryon_AR_Deactivator {
	/**
	 * Run on plugin deactivation
	 */
	public static function deactivate() {
		// Clear any scheduled cron jobs
		self::clear_scheduled_hooks();

		// Clear permalinks
		flush_rewrite_rules();
	}

	/**
	 * Clear scheduled hooks
	 */
	private static function clear_scheduled_hooks() {
		// Clear any scheduled events if we add them in the future
		// wp_clear_scheduled_hook('glass_tryon_ar_daily_cleanup');
	}
}