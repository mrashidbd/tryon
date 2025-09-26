/**
 * Fallback face detection for older browsers
 */
class FallbackFaceDetection {
    constructor() {
        console.warn('Using fallback face detection - features will be limited');
    }

    async detectFace(imageElement) {
        // Simple fallback - assume face is in center of image
        const width = imageElement.width;
        const height = imageElement.height;

        // Approximate face landmarks based on typical proportions
        const landmarks = {
            noseBridge: { x: width * 0.5, y: height * 0.4 },
            leftEyeOuter: { x: width * 0.35, y: height * 0.35 },
            rightEyeOuter: { x: width * 0.65, y: height * 0.35 },
            leftEyeInner: { x: width * 0.42, y: height * 0.35 },
            rightEyeInner: { x: width * 0.58, y: height * 0.35 },
            eyeDistance: width * 0.3
        };

        return {
            success: true,
            landmarks: landmarks,
            isFallback: true
        };
    }
}

// Export for use
window.FallbackFaceDetection = FallbackFaceDetection;