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
            this.ajaxData = glassTryOnData;
            this.faceMesh = null;
            this.isProcessing = false;
            this.currentFaceLandmarks = null;

            this.init();
        }

        init() {
            this.cacheElements();
            this.bindEvents();
            this.restoreSession();
            this.initializeFaceDetection();
        }

        async initializeFaceDetection() {
            try {
                // Wait for MediaPipe to be available
                if (typeof FaceMesh === 'undefined') {
                    console.log('Waiting for MediaPipe to load...');
                    setTimeout(() => this.initializeFaceDetection(), 500);
                    return;
                }

                // Initialize Face Mesh
                this.faceMesh = new FaceMesh({
                    locateFile: (file) => {
                        return `https://cdn.jsdelivr.net/npm/@mediapipe/face_mesh/${file}`;
                    }
                });

                this.faceMesh.setOptions({
                    maxNumFaces: 1,
                    refineLandmarks: true,
                    minDetectionConfidence: 0.5,
                    minTrackingConfidence: 0.5
                });

                // Set up results callback
                this.faceMesh.onResults(this.onFaceDetectionResults.bind(this));

                console.log('Face detection initialized successfully');

            } catch (error) {
                console.error('Failed to initialize face detection:', error);
            }
        }

        onFaceDetectionResults(results) {
            if (results.multiFaceLandmarks && results.multiFaceLandmarks.length > 0) {
                this.currentFaceLandmarks = results.multiFaceLandmarks[0];
                console.log('Face detected with', this.currentFaceLandmarks.length, 'landmarks');

                // Draw the results
                this.drawFaceResults(results);
            } else {
                this.currentFaceLandmarks = null;
                console.log('No face detected');

                // Show no face message
                if (!this.isProcessing) {
                    this.showMessage(this.ajaxData.strings.no_face, 'warning');
                }
            }
        }

        drawFaceResults(results) {
            // Clear canvas
            this.ctx.save();
            this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

            // Draw the image
            this.ctx.drawImage(results.image, 0, 0, this.canvas.width, this.canvas.height);

            if (this.currentFaceLandmarks && this.currentProduct) {
                // Calculate key points for glasses placement
                const keyPoints = this.calculateKeyPoints(this.currentFaceLandmarks);

                // Draw glasses overlay
                this.drawGlasses(keyPoints);

                // Optional: Draw face mesh for debugging
                // this.drawFaceMesh(this.currentFaceLandmarks);
            }

            this.ctx.restore();
        }

        calculateKeyPoints(landmarks) {
            // Key landmark indices for glasses placement
            const indices = {
                // MediaPipe Face Mesh landmark indices
                // Eye regions
                leftEyeCenter: 159,      // Left iris center
                rightEyeCenter: 386,     // Right iris center
                leftEyeInner: 133,       // Left eye inner corner
                rightEyeInner: 362,      // Right eye inner corner
                leftEyeOuter: 33,        // Left eye outer corner
                rightEyeOuter: 263,      // Right eye outer corner

                // Nose points
                noseBridge: 6,           // Top of nose between eyes
                noseTip: 1,              // Nose tip

                // Face width points
                leftCheek: 35,           // Left cheekbone
                rightCheek: 264,         // Right cheekbone
            };

            const keyPoints = {};

            // Convert normalized landmarks to canvas coordinates
            for (const [key, index] of Object.entries(indices)) {
                const landmark = landmarks[index];
                if (landmark) {
                    keyPoints[key] = {
                        x: landmark.x * this.canvas.width,
                        y: landmark.y * this.canvas.height,
                        z: landmark.z * this.canvas.width
                    };
                }
            }

            // Calculate eye distance (between outer corners for better accuracy)
            if (keyPoints.leftEyeOuter && keyPoints.rightEyeOuter) {
                keyPoints.eyeDistance = Math.sqrt(
                    Math.pow(keyPoints.rightEyeOuter.x - keyPoints.leftEyeOuter.x, 2) +
                    Math.pow(keyPoints.rightEyeOuter.y - keyPoints.leftEyeOuter.y, 2)
                );

                // Face angle
                keyPoints.faceAngle = Math.atan2(
                    keyPoints.rightEyeOuter.y - keyPoints.leftEyeOuter.y,
                    keyPoints.rightEyeOuter.x - keyPoints.leftEyeOuter.x
                );
            }

            // Calculate eye center (between inner corners)
            if (keyPoints.leftEyeInner && keyPoints.rightEyeInner) {
                keyPoints.eyeCenter = {
                    x: (keyPoints.leftEyeInner.x + keyPoints.rightEyeInner.x) / 2,
                    y: (keyPoints.leftEyeInner.y + keyPoints.rightEyeInner.y) / 2
                };
            }

            // Alternative eye center using iris centers if available
            if (keyPoints.leftEyeCenter && keyPoints.rightEyeCenter) {
                keyPoints.irisCenter = {
                    x: (keyPoints.leftEyeCenter.x + keyPoints.rightEyeCenter.x) / 2,
                    y: (keyPoints.leftEyeCenter.y + keyPoints.rightEyeCenter.y) / 2
                };

                // Use iris center if available, otherwise use eye corner center
                keyPoints.eyeCenter = keyPoints.irisCenter || keyPoints.eyeCenter;
            }

            return keyPoints;
        }

        async drawGlasses(keyPoints) {
            if (!this.currentProduct || !this.currentProduct.image_url) return;

            const glassesImg = new Image();
            glassesImg.crossOrigin = 'anonymous';

            glassesImg.onload = () => {
                // Since images are standardized, positioning is straightforward
                const scaleFactor = (keyPoints.eyeDistance * 1.8) / glassesImg.width;
                const scaledWidth = glassesImg.width * scaleFactor;
                const scaledHeight = glassesImg.height * scaleFactor;

                this.ctx.save();

                // Calculate the center point between eyes (where glasses should sit)
                const glassesCenterX = keyPoints.eyeCenter.x;
                const glassesCenterY = keyPoints.eyeCenter.y;

                // Apply rotation based on face angle
                this.ctx.translate(glassesCenterX, glassesCenterY);
                this.ctx.rotate(keyPoints.faceAngle);

                // Draw glasses centered on the eyes
                // The glasses image should have its optical center in the middle
                // Offset Y slightly up since glasses sit on the nose bridge
                const xOffset = -scaledWidth / 2;
                const yOffset = -scaledHeight / 2 + (keyPoints.eyeDistance * 0.1); // Slight upward adjustment

                this.ctx.drawImage(glassesImg, xOffset, yOffset, scaledWidth, scaledHeight);

                // Restore context
                this.ctx.restore();
            };

            glassesImg.src = this.currentProduct.image_url;
        }

        //debug method to help verify positioning
        drawDebugPoints(keyPoints) {
            this.ctx.save();

            // Draw eye centers
            this.ctx.fillStyle = 'red';
            this.ctx.beginPath();
            this.ctx.arc(keyPoints.leftEyeInner.x, keyPoints.leftEyeInner.y, 5, 0, 2 * Math.PI);
            this.ctx.fill();

            this.ctx.beginPath();
            this.ctx.arc(keyPoints.rightEyeInner.x, keyPoints.rightEyeInner.y, 5, 0, 2 * Math.PI);
            this.ctx.fill();

            // Draw eye center
            this.ctx.fillStyle = 'blue';
            this.ctx.beginPath();
            this.ctx.arc(keyPoints.eyeCenter.x, keyPoints.eyeCenter.y, 5, 0, 2 * Math.PI);
            this.ctx.fill();

            // Draw nose bridge
            this.ctx.fillStyle = 'green';
            this.ctx.beginPath();
            this.ctx.arc(keyPoints.noseBridge.x, keyPoints.noseBridge.y, 5, 0, 2 * Math.PI);
            this.ctx.fill();

            this.ctx.restore();
        }

        drawFaceMesh(landmarks) {
            // Optional: Draw face mesh points for debugging
            this.ctx.fillStyle = 'rgba(0, 255, 0, 0.5)';
            landmarks.forEach(point => {
                const x = point.x * this.canvas.width;
                const y = point.y * this.canvas.height;
                this.ctx.beginPath();
                this.ctx.arc(x, y, 2, 0, 2 * Math.PI);
                this.ctx.fill();
            });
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
                this.showLoading(true);

                const productData = await this.getProductData(productId);

                if (!productData || !productData.success) {
                    throw new Error((productData && productData.data) || 'Failed to load product data');
                }

                this.currentProduct = productData.data;

                $('#glass-tryon-product-name').text(this.currentProduct.product_name);
                $('#glass-tryon-product-price').html(this.currentProduct.product_price);

                this.modal.fadeIn();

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
                    url: this.ajaxData.ajax_url,
                    type: 'POST',
                    dataType: 'json',
                    data: {
                        action: 'glass_tryon_get_product_image',
                        product_id: productId,
                        nonce: this.ajaxData.nonce
                    }
                });

                return response;

            } catch (error) {
                console.error('AJAX Error:', error);
                throw error;
            }
        }

        async startCamera() {
            try {
                this.stream = await navigator.mediaDevices.getUserMedia({
                    video: {
                        width: { ideal: 640 },
                        height: { ideal: 480 },
                        facingMode: 'user'
                    }
                });

                this.video.srcObject = this.stream;
                this.video.style.display = 'block';
                this.canvas.style.display = 'none';
                this.photo.style.display = 'none';

                $('#glass-tryon-capture').show();
                $('#glass-tryon-retake').hide();

                await this.video.play();

            } catch (error) {
                console.error('Error accessing camera:', error);
                alert('Unable to access camera. Please ensure you have granted camera permissions.');
            }
        }

        capturePhoto() {
            this.canvas.width = this.video.videoWidth;
            this.canvas.height = this.video.videoHeight;

            this.ctx.drawImage(this.video, 0, 0);

            this.photoData = this.canvas.toDataURL('image/png');

            this.saveToSession(this.photoData);

            this.stopCamera();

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
            const img = new Image();
            img.onload = () => {
                // Set canvas size to match image
                this.canvas.width = img.width;
                this.canvas.height = img.height;
                this.canvas.style.display = 'block';

                // Hide video and photo elements
                this.video.style.display = 'none';
                this.photo.style.display = 'none';

                // Show retake button
                $('#glass-tryon-capture').hide();
                $('#glass-tryon-retake').show();

                // Process the image with face detection
                this.processPhoto(img);
            };

            img.src = photoData;
        }

        async processPhoto(imageElement) {
            console.log('Processing photo for face detection...');

            if (!this.faceMesh) {
                console.error('Face detection not initialized');
                this.showMessage('Face detection is still loading. Please try again.', 'error');
                return;
            }

            this.isProcessing = true;
            this.showMessage(this.ajaxData.strings.detecting_face || 'Detecting face...', 'info');

            try {
                // Send image to MediaPipe
                await this.faceMesh.send({ image: imageElement });

                // Wait a bit for processing
                setTimeout(() => {
                    if (this.currentFaceLandmarks) {
                        this.showMessage(this.ajaxData.strings.face_detected || 'Face detected! Applying glasses...', 'success');
                    } else {
                        this.showMessage(this.ajaxData.strings.no_face || 'No face detected. Please ensure your face is clearly visible.', 'warning');
                    }
                    this.isProcessing = false;
                }, 100);

            } catch (error) {
                console.error('Error processing photo:', error);
                this.showMessage('Error processing image. Please try again.', 'error');
                this.isProcessing = false;
            }
        }

        retakePhoto() {
            this.photoData = null;
            this.currentFaceLandmarks = null;
            this.clearSession();
            this.photo.style.display = 'none';
            this.canvas.style.display = 'none';
            $('#glass-tryon-retake').hide();

            // Clear canvas
            this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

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

        showMessage(message, type = 'info') {
            // Remove existing messages
            $('.glass-tryon-message').remove();

            // Create message element
            const messageHtml = `<div class="glass-tryon-message glass-tryon-message-${type}">${message}</div>`;
            $('.glass-tryon-display-area').append(messageHtml);

            // Auto-hide after 3 seconds
            setTimeout(() => {
                $('.glass-tryon-message').fadeOut(() => {
                    $('.glass-tryon-message').remove();
                });
            }, 3000);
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

    // Initialize when DOM is ready
    $(document).ready(function() {
        window.glassTryOnInstance = new GlassTryOnAR();
    });

})(jQuery);