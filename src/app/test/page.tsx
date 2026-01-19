"use client";

import { useEffect, useRef, useState } from "react";
import * as faceapi from "face-api.js";
import api from "@/utils/axios";

export default function FaceVerifyPage() {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [modelsLoaded, setModelsLoaded] = useState(false);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<string>("");

  // 👇 profile image URL (from DB / backend)
  const PROFILE_IMAGE_URL = "http://localhost:4000/public/905cea64-720a-41ee-8391-026942ce197a.jpg";

  // ---------------- LOAD MODELS ----------------
  useEffect(() => {
    const loadModels = async () => {
      const MODEL_URL = "/models";

      await Promise.all([
        faceapi.nets.ssdMobilenetv1.loadFromUri(MODEL_URL),
        faceapi.nets.faceLandmark68Net.loadFromUri(MODEL_URL),
        faceapi.nets.faceRecognitionNet.loadFromUri(MODEL_URL),
      ]);

      setModelsLoaded(true);
    };

    loadModels();
  }, []);

  // ---------------- START CAMERA ----------------
  const startCamera = async () => {
    if (!videoRef.current) return;

    const stream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: "user" },
    });

    videoRef.current.srcObject = stream;
  };

  // ---------------- GET DESCRIPTOR FROM IMAGE URL ----------------
  const getDescriptorFromImage = async (imageUrl: string) => {
    const img = await faceapi.fetchImage(imageUrl);

    const detection = await faceapi
      .detectSingleFace(img)
      .withFaceLandmarks()
      .withFaceDescriptor();

    if (!detection) {
      throw new Error("No face detected in profile image");
    }

    return detection.descriptor;
  };

  // ---------------- GET DESCRIPTOR FROM LIVE CAMERA ----------------
  const getDescriptorFromVideo = async () => {
    if (!videoRef.current) throw new Error("Camera not ready");

    const detection = await faceapi
      .detectSingleFace(videoRef.current)
      .withFaceLandmarks()
      .withFaceDescriptor();

    if (!detection) {
      throw new Error("No face detected from camera");
    }

    return detection.descriptor;
  };
const sendImageToBackend = async (blob: Blob) => {
  const formData = new FormData();
  formData.append("image", blob, "face.jpg"); // filename is optional

  const response = await api.post(`${process.env.NEXT_PUBLIC_BACKEND_URL}/face/face-success`, formData
  );

  return response.data;
};
const captureImageFromVideo = (): Blob => {
  if (!videoRef.current) throw new Error("Camera not ready");

  const video = videoRef.current;
  const canvas = document.createElement("canvas");
  canvas.width = video.videoWidth;
  canvas.height = video.videoHeight;

  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Could not get canvas context");

  ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

  // Convert canvas to blob
  return new Promise<Blob>((resolve) => {
    canvas.toBlob((blob) => {
      if (!blob) throw new Error("Could not convert image to blob");
      resolve(blob);
    }, "image/jpeg");
  });
};

  // ---------------- VERIFY FACE ----------------
 const handleVerify = async () => {
  try {
    setLoading(true);
    setResult("");

    const profileDescriptor = await getDescriptorFromImage(PROFILE_IMAGE_URL);
    const liveDescriptor = await getDescriptorFromVideo();

    const distance = faceapi.euclideanDistance(profileDescriptor, liveDescriptor);
    console.log("Face Distance:", distance);

    if (distance < 0.45) {
      setResult("✅ Face Verified Successfully");

      // Capture the image from video
      const blob = await captureImageFromVideo();

      // Send image to backend
      const res = await sendImageToBackend(blob);
      console.log("Backend response:", res);

    } else {
      setResult("❌ Face Not Matched");
    }
  } catch (err: any) {
    setResult(err.message);
  } finally {
    setLoading(false);
  }
};

  // ---------------- UI ----------------
  return (
    <div className="min-h-screen flex flex-col items-center justify-center gap-4 p-6">
      <h1 className="text-2xl font-bold">Face Verification</h1>

      {!modelsLoaded && <p>Loading face models...</p>}

      {modelsLoaded && (
        <>
          <video
            ref={videoRef}
            autoPlay
            muted
            width={350}
            height={260}
            className="rounded-lg border"
          />

          <div className="flex gap-3">
            <button
              onClick={startCamera}
              className="px-4 py-2 bg-blue-600 text-white rounded"
            >
              Start Camera
            </button>

            <button
              onClick={handleVerify}
              disabled={loading}
              className="px-4 py-2 bg-green-600 text-white rounded"
            >
              {loading ? "Verifying..." : "Verify Face"}
            </button>
          </div>

          {result && <p className="mt-3 text-lg font-semibold">{result}</p>}
        </>
      )}
    </div>
  );
}
