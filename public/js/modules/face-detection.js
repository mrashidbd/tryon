/**
 * Face Detection Module using MediaPipe Face Mesh
 */
export class FaceDetection {
    constructor() {
        this.faceMesh = null;
        this.isInitialized = false;
        this.landmarks = null;
    }

    async initialize() {
        if (this.isInitialized) return;

        try {
            // Initialize MediaPipe Face Mesh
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

            // Set up the callback for results
            this.faceMesh.onResults(this.onResults.bind(this));

            this.isInitialized = true;
            console.log('Face detection initialized');

        } catch (error) {
            console.error('Failed to initialize face detection:', error);
            throw error;
        }
    }

    onResults(results) {
        if (results.multiFaceLandmarks && results.multiFaceLandmarks.length > 0) {
            this.landmarks = results.multiFaceLandmarks[0];
        } else {
            this.landmarks = null;
        }
    }

    async detectFace(imageElement) {
        if (!this.isInitialized) {
            await this.initialize();
        }

        return new Promise((resolve) => {
            // Override onResults for this detection
            this.faceMesh.onResults((results) => {
                if (results.multiFaceLandmarks && results.multiFaceLandmarks.length > 0) {
                    resolve({
                        success: true,
                        landmarks: results.multiFaceLandmarks[0],
                        image: results.image
                    });
                } else {
                    resolve({
                        success: false,
                        message: 'No face detected'
                    });
                }
            });

            // Send image to face mesh
            this.faceMesh.send({ image: imageElement });
        });
    }

    // Key landmark indices for glasses placement
    getLandmarkIndices() {
        return {
            // Nose bridge (top of nose between eyes)
            noseBridge: 6,

            // Eye corners
            leftEyeInner: 133,
            leftEyeOuter: 33,
            rightEyeInner: 362,
            rightEyeOuter: 263,

            // Temple points (near ears)
            leftTemple: 54,
            rightTemple: 284,

            // Face center points
            foreheadCenter: 9,
            chinBottom: 18,

            // Nose tip
            noseTip: 1,

            // Cheek points
            leftCheek: 117,
            rightCheek: 346,

            // Ear connection points (for temples)
            leftEar: 234,
            rightEar: 454
        };
    }

    // Calculate key points from landmarks
    calculateKeyPoints(landmarks, canvasWidth, canvasHeight) {
        const indices = this.getLandmarkIndices();
        const keyPoints = {};

        // Convert normalized landmarks to canvas coordinates
        for (const [key, index] of Object.entries(indices)) {
            const landmark = landmarks[index];
            if (landmark) {
                keyPoints[key] = {
                    x: landmark.x * canvasWidth,
                    y: landmark.y * canvasHeight,
                    z: landmark.z * canvasWidth // Z-depth for 3D effect
                };
            }
        }

        // Calculate derived measurements
        if (keyPoints.leftEyeOuter && keyPoints.rightEyeOuter) {
            // Eye distance
            keyPoints.eyeDistance = Math.sqrt(
                Math.pow(keyPoints.rightEyeOuter.x - keyPoints.leftEyeOuter.x, 2) +
                Math.pow(keyPoints.rightEyeOuter.y - keyPoints.leftEyeOuter.y, 2)
            );

            // Face angle (rotation)
            keyPoints.faceAngle = Math.atan2(
                keyPoints.rightEyeOuter.y - keyPoints.leftEyeOuter.y,
                keyPoints.rightEyeOuter.x - keyPoints.leftEyeOuter.x
            );
        }

        // Calculate center points
        if (keyPoints.leftEyeInner && keyPoints.rightEyeInner) {
            keyPoints.eyeCenter = {
                x: (keyPoints.leftEyeInner.x + keyPoints.rightEyeInner.x) / 2,
                y: (keyPoints.leftEyeInner.y + keyPoints.rightEyeInner.y) / 2
            };
        }

        // Calculate face width at temple level
        if (keyPoints.leftTemple && keyPoints.rightTemple) {
            keyPoints.templeWidth = Math.sqrt(
                Math.pow(keyPoints.rightTemple.x - keyPoints.leftTemple.x, 2) +
                Math.pow(keyPoints.rightTemple.y - keyPoints.leftTemple.y, 2)
            );
        }

        // Calculate glasses position
        if (keyPoints.noseBridge && keyPoints.eyeCenter) {
            keyPoints.glassesPosition = {
                x: keyPoints.eyeCenter.x,
                y: keyPoints.noseBridge.y
            };
        }

        return keyPoints;
    }

    // Calculate face measurements for sizing
    calculateFaceMeasurements(keyPoints) {
        const measurements = {};

        // Pupillary distance (PD) - distance between eye centers
        if (keyPoints.leftEyeInner && keyPoints.rightEyeInner) {
            measurements.pupillaryDistance = keyPoints.eyeDistance * 0.6; // Approximate PD
        }

        // Face width
        measurements.faceWidth = keyPoints.templeWidth || keyPoints.eyeDistance * 2.2;

        // Ideal glasses width (typically 10-20mm wider than face)
        measurements.idealGlassesWidth = measurements.faceWidth + 15;

        // Scale factor for glasses
        measurements.scaleFactor = measurements.idealGlassesWidth / 140; // Assuming 140mm average glasses width

        return measurements;
    }

    // Draw face mesh for debugging
    drawFaceMesh(ctx, landmarks, canvasWidth, canvasHeight) {
        ctx.save();

        // Draw all landmark points
        ctx.fillStyle = 'rgba(0, 255, 0, 0.3)';
        landmarks.forEach(point => {
            const x = point.x * canvasWidth;
            const y = point.y * canvasHeight;
            ctx.beginPath();
            ctx.arc(x, y, 2, 0, 2 * Math.PI);
            ctx.fill();
        });

        // Draw key points in different color
        const indices = this.getLandmarkIndices();
        ctx.fillStyle = 'rgba(255, 0, 0, 0.8)';

        Object.values(indices).forEach(index => {
            const point = landmarks[index];
            if (point) {
                const x = point.x * canvasWidth;
                const y = point.y * canvasHeight;
                ctx.beginPath();
                ctx.arc(x, y, 4, 0, 2 * Math.PI);
                ctx.fill();
            }
        });

        ctx.restore();
    }

    // Get face bounding box
    getFaceBounds(landmarks, canvasWidth, canvasHeight) {
        let minX = Infinity, minY = Infinity;
        let maxX = -Infinity, maxY = -Infinity;

        landmarks.forEach(point => {
            const x = point.x * canvasWidth;
            const y = point.y * canvasHeight;

            minX = Math.min(minX, x);
            minY = Math.min(minY, y);
            maxX = Math.max(maxX, x);
            maxY = Math.max(maxY, y);
        });

        return {
            x: minX,
            y: minY,
            width: maxX - minX,
            height: maxY - minY,
            centerX: (minX + maxX) / 2,
            centerY: (minY + maxY) / 2
        };
    }

    // Check if face is properly positioned
    checkFacePosition(landmarks, canvasWidth, canvasHeight) {
        const bounds = this.getFaceBounds(landmarks, canvasWidth, canvasHeight);
        const keyPoints = this.calculateKeyPoints(landmarks, canvasWidth, canvasHeight);

        const issues = [];

        // Check if face is too close to edges
        const margin = 50;
        if (bounds.x < margin || bounds.y < margin ||
            bounds.x + bounds.width > canvasWidth - margin ||
            bounds.y + bounds.height > canvasHeight - margin) {
            issues.push('Face too close to edge');
        }

        // Check if face is too small or too large
        const idealFaceWidth = canvasWidth * 0.3;
        if (bounds.width < idealFaceWidth * 0.5) {
            issues.push('Face too far');
        } else if (bounds.width > idealFaceWidth * 2) {
            issues.push('Face too close');
        }

        // Check if face is too rotated
        if (Math.abs(keyPoints.faceAngle) > Math.PI / 6) { // 30 degrees
            issues.push('Face too rotated');
        }

        return {
            isGood: issues.length === 0,
            issues: issues
        };
    }

    // Clean up resources
    destroy() {
        if (this.faceMesh) {
            // MediaPipe doesn't have a specific destroy method
            this.faceMesh = null;
        }
        this.isInitialized = false;
        this.landmarks = null;
    }
}

// Also export as default
export default FaceDetection;