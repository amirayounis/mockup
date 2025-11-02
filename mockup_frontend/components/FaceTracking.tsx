import { useEffect, useRef, useState } from 'react';
import { FilesetResolver, FaceLandmarker } from '@mediapipe/tasks-vision';

interface FaceTrackingProps {
  onFaceDetection: (isVisible: boolean) => void;
  onHandMovement: (movement: any) => void;
}

const FaceTracking: React.FC<FaceTrackingProps> = ({ onFaceDetection, onHandMovement }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [faceLandmarker, setFaceLandmarker] = useState<any>(null);
  const [isInitialized, setIsInitialized] = useState(false);

  useEffect(() => {
    initializeMediaPipe();
    initializeCamera();

    return () => {
      if (videoRef.current && videoRef.current.srcObject) {
        const tracks = (videoRef.current.srcObject as MediaStream).getTracks();
        tracks.forEach(track => track.stop());
      }
    };
  }, []);

  const initializeMediaPipe = async () => {
    const filesetResolver = await FilesetResolver.forVisionTasks(
      "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@latest/wasm"
    );

    const landmarker = await FaceLandmarker.createFromOptions(filesetResolver, {
      baseOptions: {
        modelAssetPath: "https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task",
        delegate: "GPU"
      },
      outputFaceBlendshapes: true,
      runningMode: "VIDEO",
      numFaces: 1
    });

    setFaceLandmarker(landmarker);
    setIsInitialized(true);
  };

  const initializeCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: 1280, height: 720 },
        audio: false
      });

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch (error) {
      console.error('Error accessing camera:', error);
    }
  };

  const detectFace = async () => {
    if (!faceLandmarker || !videoRef.current) return;

    const results = await faceLandmarker.detectForVideo(videoRef.current, Date.now());
    const isFaceVisible = results.faceLandmarks.length > 0;
    
    onFaceDetection(isFaceVisible);
    
    // Process hand movements if needed
    if (results.handLandmarks) {
      onHandMovement(results.handLandmarks);
    }

    requestAnimationFrame(detectFace);
  };

  useEffect(() => {
    if (isInitialized) {
      detectFace();
    }
  }, [isInitialized]);

  return (
    <div className="relative">
      <video
        ref={videoRef}
        autoPlay
        playsInline
        muted
        className="w-full h-full object-cover rounded-lg"
      />
    </div>
  );
};

export default FaceTracking;