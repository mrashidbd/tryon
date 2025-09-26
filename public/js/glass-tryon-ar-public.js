/**
 * Glass Try-On AR - Public JavaScript
 */
(function($) {
    'use strict';

    // Store the localized data in a different variable to avoid conflict
    const glassTryOnData = window.glassTryOnAR || {};

    // Check if localization object exists
    if (!glassTryOnData.ajax_url) {
        console.error('Glass Try-On AR: Localization data not found!');
        return;
    }

    class GlassTryOnAR {
        constructor() {
            this.modal = null;
            this.video = null;
            this.canvas = null;
            this.ctx = null;
            this.stream = null;
            this.currentProduct = null;
            this.photoData = null;
            this.ajaxData = glassTryOnData; // Store the AJAX data

            this.init();
        }

        init() {
            this.cacheElements();
            this.bindEvents();
            this.restoreSession();
        }

        cacheElements() {
            this.modal = $('#glass-tryon-modal');
            this.video = document.getElementById('glass-tryon-video');
            this.canvas = document.getElementById('glass-tryon-canvas');
            this.ctx = this.canvas.getContext('2d');
            this.photo = document.getElementById('glass-tryon-photo');
        }

        bindEvents() {
            // Try-on button click
            $(document).on('click', '.glass-tryon-button', (e) => {
                e.preventDefault();
                const $button = $(e.currentTarget);
                const productId = $button.data('product-id');
                this.openTryOn(productId);
            });

            // Modal close
            $('.glass-tryon-close, .glass-tryon-modal').on('click', (e) => {
                if (e.target === e.currentTarget) {
                    this.closeModal();
                }
            });

            // Camera button
            $('#glass-tryon-camera-btn').on('click', () => {
                this.startCamera();
            });

            // Upload button
            $('#glass-tryon-upload-btn').on('click', () => {
                $('#glass-tryon-file-input').click();
            });

            // File input change
            $('#glass-tryon-file-input').on('change', (e) => {
                this.handleFileUpload(e.target.files[0]);
            });

            // Capture photo
            $('#glass-tryon-capture').on('click', () => {
                this.capturePhoto();
            });

            // Retake photo
            $('#glass-tryon-retake').on('click', () => {
                this.retakePhoto();
            });
        }

        async openTryOn(productId) {
            try {
                // Show loading
                this.showLoading(true);

                // Get product data
                const productData = await this.getProductData(productId);

                if (!productData || !productData.success) {
                    throw new Error((productData && productData.data) || 'Failed to load product data');
                }

                this.currentProduct = productData.data;

                // Update product info in modal
                $('#glass-tryon-product-name').text(this.currentProduct.product_name);
                $('#glass-tryon-product-price').html(this.currentProduct.product_price);

                // Show modal
                this.modal.fadeIn();

                // If we have a saved photo, use it
                if (this.photoData) {
                    this.displayPhoto(this.photoData);
                }

            } catch (error) {
                console.error('Error opening try-on:', error);
                const errorMessage = this.ajaxData.strings?.error || 'An error occurred. Please try again.';
                alert(errorMessage);
            } finally {
                this.showLoading(false);
            }
        }

        async getProductData(productId) {

            try {
                const response = await $.ajax({
                    url: this.ajaxData.ajax_url,  // Use this.ajaxData
                    type: 'POST',
                    dataType: 'json',
                    data: {
                        action: 'glass_tryon_get_product_image',
                        product_id: productId,
                        nonce: this.ajaxData.nonce  // Use this.ajaxData
                    }
                });

                return response;

            } catch (error) {
                console.error('AJAX Error:', error);
                console.error('Status:', error.status);
                console.error('Status Text:', error.statusText);
                console.error('Response Text:', error.responseText);

                throw error;
            }
        }

        async startCamera() {
            try {
                // Request camera access
                this.stream = await navigator.mediaDevices.getUserMedia({
                    video: {
                        width: { ideal: 640 },
                        height: { ideal: 480 },
                        facingMode: 'user'
                    }
                });

                // Set video source
                this.video.srcObject = this.stream;
                this.video.style.display = 'block';
                this.canvas.style.display = 'none';
                this.photo.style.display = 'none';

                // Show capture button
                $('#glass-tryon-capture').show();
                $('#glass-tryon-retake').hide();

                // Play video
                await this.video.play();

            } catch (error) {
                console.error('Error accessing camera:', error);
                alert('Unable to access camera. Please ensure you have granted camera permissions.');
            }
        }

        capturePhoto() {
            // Set canvas size to video size
            this.canvas.width = this.video.videoWidth;
            this.canvas.height = this.video.videoHeight;

            // Draw video frame to canvas
            this.ctx.drawImage(this.video, 0, 0);

            // Get image data
            this.photoData = this.canvas.toDataURL('image/png');

            // Save to session
            this.saveToSession(this.photoData);

            // Stop camera
            this.stopCamera();

            // Display the captured photo
            this.displayPhoto(this.photoData);
        }

        handleFileUpload(file) {
            if (!file || !file.type.startsWith('image/')) {
                alert('Please select a valid image file.');
                return;
            }

            const reader = new FileReader();

            reader.onload = (e) => {
                this.photoData = e.target.result;
                this.saveToSession(this.photoData);
                this.displayPhoto(this.photoData);
            };

            reader.readAsDataURL(file);
        }

        displayPhoto(photoData) {
            this.photo.src = photoData;
            this.photo.style.display = 'block';
            this.video.style.display = 'none';
            this.canvas.style.display = 'none';

            $('#glass-tryon-capture').hide();
            $('#glass-tryon-retake').show();

            // Here we'll add the face detection and glass overlay
            this.processPhoto(photoData);
        }

        processPhoto(photoData) {
            // Placeholder for face detection
            console.log('Processing photo for face detection...');

            // For now, just show a message
            setTimeout(() => {
                console.log('Face detection will be implemented next');
            }, 1000);
        }

        retakePhoto() {
            this.photoData = null;
            this.clearSession();
            this.photo.style.display = 'none';
            $('#glass-tryon-retake').hide();

            // Show source selection again
            this.resetDisplay();
        }

        stopCamera() {
            if (this.stream) {
                this.stream.getTracks().forEach(track => track.stop());
                this.stream = null;
            }
            this.video.style.display = 'none';
        }

        closeModal() {
            this.stopCamera();
            this.modal.fadeOut();
        }

        resetDisplay() {
            this.video.style.display = 'none';
            this.canvas.style.display = 'none';
            this.photo.style.display = 'none';
            $('#glass-tryon-capture').hide();
            $('#glass-tryon-retake').hide();
        }

        showLoading(show) {
            if (show) {
                $('.glass-tryon-loading').show();
            } else {
                $('.glass-tryon-loading').hide();
            }
        }

        saveToSession(photoData) {
            if (sessionStorage) {
                sessionStorage.setItem('glass_tryon_photo', photoData);
            }
        }

        clearSession() {
            if (sessionStorage) {
                sessionStorage.removeItem('glass_tryon_photo');
            }
        }

        restoreSession() {
            if (sessionStorage) {
                this.photoData = sessionStorage.getItem('glass_tryon_photo');
            }
        }
    }

// Initialize when DOM is ready - use a different name for the instance
    $(document).ready(function() {
        window.glassTryOnInstance = new GlassTryOnAR();
    });

})(jQuery);