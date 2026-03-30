(() => {
    const MODEL_URI = `${window.FaceAPI?.origin || window.location.origin || ''}/models`;
    const DEFAULT_MATCH_THRESHOLD = 0.47;
    const DEFAULT_GAP_THRESHOLD = 0.04;
    const DEFAULT_INPUT_SIZE = 256;
    let modelsPromise = null;

    function assertFaceApi() {
        if (typeof faceapi === 'undefined') {
            throw new Error('face-api.js chua duoc tai');
        }
    }

    function averagePoint(points) {
        if (!Array.isArray(points) || points.length === 0) {
            return null;
        }

        const total = points.reduce(
            (accumulator, point) => ({
                x: accumulator.x + (point?.x ?? 0),
                y: accumulator.y + (point?.y ?? 0),
            }),
            { x: 0, y: 0 }
        );

        return {
            x: total.x / points.length,
            y: total.y / points.length,
        };
    }

    function distance2D(pointA, pointB) {
        return Math.hypot((pointA?.x ?? 0) - (pointB?.x ?? 0), (pointA?.y ?? 0) - (pointB?.y ?? 0));
    }

    function sourceDimensions(input) {
        return {
            width: input?.videoWidth || input?.naturalWidth || input?.width || input?.clientWidth || 1,
            height: input?.videoHeight || input?.naturalHeight || input?.height || input?.clientHeight || 1,
        };
    }

    function descriptorArray(descriptor) {
        if (!descriptor) {
            return null;
        }

        const values = Array.from(descriptor);
        return values.length > 0 ? values : null;
    }

    function isDescriptorValid(descriptor) {
        return Array.isArray(descriptor) && descriptor.length === 128 && descriptor.every((value) => Number.isFinite(value));
    }

    function boxFillRatio(box, input) {
        const dimensions = sourceDimensions(input);
        return (box.width * box.height) / Math.max(dimensions.width * dimensions.height, 1);
    }

    function eyeDistanceRatio(landmarks, input) {
        const leftEye = averagePoint(landmarks?.getLeftEye?.());
        const rightEye = averagePoint(landmarks?.getRightEye?.());
        if (!leftEye || !rightEye) {
            return 0;
        }

        const dimensions = sourceDimensions(input);
        return distance2D(leftEye, rightEye) / Math.max(dimensions.width, dimensions.height, 1);
    }

    function rollRatio(landmarks) {
        const leftEye = averagePoint(landmarks?.getLeftEye?.());
        const rightEye = averagePoint(landmarks?.getRightEye?.());
        if (!leftEye || !rightEye) {
            return Number.POSITIVE_INFINITY;
        }

        const eyeDistance = Math.max(distance2D(leftEye, rightEye), 1e-6);
        return Math.abs(leftEye.y - rightEye.y) / eyeDistance;
    }

    async function ensureModels() {
        assertFaceApi();

        if (!modelsPromise) {
            modelsPromise = Promise.all([
                faceapi.nets.tinyFaceDetector.loadFromUri(MODEL_URI),
                faceapi.nets.faceLandmark68TinyNet.loadFromUri(MODEL_URI),
                faceapi.nets.faceRecognitionNet.loadFromUri(MODEL_URI),
            ]);
        }

        await modelsPromise;
    }

    function detectorOptions(options = {}) {
        return new faceapi.TinyFaceDetectorOptions({
            inputSize: options.inputSize || DEFAULT_INPUT_SIZE,
            scoreThreshold: options.scoreThreshold ?? 0.45,
        });
    }

    async function detectSingleFace(input, options = {}) {
        await ensureModels();
        return faceapi
            .detectSingleFace(input, detectorOptions(options))
            .withFaceLandmarks(true)
            .withFaceDescriptor();
    }

    function buildSample(result, input) {
        if (!result?.descriptor) {
            return null;
        }

        return {
            descriptor: descriptorArray(result.descriptor),
            detectionScore: result.detection?.score ?? 0,
            box: result.detection?.box || null,
            boxFillRatio: result.detection?.box ? boxFillRatio(result.detection.box, input) : 0,
            eyeDistanceRatio: eyeDistanceRatio(result.landmarks, input),
            rollRatio: rollRatio(result.landmarks),
        };
    }

    function evaluateSample(sample, rules = {}) {
        if (!sample?.descriptor) {
            return { ok: false, reason: 'Khong tim thay descriptor khuon mat.' };
        }

        const minScore = rules.minScore ?? 0.55;
        const minBoxFillRatio = rules.minBoxFillRatio ?? 0.06;
        const minEyeDistanceRatio = rules.minEyeDistanceRatio ?? 0.035;
        const maxRollRatio = rules.maxRollRatio ?? 0.28;

        if (sample.detectionScore < minScore) {
            return { ok: false, reason: 'Do tin cay phat hien khuon mat qua thap.' };
        }

        if (sample.boxFillRatio < minBoxFillRatio) {
            return { ok: false, reason: 'Khuon mat qua nho trong khung hinh.' };
        }

        if (sample.eyeDistanceRatio < minEyeDistanceRatio) {
            return { ok: false, reason: 'Khuon mat chua du ro de tao descriptor.' };
        }

        if (sample.rollRatio > maxRollRatio) {
            return { ok: false, reason: 'Khuon mat bi nghieng qua nhieu.' };
        }

        return { ok: true };
    }

    async function extractFaceSample(input, options = {}) {
        const result = await detectSingleFace(input, options);
        if (!result) {
            return null;
        }

        return buildSample(result, input);
    }

    function euclideanDistance(descriptorA, descriptorB) {
        if (!isDescriptorValid(descriptorA) || !isDescriptorValid(descriptorB)) {
            return Number.POSITIVE_INFINITY;
        }

        let total = 0;
        for (let index = 0; index < descriptorA.length; index += 1) {
            const diff = descriptorA[index] - descriptorB[index];
            total += diff * diff;
        }

        return Math.sqrt(total);
    }

    function confidenceFromDistance(distance, threshold = DEFAULT_MATCH_THRESHOLD) {
        const ceiling = Math.max(threshold * 1.25, DEFAULT_MATCH_THRESHOLD * 1.25);
        return Math.max(0, Math.min(100, Math.round((1 - distance / ceiling) * 100)));
    }

    function bestMatch(descriptor, employees, options = {}) {
        const threshold = options.threshold ?? DEFAULT_MATCH_THRESHOLD;
        const gapThreshold = options.gapThreshold ?? DEFAULT_GAP_THRESHOLD;
        const matches = employees
            .map((employee) => {
                const bestDistance = (employee.aiDescriptors || []).reduce((currentBest, candidate) => {
                    const nextDistance = euclideanDistance(descriptor, candidate);
                    return Math.min(currentBest, nextDistance);
                }, Number.POSITIVE_INFINITY);

                return {
                    employee,
                    distance: bestDistance,
                };
            })
            .filter((match) => Number.isFinite(match.distance))
            .sort((left, right) => left.distance - right.distance);

        const top = matches[0] || null;
        const second = matches[1] || null;
        const isAmbiguous =
            Boolean(top && second) &&
            second.distance - top.distance < gapThreshold;

        return {
            best: top,
            second,
            isAmbiguous,
            isMatch: Boolean(top) && top.distance <= threshold && !isAmbiguous,
        };
    }

    function normalizeStoredDescriptors(descriptors) {
        return (descriptors || []).filter((descriptor) => isDescriptorValid(descriptor));
    }

    function loadImage(src) {
        return new Promise((resolve, reject) => {
            const image = new Image();
            image.onload = () => resolve(image);
            image.onerror = () => reject(new Error('Khong the tai anh tham chieu.'));
            image.crossOrigin = 'anonymous';
            image.src = src;
        });
    }

    async function descriptorsFromImageUrls(imageUrls, options = {}) {
        const maxImages = options.maxImages ?? 4;
        const results = [];

        for (const imageUrl of (imageUrls || []).slice(0, maxImages)) {
            try {
                const image = await loadImage(imageUrl);
                const sample = await extractFaceSample(image, {
                    scoreThreshold: options.scoreThreshold ?? 0.35,
                    inputSize: options.inputSize || DEFAULT_INPUT_SIZE,
                });
                const quality = evaluateSample(sample, {
                    minScore: options.minScore ?? 0.4,
                    minBoxFillRatio: options.minBoxFillRatio ?? 0.04,
                    minEyeDistanceRatio: options.minEyeDistanceRatio ?? 0.025,
                    maxRollRatio: options.maxRollRatio ?? 0.36,
                });

                if (sample?.descriptor && quality.ok) {
                    results.push(sample.descriptor);
                }
            } catch (error) {
                console.warn(error);
            }
        }

        return results;
    }

    window.FaceAI = {
        MODEL_URI,
        DEFAULT_MATCH_THRESHOLD,
        DEFAULT_GAP_THRESHOLD,
        ensureModels,
        detectSingleFace,
        extractFaceSample,
        evaluateSample,
        euclideanDistance,
        confidenceFromDistance,
        bestMatch,
        normalizeStoredDescriptors,
        descriptorsFromImageUrls,
        isDescriptorValid,
    };
})();
