"use client";
import React, { useState, useRef, useEffect } from "react";
import { CheckCircle, Mail, Shield, ArrowLeft } from "lucide-react";
import axios, { AxiosError, isAxiosError } from "axios";
import { ToastContainer } from "react-toastify";
import { ToastShow } from "@/utils/toast";
import { PageLoader } from "@/components/loader";

const VerifyOtpPage: React.FC = () => {
  const [otp, setOtp] = useState<string[]>(["", "", "", "", "", ""]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [loading, setLoading] = useState(true);

  const [error, setError] = useState<string>("");
  const [email, setEmail] = useState<string>("");
  const [id, setId] = useState<Number>(0);
  const inputRefs = useRef<Array<HTMLInputElement | null>>([]);

  useEffect(() => {
    const session = sessionStorage.getItem("verifyEmailSession");

    if (!session) {
      window.location.href = "/login";
      return;
    }

    const { email, id, expiresAt } = JSON.parse(session);

    if (Date.now() > expiresAt) {
      sessionStorage.removeItem("verifyEmailSession");
      window.location.href = "/login";
      return;
    }

    setEmail(email);
    setId(id);

    setLoading(false);
  }, []);

  const handleChange = (index: number, value: string): void => {
    if (!/^\d*$/.test(value)) return;

    const newOtp = [...otp];
    newOtp[index] = value.slice(-1);
    setOtp(newOtp);
    setError("");

    if (value && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (
    index: number,
    e: React.KeyboardEvent<HTMLInputElement>
  ): void => {
    if (e.key === "Backspace" && !otp[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>): void => {
    e.preventDefault();
    const pastedData = e.clipboardData.getData("text").slice(0, 6);
    if (!/^\d+$/.test(pastedData)) return;

    const newOtp = [...otp];
    pastedData.split("").forEach((char, index) => {
      if (index < 6) newOtp[index] = char;
    });
    setOtp(newOtp);

    const nextEmptyIndex = newOtp.findIndex((val) => !val);
    if (nextEmptyIndex !== -1) {
      inputRefs.current[nextEmptyIndex]?.focus();
    } else {
      inputRefs.current[5]?.focus();
    }
  };

  const handleSubmit = async (): Promise<void> => {
    const code = otp.join("").toString();

    if (code.length !== 6) {
      setError("Please enter all 6 digits");
      return;
    }

    if (!email || !id) {
      setError("Missing email or ID parameter");
      return;
    }

    setIsLoading(true);
    setError("");

    try {
      const response = await axios.post(
        `api/auth/verify-email`,
        {
          code,
          email,
          id,
        },
        {
          withCredentials: true, 
        }
      );

      if (!response.data.success) throw new Error("Verification failed");
      console.log(response.data);

      new ToastShow().success(
        response.data?.message || "Verifycation successful!"
      );
      const ONE_HOUR = 60 * 60; 
      console.log(response.data);

      document.cookie = `dat=${response.data.data.access_token}; max-age=${ONE_HOUR}; path=/; SameSite=Strict`;
      window.location.href = `/register/step-1`;
      setOtp(["", "", "", "", "", ""]);
    } catch (err) {
      if (isAxiosError(err)) {
        new ToastShow().error(
          err.response?.data?.message ||
            "Verification failed. Please try again."
        );
        setError(
          err.response?.data?.message ||
            "Verification failed. Please try again."
        );
      } else {
        new ToastShow().error("Verification failed. Please try again.");
        setError("Verification failed. Please try again.");
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleResend = async (): Promise<void> => {
    setIsLoading(true);
    try {
      const response = await axios.post(`api/auth/resend-verification`, {
        email,
        id,
      });
      new ToastShow().success(response.data.message || "OTP Send successful!");
      setOtp(["", "", "", "", "", ""]);
    } catch (err) {
      if (isAxiosError(err)) {
        new ToastShow().error(
          err.response?.data?.message || "Resend failed. Please try again."
        );
        setError(
          err.response?.data?.message || "Resend failed. Please try again."
        );
      } else {
        new ToastShow().error("Resend failed. Please try again.");
        setError("Resend failed. Please try again.");
      }
      //   setError('Failed to resend code. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };
  if (loading) {
    return <PageLoader message="Checking Pgae Access" />;
  }

  return (
    <div className="relative min-h-screen overflow-hidden bg-gradient-to-br from-red-700 via-red-600 to-red-800">
      <ToastContainer />
      {/* Animated Background */}
      <div className="absolute inset-0 overflow-hidden">
        {/* Floating circles */}
        <div className="absolute top-20 left-10 w-64 h-64 bg-white rounded-full mix-blend-overlay filter blur-3xl opacity-10 animate-float"></div>
        <div className="absolute bottom-20 right-10 w-80 h-80 bg-red-300 rounded-full mix-blend-overlay filter blur-3xl opacity-10 animate-float-delayed"></div>
        <div className="absolute top-1/2 left-1/2 w-96 h-96 bg-white rounded-full mix-blend-overlay filter blur-3xl opacity-5 animate-pulse-slow"></div>

        {/* Animated road lines */}
        <div className="absolute left-[15%] w-2 h-full opacity-30">
          {[...Array(6)].map((_, i) => (
            <div
              key={`line1-${i}`}
              className="absolute left-0 w-2 bg-white rounded animate-road-line"
              style={{
                height: "60px",
                top: `-60px`,
                animationDelay: `${i * 0.5}s`,
              }}
            ></div>
          ))}
        </div>
        <div className="absolute right-[15%] w-2 h-full opacity-30">
          {[...Array(6)].map((_, i) => (
            <div
              key={`line2-${i}`}
              className="absolute left-0 w-2 bg-white rounded animate-road-line"
              style={{
                height: "60px",
                top: `-60px`,
                animationDelay: `${i * 0.5}s`,
              }}
            ></div>
          ))}
        </div>

        {/* Envelope animation */}
        <div className="absolute top-10 right-20 animate-bounce-slow opacity-20">
          <Mail className="w-16 h-16 text-white" />
        </div>
        <div
          className="absolute bottom-32 left-20 animate-bounce-slow opacity-20"
          style={{ animationDelay: "1s" }}
        >
          <Shield className="w-20 h-20 text-white" />
        </div>
      </div>

      {/* Main Content */}
      <div className="relative z-10 min-h-screen flex items-center justify-center p-4">
        <div className="w-full max-w-lg">
          {/* Back Button */}
          <button
            className="flex items-center gap-2 text-white/90 hover:text-white mb-6 font-medium transition-colors group"
            onClick={() => window.history.back()}
          >
            <ArrowLeft className="w-5 h-5 group-hover:-translate-x-1 transition-transform" />
            Back to Sign Up
          </button>

          {/* Verification Card */}
          <div className="bg-white/95 backdrop-blur-xl rounded-3xl shadow-2xl p-8 md:p-12 border-2 border-white/30">
            {/* Header */}
            <div className="text-center mb-8">
              <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-br from-red-500 to-red-600 rounded-full mb-6 shadow-lg animate-pulse-slow">
                <Mail className="w-10 h-10 text-white" />
              </div>
              <h1 className="text-3xl font-bold text-gray-900 mb-3 tracking-tight">
                Verify Your Email
              </h1>
              <p className="text-gray-600 font-medium mb-2">
                We've sent a 6-digit code to
              </p>
              {email ? (
                <p className="text-red-600 font-bold text-lg">{email}</p>
              ) : (
                <div className="flex flex-col gap-2 w-full items-center justify-center">
                  <div className="h-4 w-48 bg-gray-300 rounded animate-pulse" />
                </div>
              )}
            </div>

            {/* OTP Input */}
            <div className="mb-6">
              <div className="flex gap-3 justify-center mb-4">
                {otp.map((digit, index) => (
                  <input
                    key={index}
                    ref={(el) => {
                      inputRefs.current[index] = el;
                    }}
                    type="text"
                    inputMode="numeric"
                    maxLength={1}
                    value={digit}
                    onChange={(e) => handleChange(index, e.target.value)}
                    onKeyDown={(e) => handleKeyDown(index, e)}
                    onPaste={index === 0 ? handlePaste : undefined}
                    className={`w-14 h-16 md:w-16 md:h-20 text-center text-2xl md:text-3xl font-bold border-3 rounded-xl transition-all duration-200 ${
                      error
                        ? "border-red-400 bg-red-50 text-red-600"
                        : digit
                        ? "border-red-500 bg-red-50 text-red-700 shadow-lg scale-105"
                        : "border-gray-300 bg-white text-gray-900 hover:border-red-300 focus:border-red-500"
                    } focus:outline-none focus:ring-4 focus:ring-red-200`}
                  />
                ))}
              </div>

              {error && (
                <div className="bg-red-50 border-2 border-red-200 rounded-xl p-4 mb-4 animate-shake">
                  <p className="text-red-600 text-sm font-semibold flex items-center justify-center gap-2">
                    <span className="text-xl">⚠️</span>
                    {error}
                  </p>
                </div>
              )}

              {/* Timer & Resend */}
              <div className="text-center">
                <p className="text-sm text-gray-600 mb-3">
                  Didn't receive the code?
                </p>
                <button
                  onClick={handleResend}
                  disabled={isLoading}
                  className="text-red-600 cursor-pointer  hover:text-red-700 font-bold text-sm underline underline-offset-2 disabled:opacity-50 transition-colors"
                >
                  Resend Code
                </button>
              </div>
            </div>

            {/* Verify Button */}
            <button
              onClick={handleSubmit}
              disabled={isLoading || otp.some((d) => !d)}
              className="w-full bg-gradient-to-r from-red-600 via-red-700 to-red-800 hover:from-red-700 hover:via-red-800 hover:to-red-900 text-white font-bold py-4 px-6 rounded-xl shadow-xl hover:shadow-2xl transform hover:scale-[1.02] active:scale-[0.98] transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none flex items-center justify-center gap-2 mb-6"
            >
              {isLoading ? (
                <>
                  <svg
                    className="animate-spin h-6 w-6 text-white"
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                  >
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                    ></circle>
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                    ></path>
                  </svg>
                  Verifying...
                </>
              ) : (
                <>
                  <CheckCircle className="w-6 h-6" />
                  Verify Email
                </>
              )}
            </button>

            {/* Security Notice */}
            <div className="bg-gray-50 rounded-xl p-4 border border-gray-200">
              <div className="flex items-start gap-3">
                <Shield className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
                <p className="text-xs text-gray-600 leading-relaxed">
                  For your security, this code will expire in 10 minutes. Never
                  share this code with anyone.
                </p>
              </div>
            </div>
          </div>

          {/* Footer Text */}
          <p className="text-center text-white/90 text-sm mt-6 drop-shadow-lg font-medium">
            🔒 Secure verification powered by Drive Defensively Texas
          </p>
        </div>
      </div>

      <style>{`
        @keyframes float {
          0%, 100% {
            transform: translateY(0px) scale(1);
          }
          50% {
            transform: translateY(-30px) scale(1.1);
          }
        }

        @keyframes float-delayed {
          0%, 100% {
            transform: translateY(0px) scale(1);
          }
          50% {
            transform: translateY(-40px) scale(1.15);
          }
        }

        @keyframes road-line {
          0% {
            transform: translateY(-60px);
            opacity: 0;
          }
          10% {
            opacity: 1;
          }
          90% {
            opacity: 1;
          }
          100% {
            transform: translateY(100vh);
            opacity: 0;
          }
        }

        @keyframes bounce-slow {
          0%, 100% {
            transform: translateY(0);
          }
          50% {
            transform: translateY(-20px);
          }
        }

        @keyframes pulse-slow {
          0%, 100% {
            opacity: 0.05;
            transform: scale(1);
          }
          50% {
            opacity: 0.15;
            transform: scale(1.05);
          }
        }

        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          25% { transform: translateX(-8px); }
          75% { transform: translateX(8px); }
        }

        .animate-float {
          animation: float 8s ease-in-out infinite;
        }

        .animate-float-delayed {
          animation: float-delayed 10s ease-in-out infinite;
        }

        .animate-road-line {
          animation: road-line 3s linear infinite;
        }

        .animate-bounce-slow {
          animation: bounce-slow 4s ease-in-out infinite;
        }

        .animate-pulse-slow {
          animation: pulse-slow 4s ease-in-out infinite;
        }

        .animate-shake {
          animation: shake 0.4s ease-in-out;
        }
      `}</style>
    </div>
  );
};

export default VerifyOtpPage;
