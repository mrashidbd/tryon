<?php
class Glass_Tryon_AR_Admin {
    private $plugin_name;
    private $version;

    public function __construct($plugin_name, $version) {
        $this->plugin_name = $plugin_name;
        $this->version = $version;
    }

    public function add_glass_image_field() {
        global $post;

        // Get existing values
        $glass_image_id = get_post_meta($post->ID, '_glass_tryon_image_id', true);
        $frame_width = get_post_meta($post->ID, '_glass_frame_width', true);

        echo '<div class="options_group">';
        echo '<h4 style="padding-left: 12px;">' . __('Glass Try-On Settings', 'glass-tryon-ar') . '</h4>';

        // Hidden field for image ID
        woocommerce_wp_text_input(array(
                'id' => '_glass_tryon_image_id',
                'label' => __('Glass Try-On Image ID', 'glass-tryon-ar'),
                'type' => 'hidden',
                'value' => $glass_image_id
        ));

        ?>
        <p class="form-field">
            <label><?php _e('Glass Try-On Image', 'glass-tryon-ar'); ?></label>
            <a href="#" class="upload_glass_tryon_image_button button"><?php _e('Upload Image', 'glass-tryon-ar'); ?></a>
            <a href="#" class="remove_glass_tryon_image_button button" style="<?php echo $glass_image_id ? '' : 'display:none;'; ?>"><?php _e('Remove Image', 'glass-tryon-ar'); ?></a>
            <br>
            <?php if ($glass_image_id): ?>
                <img src="<?php echo wp_get_attachment_url($glass_image_id); ?>" id="glass_tryon_image_preview" style="max-width: 200px; margin-top: 10px;" />
            <?php else: ?>
                <img src="" id="glass_tryon_image_preview" style="max-width: 200px; display:none; margin-top: 10px;" />
            <?php endif; ?>
            <span class="description"><?php _e('Upload a transparent PNG image of the glasses (front view, centered).', 'glass-tryon-ar'); ?></span>
        </p>
        <?php

        // Glass frame measurements
        woocommerce_wp_text_input(array(
                'id' => '_glass_frame_width',
                'label' => __('Frame Width (mm)', 'glass-tryon-ar'),
                'placeholder' => '140',
                'desc_tip' => 'true',
                'description' => __('The total width of the frame in millimeters. This helps with accurate sizing.', 'glass-tryon-ar'),
                'type' => 'number',
                'custom_attributes' => array(
                        'step' => '1',
                        'min' => '0'
                ),
                'value' => $frame_width
        ));

        echo '</div>';
    }

    public function save_glass_image_field($post_id) {
        // Save glass image ID
        if (isset($_POST['_glass_tryon_image_id'])) {
            update_post_meta($post_id, '_glass_tryon_image_id', sanitize_text_field($_POST['_glass_tryon_image_id']));
        }

        // Save frame width
        if (isset($_POST['_glass_frame_width'])) {
            update_post_meta($post_id, '_glass_frame_width', sanitize_text_field($_POST['_glass_frame_width']));
        }
    }

    public function enqueue_scripts($hook) {
        // Only load on product edit pages
        $screen = get_current_screen();
        if ($hook == 'post.php' && $screen->post_type == 'product') {
            wp_enqueue_media();
            wp_enqueue_script(
                    $this->plugin_name . '-admin',
                    GLASS_TRYON_AR_PLUGIN_URL . 'admin/js/glass-tryon-ar-admin.js',
                    array('jquery'),
                    $this->version,
                    false
            );
        }
    }

    public function enqueue_styles($hook) {
        $screen = get_current_screen();
        if ($hook == 'post.php' && $screen->post_type == 'product') {
            wp_enqueue_style(
                    $this->plugin_name . '-admin',
                    GLASS_TRYON_AR_PLUGIN_URL . 'admin/css/glass-tryon-ar-admin.css',
                    array(),
                    $this->version,
                    'all'
            );
        }
    }
}