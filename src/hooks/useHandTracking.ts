import { useCallback, useEffect, useRef, useState } from 'react';
import type { Hands as MediaPipeHands, NormalizedLandmark, Results } from '@mediapipe/hands';
import { useExperienceStore } from '../store/experienceStore';

const connections: Array<[number, number]> = [
  [0, 1], [1, 2], [2, 3], [3, 4], [0, 5], [5, 6], [6, 7], [7, 8],
  [5, 9], [9, 10], [10, 11], [11, 12], [9, 13], [13, 14], [14, 15], [15, 16],
  [13, 17], [17, 18], [18, 19], [19, 20], [0, 17],
];

const distance = (a: NormalizedLandmark, b: NormalizedLandmark) => Math.hypot(a.x - b.x, a.y - b.y);

export function useHandTracking() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const stream = useRef<MediaStream | null>(null);
  const hands = useRef<MediaPipeHands | null>(null);
  const frame = useRef<number>(0);
  const processing = useRef(false);
  const lastAction = useRef(0);
  const previousPosition = useRef<{ x: number; time: number } | null>(null);
  const calibration = useRef({ active: false, samples: [] as number[], span: 0.35 });
  const [status, setStatus] = useState<'idle' | 'requesting' | 'active' | 'error'>('idle');
  const [error, setError] = useState('');
  const [gestureLabel, setGestureLabel] = useState('');
  const [calibrating, setCalibrating] = useState(false);

  const drawLandmarks = useCallback((landmarks: NormalizedLandmark[]) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.width = 320;
    canvas.height = 240;
    const context = canvas.getContext('2d');
    if (!context) return;
    context.clearRect(0, 0, canvas.width, canvas.height);
    const point = (landmark: NormalizedLandmark) => ({ x: (1 - landmark.x) * canvas.width, y: landmark.y * canvas.height });
    context.strokeStyle = '#FFD700';
    context.fillStyle = '#F5D98B';
    context.lineWidth = 2;
    connections.forEach(([from, to]) => {
      const start = point(landmarks[from]);
      const end = point(landmarks[to]);
      context.beginPath();
      context.moveTo(start.x, start.y);
      context.lineTo(end.x, end.y);
      context.stroke();
    });
    landmarks.forEach((landmark) => {
      const current = point(landmark);
      context.beginPath();
      context.arc(current.x, current.y, 3, 0, Math.PI * 2);
      context.fill();
    });
  }, []);

  const calibrate = useCallback(() => {
    calibration.current = { active: true, samples: [], span: 0.35 };
    previousPosition.current = null;
    setCalibrating(true);
    setGestureLabel('Montrez une main ouverte pour calibrer');
  }, []);

  const handleResults = useCallback((results: Results) => {
    const landmarks = results.multiHandLandmarks[0];
    if (!landmarks?.length) {
      previousPosition.current = null;
      return;
    }
    drawLandmarks(landmarks);
    const extended = [8, 12, 16, 20].map((tip, index) => landmarks[tip].y < landmarks[[6, 10, 14, 18][index]].y);
    const open = extended.every(Boolean);
    const fist = extended.every((value) => !value);
    const pointing = extended[0] && !extended.slice(1).some(Boolean);
    const pinch = distance(landmarks[4], landmarks[8]) < 0.075;
    const span = distance(landmarks[8], landmarks[20]);
    const spreadThreshold = calibration.current.span * 1.22;

    if (calibration.current.active && open) {
      calibration.current.samples.push(span);
      if (calibration.current.samples.length >= 8) {
        calibration.current.span = calibration.current.samples.reduce((sum, value) => sum + value, 0) / calibration.current.samples.length;
        calibration.current.active = false;
        calibration.current.samples = [];
        setCalibrating(false);
        setGestureLabel('Calibration terminée');
        useExperienceStore.getState().showToast('Calibration terminée');
      }
      return;
    }

    const store = useExperienceStore.getState();
    const now = Date.now();
    const previous = previousPosition.current;
    const center = landmarks[9];
    if (previous && now - previous.time < 650 && Math.abs(center.x - previous.x) > 0.18) {
      const direction = center.x - previous.x > 0 ? 1 : -1;
      previousPosition.current = { x: center.x, time: now };
      if (now - lastAction.current > 850) {
        lastAction.current = now;
        setGestureLabel(direction > 0 ? 'Balayage vers la droite' : 'Balayage vers la gauche');
        if (direction > 0) store.nextPhoto();
        else store.previousPhoto();
      }
      return;
    }
    previousPosition.current = { x: center.x, time: now };

    const trigger = (label: string, action: () => void) => {
      if (now - lastAction.current < 850) return;
      lastAction.current = now;
      setGestureLabel(label);
      action();
    };

    if (pinch) {
      trigger('Pincement — photo sélectionnée', () => {
        if (store.selectedPhotoId) store.closePhoto();
        else {
          const first = store.photos.filter((photo) => photo.isPublished).sort((a, b) => a.displayOrder - b.displayOrder)[0];
          if (first) store.openPhoto(first.id);
        }
      });
    } else if (fist) {
      trigger('Poing — interaction en pause', () => {
        store.setGesturePaused(true);
        store.setInteractionPaused(true);
      });
    } else if (pointing) {
      trigger('Index levé — décoration activée', () => {
        store.setGesturePaused(false);
        store.setInteractionPaused(false);
        store.pulseDecoration();
      });
    } else if (open && span < spreadThreshold) {
      trigger('Main ouverte — commandes affichées', () => {
        store.setGesturePaused(false);
        store.setInteractionPaused(false);
        store.setActivePanel('help');
      });
    } else if (span > spreadThreshold) {
      trigger('Doigts écartés — zoom avant', () => window.dispatchEvent(new CustomEvent('wonderland:zoom', { detail: 1 })));
    } else if (span < calibration.current.span * 0.48) {
      trigger('Doigts rapprochés — zoom arrière', () => window.dispatchEvent(new CustomEvent('wonderland:zoom', { detail: -1 })));
    } else if (open) {
      trigger('Main ouverte', () => store.setActivePanel('help'));
    }
  }, [drawLandmarks]);

  const stop = useCallback(() => {
    if (frame.current) cancelAnimationFrame(frame.current);
    frame.current = 0;
    stream.current?.getTracks().forEach((track) => track.stop());
    stream.current = null;
    if (videoRef.current) videoRef.current.srcObject = null;
    const currentHands = hands.current;
    hands.current = null;
    if (currentHands) void currentHands.close();
    useExperienceStore.getState().setGestureActive(false);
    setStatus('idle');
    setGestureLabel('');
    setCalibrating(false);
  }, []);

  const start = useCallback(async () => {
    if (status === 'requesting' || status === 'active') return;
    if (!navigator.mediaDevices?.getUserMedia) {
      setStatus('error');
      setError('La webcam n’est pas disponible sur ce navigateur.');
      return;
    }
    setStatus('requesting');
    setError('');
    try {
      const media = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user', width: 640, height: 480 }, audio: false });
      stream.current = media;
      if (!videoRef.current) throw new Error('Le lecteur vidéo est indisponible.');
      videoRef.current.srcObject = media;
      await videoRef.current.play();
      const { Hands } = await import('@mediapipe/hands');
      const instance = new Hands({
        locateFile: (file) => `https://cdn.jsdelivr.net/npm/@mediapipe/hands@0.4.1675469240/${file}`,
      });
      hands.current = instance;
      instance.setOptions({ maxNumHands: 1, modelComplexity: 0, minDetectionConfidence: 0.6, minTrackingConfidence: 0.6 });
      instance.onResults(handleResults);
      setStatus('active');
      useExperienceStore.getState().setGestureActive(true);
      const processFrame = async () => {
        const video = videoRef.current;
        if (!hands.current || !video || video.readyState < 2 || processing.current) {
          frame.current = requestAnimationFrame(processFrame);
          return;
        }
        processing.current = true;
        try {
          await hands.current.send({ image: video });
        } catch {
          stop();
          setStatus('error');
          setError('Le suivi des mains a été interrompu.');
          return;
        } finally {
          processing.current = false;
        }
        frame.current = requestAnimationFrame(processFrame);
      };
      frame.current = requestAnimationFrame(processFrame);
    } catch (cause) {
      stream.current?.getTracks().forEach((track) => track.stop());
      stream.current = null;
      setStatus('error');
      setError(cause instanceof Error ? cause.message : 'Autorisation caméra refusée ou modèle indisponible.');
    }
  }, [handleResults, status, stop]);

  useEffect(() => () => {
    if (frame.current) cancelAnimationFrame(frame.current);
    stream.current?.getTracks().forEach((track) => track.stop());
    if (hands.current) void hands.current.close();
  }, []);

  return { videoRef, canvasRef, status, error, gestureLabel, calibrating, start, stop, calibrate };
}
