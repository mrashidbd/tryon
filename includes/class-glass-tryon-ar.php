<?php
class Glass_Tryon_AR {
    protected $loader;
    protected $plugin_name;
    protected $version;
    protected $plugin_public; // Add this line to declare the property

    public function __construct() {
        $this->version = GLASS_TRYON_AR_VERSION;
        $this->plugin_name = 'glass-tryon-ar';

        $this->load_dependencies();
        $this->set_locale();
        $this->define_admin_hooks();
        $this->define_public_hooks();
        $this->define_woocommerce_hooks();
    }

    private function load_dependencies() {
        $files = array(
            'includes/class-glass-tryon-ar-loader.php',
            'includes/class-glass-tryon-ar-i18n.php',
            'admin/class-glass-tryon-ar-admin.php',
            'public/class-glass-tryon-ar-public.php'
        );

        foreach ($files as $file) {
            $filepath = GLASS_TRYON_AR_PLUGIN_PATH . $file;
            if (file_exists($filepath)) {
                require_once $filepath;
            } else {
                wp_die('Required file not found: ' . $file);
            }
        }

        $this->loader = new Glass_Tryon_AR_Loader();
    }

    private function set_locale() {
        $plugin_i18n = new Glass_Tryon_AR_i18n();
        $this->loader->add_action('plugins_loaded', $plugin_i18n, 'load_plugin_textdomain');
    }

    private function define_admin_hooks() {
        $plugin_admin = new Glass_Tryon_AR_Admin($this->get_plugin_name(), $this->get_version());

        $this->loader->add_action('admin_enqueue_scripts', $plugin_admin, 'enqueue_styles');
        $this->loader->add_action('admin_enqueue_scripts', $plugin_admin, 'enqueue_scripts');

        // WooCommerce product meta
        $this->loader->add_action('woocommerce_product_options_general_product_data', $plugin_admin, 'add_glass_image_field');
        $this->loader->add_action('woocommerce_process_product_meta', $plugin_admin, 'save_glass_image_field');
    }

    private function define_public_hooks() {
        $plugin_public = new Glass_Tryon_AR_Public($this->get_plugin_name(), $this->get_version());

        $this->loader->add_action('wp_enqueue_scripts', $plugin_public, 'enqueue_styles');
        $this->loader->add_action('wp_enqueue_scripts', $plugin_public, 'enqueue_scripts');

        // AJAX handlers
        $this->loader->add_action('wp_ajax_glass_tryon_get_product_image', $plugin_public, 'ajax_get_product_image');
        $this->loader->add_action('wp_ajax_nopriv_glass_tryon_get_product_image', $plugin_public, 'ajax_get_product_image');

        // Store the public instance
        $this->plugin_public = $plugin_public;
    }

    private function define_woocommerce_hooks() {
        // Use the stored instance
        if (!isset($this->plugin_public)) {
            $this->plugin_public = new Glass_Tryon_AR_Public($this->get_plugin_name(), $this->get_version());
        }

        // Add Try-On button to product pages
        $this->loader->add_action('woocommerce_single_product_summary', $this->plugin_public, 'add_tryon_button', 35);

        // Add Try-On button to product loops
        $this->loader->add_action('woocommerce_after_shop_loop_item', $this->plugin_public, 'add_tryon_button_loop', 15);
    }

    public function run() {
        $this->loader->run();
    }

    public function get_plugin_name() {
        return $this->plugin_name;
    }

    public function get_version() {
        return $this->version;
    }
}