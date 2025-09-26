<?php
class Glass_Tryon_AR_Public {
	private $plugin_name;
	private $version;

	public function __construct($plugin_name, $version) {
		$this->plugin_name = $plugin_name;
		$this->version = $version;

		// Hook to add modal to footer
		add_action('wp_footer', array($this, 'add_tryon_modal'));

        // Test AJAX action
        add_action('wp_ajax_glass_tryon_test', array($this, 'ajax_test'));
        add_action('wp_ajax_nopriv_glass_tryon_test', array($this, 'ajax_test'));
	}


    public function ajax_test() {
        wp_send_json_success(array('message' => 'AJAX is working!'));
    }

	public function enqueue_styles() {
		if ($this->should_load_assets()) {
			wp_enqueue_style($this->plugin_name, GLASS_TRYON_AR_PLUGIN_URL . 'public/css/glass-tryon-ar-public.css', array(), $this->version, 'all');
		}
	}

    public function enqueue_scripts() {
        if ($this->should_load_assets()) {
            // Enqueue MediaPipe dependencies
            wp_enqueue_script(
                'mediapipe-camera-utils',
                'https://cdn.jsdelivr.net/npm/@mediapipe/camera_utils/camera_utils.js',
                array(),
                null,
                true
            );

            wp_enqueue_script(
                'mediapipe-control-utils',
                'https://cdn.jsdelivr.net/npm/@mediapipe/control_utils/control_utils.js',
                array(),
                null,
                true
            );

            wp_enqueue_script(
                'mediapipe-drawing-utils',
                'https://cdn.jsdelivr.net/npm/@mediapipe/drawing_utils/drawing_utils.js',
                array(),
                null,
                true
            );

            wp_enqueue_script(
                'mediapipe-face-mesh',
                'https://cdn.jsdelivr.net/npm/@mediapipe/face_mesh/face_mesh.js',
                array(),
                null,
                true
            );

            // Register the main script with MediaPipe as dependency
            wp_register_script(
                $this->plugin_name,
                GLASS_TRYON_AR_PLUGIN_URL . 'public/js/glass-tryon-ar-public.js',
                array('jquery', 'mediapipe-face-mesh'),
                $this->version,
                true
            );

            // Localize script BEFORE enqueueing
            $localize_data = array(
                'ajax_url' => admin_url('admin-ajax.php'),
                'nonce' => wp_create_nonce('glass_tryon_ar_nonce'),
                'plugin_url' => GLASS_TRYON_AR_PLUGIN_URL,
                'strings' => array(
                    'loading' => __('Loading...', 'glass-tryon-ar'),
                    'error' => __('An error occurred. Please try again.', 'glass-tryon-ar'),
                    'no_face' => __('No face detected. Please ensure your face is clearly visible.', 'glass-tryon-ar'),
                    'detecting_face' => __('Detecting face...', 'glass-tryon-ar'),
                    'face_detected' => __('Face detected! Applying glasses...', 'glass-tryon-ar')
                )
            );

            wp_localize_script($this->plugin_name, 'glassTryOnAR', $localize_data);

            // Now enqueue the script
            wp_enqueue_script($this->plugin_name);
        }
    }

	private function should_load_assets() {
		return is_product() || is_shop() || is_product_category() || is_product_tag();
	}

	public function add_tryon_modal() {
		if ($this->should_load_assets()) {
			include_once GLASS_TRYON_AR_PLUGIN_PATH . 'public/partials/glass-tryon-ar-modal.php';
		}
	}

	public function add_tryon_button() {
		global $product;

		if (!$product) return;

		$glass_image_id = get_post_meta($product->get_id(), '_glass_tryon_image_id', true);

		if ($glass_image_id) {
			$button_text = apply_filters('glass_tryon_button_text', __('Try On', 'glass-tryon-ar'));
			echo '<button class="glass-tryon-button single_add_to_cart_button button alt" data-product-id="' . esc_attr($product->get_id()) . '">';
			echo '<span class="dashicons dashicons-visibility"></span> ';
			echo esc_html($button_text);
			echo '</button>';
		}
	}

	public function add_tryon_button_loop() {
		global $product;

		if (!$product) return;

		$glass_image_id = get_post_meta($product->get_id(), '_glass_tryon_image_id', true);

		if ($glass_image_id) {
			echo '<a href="#" class="glass-tryon-button button" data-product-id="' . esc_attr($product->get_id()) . '">';
			echo esc_html__('Try On', 'glass-tryon-ar');
			echo '</a>';
		}
	}

    public function ajax_get_product_image() {
        // Ensure we're outputting JSON
        header('Content-Type: application/json');

        // Prevent any output before JSON
        ob_clean();

        // Log the request
        error_log('Glass Try-On AJAX Request: ' . print_r($_POST, true));

        // Check nonce
        if (!isset($_POST['nonce']) || !wp_verify_nonce($_POST['nonce'], 'glass_tryon_ar_nonce')) {
            wp_send_json_error('Invalid security token. Please refresh the page and try again.');
            exit;
        }

        // Check product ID
        if (!isset($_POST['product_id']) || empty($_POST['product_id'])) {
            wp_send_json_error('No product ID provided');
            exit;
        }

        $product_id = intval($_POST['product_id']);
        $product = wc_get_product($product_id);

        if (!$product) {
            wp_send_json_error('Product not found');
            exit;
        }

        $glass_image_id = get_post_meta($product_id, '_glass_tryon_image_id', true);
        $frame_width = get_post_meta($product_id, '_glass_frame_width', true);

        if ($glass_image_id) {
            $image_url = wp_get_attachment_url($glass_image_id);

            if (!$image_url) {
                wp_send_json_error('Glass image URL not found');
                exit;
            }

            $response = array(
                'success' => true,
                'data' => array(
                    'image_url' => $image_url,
                    'frame_width' => $frame_width ?: 140,
                    'product_name' => $product->get_name(),
                    'product_price' => $product->get_price_html(),
                    'product_url' => get_permalink($product_id)
                )
            );

            // Log the response
            error_log('Glass Try-On AJAX Response: ' . print_r($response, true));

            wp_send_json($response);
        } else {
            wp_send_json_error('No try-on image found for this product');
        }

        exit; // Ensure no further output
    }
}