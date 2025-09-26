<?php
/**
 * Try-On Modal Template
 */
?>
<div id="glass-tryon-modal" class="glass-tryon-modal" style="display: none;">
    <div class="glass-tryon-modal-content">
        <div class="glass-tryon-modal-header">
            <h2><?php _e('Virtual Try-On', 'glass-tryon-ar'); ?></h2>
            <button class="glass-tryon-close">&times;</button>
        </div>

        <div class="glass-tryon-modal-body">
            <!-- Camera/Upload Selection -->
            <div class="glass-tryon-source-selection">
                <button id="glass-tryon-camera-btn" class="button button-primary">
                    <span class="dashicons dashicons-camera"></span>
                    <?php _e('Use Camera', 'glass-tryon-ar'); ?>
                </button>
                <button id="glass-tryon-upload-btn" class="button">
                    <span class="dashicons dashicons-upload"></span>
                    <?php _e('Upload Photo', 'glass-tryon-ar'); ?>
                </button>
                <input type="file" id="glass-tryon-file-input" accept="image/*" style="display: none;">
            </div>

            <!-- Main Try-On Area -->
            <div class="glass-tryon-main">
                <!-- Video/Image Display -->
                <div class="glass-tryon-display-area">
                    <video id="glass-tryon-video" style="display: none;"></video>
                    <img id="glass-tryon-photo" style="display: none;">
                    <canvas id="glass-tryon-canvas"></canvas>
                    <div class="glass-tryon-face-indicator" title="<?php _e('Face Detection Status', 'glass-tryon-ar'); ?>"></div>

                    <!-- Loading Indicator -->
                    <div class="glass-tryon-loading" style="display: none;">
                        <div class="spinner"></div>
                        <p><?php _e('Loading...', 'glass-tryon-ar'); ?></p>
                    </div>
                </div>

                <!-- Controls -->
                <div class="glass-tryon-controls">
                    <button id="glass-tryon-capture" class="button" style="display: none;">
                        <?php _e('Take Photo', 'glass-tryon-ar'); ?>
                    </button>
                    <button id="glass-tryon-retake" class="button" style="display: none;">
                        <?php _e('Retake', 'glass-tryon-ar'); ?>
                    </button>
                </div>

                <!-- Adjustments (for future use) -->
                <div class="glass-tryon-adjustments">
                    <h4><?php _e('Adjust Position', 'glass-tryon-ar'); ?></h4>
                    <div class="glass-tryon-adjustment-slider">
                        <label><?php _e('Horizontal Position', 'glass-tryon-ar'); ?></label>
                        <input type="range" id="glass-position-x" min="-50" max="50" value="0">
                    </div>
                    <div class="glass-tryon-adjustment-slider">
                        <label><?php _e('Vertical Position', 'glass-tryon-ar'); ?></label>
                        <input type="range" id="glass-position-y" min="-50" max="50" value="0">
                    </div>
                    <div class="glass-tryon-adjustment-slider">
                        <label><?php _e('Size', 'glass-tryon-ar'); ?></label>
                        <input type="range" id="glass-size" min="80" max="120" value="100">
                    </div>
                </div>
            </div>

            <!-- Product Info -->
            <div class="glass-tryon-product-info">
                <h3 id="glass-tryon-product-name"></h3>
                <p id="glass-tryon-product-price"></p>
            </div>
        </div>
    </div>
</div>