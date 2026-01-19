"use client";

import { useContext, useEffect, useRef, useState } from "react";
import * as faceapi from "face-api.js";
import api from "@/utils/axios";
import { StepContext } from "@/context/steps/StepContext";
import { PageLoader } from "@/components/loader";
import { useRouter } from "next/navigation";
import { ToastContainer } from "react-toastify";
import { ToastShow } from "@/utils/toast";
import { isAxiosError } from "axios";
import { CheckCircle, Camera, AlertCircle, XCircle, Zap, User } from "lucide-react";

type Status =
  | "LOOK_AT_CAMERA"
  | "NO_FACE"
  | "LOW_LIGHT"
  | "BLURRY"
  | "FACE_TOO_SMALL"
  | "MULTIPLE_FACES"
  | "FACE_OK"
  | "CAPTURED"
  | "UPLOADED"
  | "UPLOADING";

const FaceScan: React.FC = () => {
  // -------------------
  // Refs & State
  // -------------------
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const okSinceRef = useRef<number | null>(null);

  const [loaded, setLoaded] = useState(false);
  const [status, setStatus] = useState<Status>("LOOK_AT_CAMERA");
  const [countdown, setCountdown] = useState<number>(3);
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [uploaded, setUploaded] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);

  const { stepData, loading } = useContext(StepContext);
  const router = useRouter();

  // -------------------
  // Redirect based on step
  // -------------------
  useEffect(() => {
    if (loading) return;
    if (!stepData?.data) return;

    if (stepData.data.complete) {
      router.replace(`/dashboard`);
    } else if (stepData.data.step !== 4) {
      router.replace(`/register/step-${stepData.data.step}`);
    }
  }, [loading, stepData, router]);

  // -------------------
  // Load face-api models
  // -------------------
  useEffect(() => {
    const loadModels = async () => {
      try {
        const MODEL_URL = "/models";
        await Promise.all([
          faceapi.nets.tinyFaceDetector.loadFromUri(MODEL_URL),
          faceapi.nets.faceLandmark68Net.loadFromUri(MODEL_URL),
        ]);
        setLoaded(true);
      } catch (error) {
        console.error("Failed to load face detection models:", error);
      }
    };
    loadModels();
  }, []);

  // -------------------
  // Start webcam with error handling
  // -------------------
  useEffect(() => {
    if (!loaded || !videoRef.current) return;

    const startCamera = async () => {
      try {
        // Request camera with specific constraints for mobile compatibility
        const constraints = {
          video: {
            facingMode: "user",
            width: { ideal: 640 },
            height: { ideal: 480 },
            frameRate: { ideal: 30 }
          }
        };

        const stream = await navigator.mediaDevices.getUserMedia(constraints);
        
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          setCameraError(null);
        }
      } catch (error: any) {
        console.error("Camera error:", error);
        setCameraError(
          error.name === 'NotAllowedError' 
            ? "Camera access denied. Please allow camera permissions."
            : error.name === 'NotFoundError'
            ? "No camera found on your device."
            : "Failed to access camera. Please check your device settings."
        );
      }
    };

    startCamera();

    // Cleanup function
    return () => {
      if (videoRef.current?.srcObject) {
        const stream = videoRef.current.srcObject as MediaStream;
        stream.getTracks().forEach(track => track.stop());
      }
    };
  }, [loaded]);

  // -------------------
  // Analyze video frames
  // -------------------
  useEffect(() => {
    if (!loaded || !videoRef.current || uploaded || capturedImage || cameraError) return;
    
    const interval = setInterval(analyzeFrame, 500);
    return () => clearInterval(interval);
  }, [loaded, uploaded, capturedImage, cameraError]);

  // -------------------
  // Early return loader
  // -------------------
  if (loading || !loaded || (stepData && stepData.data.step !== 4)) {
    return <PageLoader message="Loading face detection..." />;
  }

  // -------------------
  // Frame analysis logic
  // -------------------
  const resetTimer = () => {
    okSinceRef.current = null;
    setCountdown(3);
  };

  const analyzeFrame = async () => {
    if (!videoRef.current || !canvasRef.current || !videoRef.current.videoWidth) return;

    const video = videoRef.current;
    const canvas = canvasRef.current;

    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.drawImage(video, 0, 0);

    try {
      const detections = await faceapi
        .detectAllFaces(video, new faceapi.TinyFaceDetectorOptions({ 
          inputSize: 224, 
          scoreThreshold: 0.6 
        }))
        .withFaceLandmarks();

      if (detections.length === 0) {
        setStatus("NO_FACE");
        resetTimer();
        return;
      }

      if (detections.length > 1) {
        setStatus("MULTIPLE_FACES");
        resetTimer();
        return;
      }

      const face = detections[0];
      const box = face.detection.box;

      if (box.width < video.videoWidth * 0.25) {
        setStatus("FACE_TOO_SMALL");
        resetTimer();
        return;
      }

      const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);

      if (getBrightness(imageData) < 70) {
        setStatus("LOW_LIGHT");
        resetTimer();
        return;
      }

      if (getBlurScore(imageData) < 12) {
        setStatus("BLURRY");
        resetTimer();
        return;
      }

      setStatus("FACE_OK");

      if (!okSinceRef.current) {
        okSinceRef.current = Date.now();
        setCountdown(3);
      } else {
        const elapsed = Date.now() - okSinceRef.current;
        const remaining = Math.max(0, 3 - Math.floor(elapsed / 1000));
        setCountdown(remaining);

        if (elapsed >= 3000 && !capturedImage) {
          captureImage();
        }
      }
    } catch (error) {
      console.error("Face detection error:", error);
    }
  };

  const captureImage = () => {
    if (!canvasRef.current) return;
    
    const dataUrl = canvasRef.current.toDataURL("image/jpeg", 0.9);
    setCapturedImage(dataUrl);
    setStatus("CAPTURED");
    stopVideo();
  };

  const stopVideo = () => {
    if (videoRef.current?.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      stream.getTracks().forEach(track => track.stop());
    }
  };

  const handleUpload = async () => {
    if (!capturedImage) return;

    setUploading(true);
    setStatus("UPLOADING");

    const toast = new ToastShow();

    try {
      const blob = await (await fetch(capturedImage)).blob();
      const formData = new FormData();
      formData.append("image", blob, "face.jpg");

      const response = await api.post(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}/register/step-4`, 
        formData
      );

      if (!response.data.success) {
        throw new Error(response.data.message || "Upload failed");
      }

      setUploaded(true);
      setStatus("UPLOADED");
      toast.success("Face uploaded successfully!");

      // Navigate to next step after 2 seconds
      setTimeout(() => {
        router.push("/register/step-5");
      }, 2000);

    } catch (err) {
      setUploading(false);
      setStatus("CAPTURED");
      
      if (isAxiosError(err)) {
        toast.error(err.response?.data?.message || "Upload failed. Please try again.");
      } else {
        toast.error("Upload failed. Please try again.");
      }
      console.error(err);
    }
  };

  const retakePhoto = () => {
    setCapturedImage(null);
    setUploading(false);
    setStatus("LOOK_AT_CAMERA");
    resetTimer();
    startCamera();
  };

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { facingMode: "user" } 
      });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        setCameraError(null);
      }
    } catch (error) {
      console.error("Failed to restart camera:", error);
    }
  };

  // -------------------
  // Helper Functions
  // -------------------
  const getBrightness = (imageData: ImageData) => {
    let total = 0;
    for (let i = 0; i < imageData.data.length; i += 4) {
      total += 0.299 * imageData.data[i] + 0.587 * imageData.data[i + 1] + 0.114 * imageData.data[i + 2];
    }
    return total / (imageData.data.length / 4);
  };

  const getBlurScore = (imageData: ImageData) => {
    let mean = 0;
    const gray: number[] = [];
    for (let i = 0; i < imageData.data.length; i += 4) {
      const g = 0.299 * imageData.data[i] + 0.587 * imageData.data[i + 1] + 0.114 * imageData.data[i + 2];
      gray.push(g);
      mean += g;
    }
    mean /= gray.length;

    let variance = 0;
    for (const g of gray) variance += Math.pow(g - mean, 2);
    return variance / gray.length;
  };

  // -------------------
  // Status Configuration
  // -------------------
  const statusConfig = {
    LOOK_AT_CAMERA: { 
      message: "Look directly at the camera", 
      icon: <Camera className="w-6 h-6" />,
      color: "border-yellow-500",
      bgColor: "bg-yellow-50",
      textColor: "text-yellow-700"
    },
    NO_FACE: { 
      message: "No face detected", 
      icon: <User className="w-6 h-6" />,
      color: "border-red-500",
      bgColor: "bg-red-50",
      textColor: "text-red-700"
    },
    LOW_LIGHT: { 
      message: "Low lighting - move to brighter area", 
      icon: <Zap className="w-6 h-6" />,
      color: "border-amber-500",
      bgColor: "bg-amber-50",
      textColor: "text-amber-700"
    },
    BLURRY: { 
      message: "Image is blurry - hold still", 
      icon: <AlertCircle className="w-6 h-6" />,
      color: "border-orange-500",
      bgColor: "bg-orange-50",
      textColor: "text-orange-700"
    },
    FACE_TOO_SMALL: { 
      message: "Move closer to the camera", 
      icon: <AlertCircle className="w-6 h-6" />,
      color: "border-blue-500",
      bgColor: "bg-blue-50",
      textColor: "text-blue-700"
    },
    MULTIPLE_FACES: { 
      message: "Only one person should be in frame", 
      icon: <XCircle className="w-6 h-6" />,
      color: "border-purple-500",
      bgColor: "bg-purple-50",
      textColor: "text-purple-700"
    },
    FACE_OK: { 
      message: `Perfect! Capturing in ${countdown}...`, 
      icon: <CheckCircle className="w-6 h-6" />,
      color: "border-green-500",
      bgColor: "bg-green-50",
      textColor: "text-green-700"
    },
    CAPTURED: { 
      message: "Face captured successfully!", 
      icon: <CheckCircle className="w-6 h-6" />,
      color: "border-green-500",
      bgColor: "bg-green-50",
      textColor: "text-green-700"
    },
    UPLOADING: { 
      message: "Uploading your photo...", 
      icon: <Camera className="w-6 h-6 animate-pulse" />,
      color: "border-blue-500",
      bgColor: "bg-blue-50",
      textColor: "text-blue-700"
    },
    UPLOADED: { 
      message: "Upload successful! Redirecting...", 
      icon: <CheckCircle className="w-6 h-6" />,
      color: "border-green-500",
      bgColor: "bg-green-50",
      textColor: "text-green-700"
    }
  };

  const currentStatus = statusConfig[status];

  // -------------------
  // JSX
  // -------------------
  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-gray-100 flex flex-col items-center justify-center p-4">
      <ToastContainer />
      
      <div className="w-full max-w-4xl">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Face Verification</h1>
          <p className="text-gray-600">
            We need to verify your identity with a clear photo of your face
          </p>
        </div>

        {/* Main Content */}
        <div className="flex flex-col lg:flex-row gap-8 items-center justify-center">
          {/* Camera Preview Area */}
          <div className="flex-1 max-w-xl">
            <div className="relative">
              {/* Circular Camera View */}
              <div className="relative w-80 h-80 mx-auto">
                {/* Circular Border */}
                <div className={`absolute inset-0 rounded-full border-4 ${currentStatus.color} transition-all duration-300`}></div>
                
                {/* Camera Feed or Captured Image */}
                <div className="absolute inset-4 rounded-full overflow-hidden bg-black">
                  {!capturedImage ? (
                    <>
                      <video
                        ref={videoRef}
                        autoPlay
                        muted
                        playsInline
                        className="w-full h-full object-cover"
                      />
                      {/* Overlay grid for alignment */}
                      <div className="absolute inset-0 opacity-20">
                        <div className="absolute top-1/4 left-1/4 w-1/2 h-1/2 border-2 border-white rounded-full"></div>
                        <div className="absolute top-1/2 left-1/2 w-2 h-2 bg-white rounded-full transform -translate-x-1/2 -translate-y-1/2"></div>
                      </div>
                    </>
                  ) : (
                    <img
                      src={capturedImage}
                      alt="Captured face"
                      className="w-full h-full object-cover"
                    />
                  )}
                </div>

                {/* Countdown Indicator */}
                {status === "FACE_OK" && (
                  <div className="absolute -top-4 -right-4 w-16 h-16 rounded-full bg-green-500 flex items-center justify-center">
                    <span className="text-white text-2xl font-bold">{countdown}</span>
                  </div>
                )}
              </div>

              {/* Status Message */}
              <div className={`mt-8 p-4 rounded-lg ${currentStatus.bgColor} ${currentStatus.textColor} transition-all duration-300`}>
                <div className="flex items-center justify-center gap-3">
                  {currentStatus.icon}
                  <p className="text-lg font-semibold">{currentStatus.message}</p>
                </div>
              </div>

              {/* Camera Error Message */}
              {cameraError && (
                <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-lg">
                  <p className="text-red-700 font-medium">{cameraError}</p>
                  <button
                    onClick={startCamera}
                    className="mt-2 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition"
                  >
                    Try Again
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Instructions Panel */}
          <div className="flex-1 max-w-md">
            <div className="bg-white rounded-2xl shadow-lg p-6">
              <h2 className="text-xl font-bold text-gray-900 mb-6">Instructions</h2>
              
              <div className="space-y-4">
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0">
                    <span className="text-blue-600 font-bold">1</span>
                  </div>
                  <p className="text-gray-700">Ensure good lighting - avoid shadows on your face</p>
                </div>
                
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0">
                    <span className="text-blue-600 font-bold">2</span>
                  </div>
                  <p className="text-gray-700">Position your face within the circle</p>
                </div>
                
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0">
                    <span className="text-blue-600 font-bold">3</span>
                  </div>
                  <p className="text-gray-700">Look directly at the camera and hold still</p>
                </div>
                
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0">
                    <span className="text-blue-600 font-bold">4</span>
                  </div>
                  <p className="text-gray-700">The photo will be taken automatically in 3 seconds</p>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="mt-8 space-y-4">
                {capturedImage && !uploaded && (
                  <>
                    <button
                      onClick={handleUpload}
                      disabled={uploading}
                      className={`w-full py-3 px-6 rounded-lg font-semibold transition ${
                        uploading
                          ? "bg-blue-500 cursor-not-allowed"
                          : "bg-green-600 hover:bg-green-700"
                      } text-white`}
                    >
                      {uploading ? (
                        <span className="flex items-center justify-center gap-2">
                          <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                          Uploading...
                        </span>
                      ) : (
                        "✓ Confirm & Upload"
                      )}
                    </button>
                    
                    <button
                      onClick={retakePhoto}
                      disabled={uploading}
                      className="w-full py-3 px-6 rounded-lg font-semibold bg-gray-200 text-gray-800 hover:bg-gray-300 transition disabled:opacity-50"
                    >
                      ↻ Retake Photo
                    </button>
                  </>
                )}
              </div>

              {/* Status Indicators */}
              <div className="mt-8 pt-6 border-t border-gray-200">
                <h3 className="text-sm font-semibold text-gray-700 mb-3">Requirements</h3>
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <div className={`w-3 h-3 rounded-full ${status === "NO_FACE" ? "bg-red-500" : "bg-green-500"}`}></div>
                    <span className="text-sm text-gray-600">Face detected</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className={`w-3 h-3 rounded-full ${status === "LOW_LIGHT" ? "bg-red-500" : "bg-green-500"}`}></div>
                    <span className="text-sm text-gray-600">Good lighting</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className={`w-3 h-3 rounded-full ${status === "BLURRY" ? "bg-red-500" : "bg-green-500"}`}></div>
                    <span className="text-sm text-gray-600">Clear image</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className={`w-3 h-3 rounded-full ${status === "MULTIPLE_FACES" ? "bg-red-500" : "bg-green-500"}`}></div>
                    <span className="text-sm text-gray-600">Single person</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Hidden Canvas */}
        <canvas ref={canvasRef} className="hidden" />

        {/* Footer Note */}
        <div className="mt-8 text-center text-sm text-gray-500">
          <p>Your photo is used only for identity verification and is stored securely.</p>
          <p className="mt-1">Make sure your entire face is visible and clearly recognizable.</p>
        </div>
      </div>
    </div>
  );
};

export default FaceScan;