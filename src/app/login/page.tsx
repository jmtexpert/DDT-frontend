"use client";
import { useState } from "react";
import type { MouseEvent } from "react";
import { Eye, EyeOff, Mail, Lock, CheckCircle } from "lucide-react";
import Image from "next/image";
import { ToastContainer } from "react-toastify";
import axios, { isAxiosError } from "axios";
import { ToastShow } from "@/utils/toast";
import Link from "next/link";

type FormFields = "email" | "password";

interface FormData {
  email: string;
  password: string;
}

interface Errors {
  email?: string;
  password?: string;
}

const SigninPage = () => {
  const [showPassword, setShowPassword] = useState<boolean>(false);
  const [formData, setFormData] = useState<FormData>({
    email: "",
    password: "",
  });
  const [errors, setErrors] = useState<Errors>({});
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const validateEmail = (email: string) => {
    const emailRegex = /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i;
    if (!email) return "Email is required";
    if (!emailRegex.test(email)) return "Invalid email address";
    return "";
  };

  const validatePassword = (password: string) => {
    if (!password) return "Password is required";
    if (password.length < 8) return "Password must be at least 8 characters";
    if (!/(?=.*[a-z])/.test(password))
      return "Password must include lowercase letter";
    if (!/(?=.*[A-Z])/.test(password))
      return "Password must include uppercase letter";
    if (!/(?=.*\d)/.test(password)) return "Password must include a number";
    if (!/(?=.*[@$!%*?&])/.test(password))
      return "Password must include special character (@$!%*?&)";
    return "";
  };

  const handleSubmit = async (
    e: MouseEvent<HTMLButtonElement>
  ): Promise<void> => {
    e.preventDefault();

    const emailError = validateEmail(formData.email);
    const passwordError = validatePassword(formData.password);

    if (emailError || passwordError) {
      setErrors({ email: emailError, password: passwordError });
      return;
    }

    setErrors({});
    setIsLoading(true);

    try {
      const response = await axios.post(
        `api/auth/signin`,
        {
          email: formData.email,
          password: formData.password,
        },{
          withCredentials:true
        }
      );

      if (!response.data.success) throw new Error("Login failed");
      console.log(response.data);

      if (!response.data.data.isVerified) {
        new ToastShow().warn(response.data.message || "Login successful!");
        const EXPIRY_TIME = 30 * 60 * 1000; // 30 minutes

        const sessionData = {
          email: response.data.data.email,
          id: response.data.data.id,
          expiresAt: Date.now() + EXPIRY_TIME,
        };

        sessionStorage.setItem(
          "verifyEmailSession",
          JSON.stringify(sessionData)
        );

        window.location.href = `/verify-email`;

        setFormData({ email: "", password: "" });
      } else {
        new ToastShow().success(response.data.message || "Login successful!");
        const ONE_HOUR = 60 * 60; // seconds
        console.log(response.data.data.access_token);

        document.cookie = `dat=${response.data.data.access_token}; max-age=${ONE_HOUR}; path=/; SameSite=Strict`;
        window.location.href = `/register/step-1`;
        setFormData({ email: "", password: "" });
      }
    } catch (error) {
      if (isAxiosError(error)) {
        new ToastShow().error(
          error.response?.data?.message || "Login failed. Please try again."
        );
      } else {
        // new ToastShow().error("Login failed. Please try again.");
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleChange = (field: FormFields, value: string): void => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: "" }));
    }
  };

  return (
    <div className="relative min-h-screen overflow-hidden bg-gradient-to-b from-red-700 via-red-600 to-red-800">
      <ToastContainer />
      {/* Animated Road Background */}
      <div className="absolute inset-0 overflow-hidden">
        {/* Road surface */}
        <div className="absolute inset-0 bg-gray-800 opacity-20"></div>

        {/* Center road lines */}
        <div className="absolute left-1/2 transform -translate-x-1/2 w-3 h-full">
          {[...Array(8)].map((_, i) => (
            <div
              key={`center-${i}`}
              className="absolute left-0 w-3 bg-yellow-300 rounded-full animate-road-dash"
              style={{
                height: "60px",
                top: `-60px`,
                animationDelay: `${i * 0.4}s`,
              }}
            ></div>
          ))}
        </div>

        {/* Side road lines - left */}
        <div className="absolute left-[20%] w-2 h-full opacity-50">
          {[...Array(6)].map((_, i) => (
            <div
              key={`left-${i}`}
              className="absolute left-0 w-2 bg-white animate-road-dash"
              style={{
                height: "80px",
                top: `-80px`,
                animationDelay: `${i * 0.5}s`,
              }}
            ></div>
          ))}
        </div>

        {/* Side road lines - right */}
        <div className="absolute right-[20%] w-2 h-full opacity-50">
          {[...Array(6)].map((_, i) => (
            <div
              key={`right-${i}`}
              className="absolute left-0 w-2 bg-white animate-road-dash"
              style={{
                height: "80px",
                top: `-80px`,
                animationDelay: `${i * 0.5}s`,
              }}
            ></div>
          ))}
        </div>

        {/* Animated Cars */}
        <div
          className="absolute left-[25%] top-0 animate-car-drive"
          style={{ animationDelay: "0s" }}
        >
          <svg className="w-16 h-32" viewBox="0 0 100 200" fill="none">
            {/* Car body */}
            <rect
              x="20"
              y="80"
              width="60"
              height="90"
              rx="8"
              fill="#EF4444"
              stroke="#DC2626"
              strokeWidth="2"
            />
            {/* Car roof */}
            <rect x="25" y="60" width="50" height="30" rx="6" fill="#DC2626" />
            {/* Windshield */}
            <rect
              x="28"
              y="65"
              width="44"
              height="20"
              rx="4"
              fill="#93C5FD"
              opacity="0.7"
            />
            {/* Wheels */}
            <circle
              cx="30"
              cy="165"
              r="12"
              fill="#1F2937"
              stroke="#000"
              strokeWidth="2"
            />
            <circle
              cx="70"
              cy="165"
              r="12"
              fill="#1F2937"
              stroke="#000"
              strokeWidth="2"
            />
            {/* Headlights */}
            <circle cx="30" cy="175" r="4" fill="#FCD34D" />
            <circle cx="70" cy="175" r="4" fill="#FCD34D" />
          </svg>
        </div>

        <div
          className="absolute right-[28%] top-0 animate-car-drive"
          style={{ animationDelay: "2s" }}
        >
          <svg className="w-14 h-28" viewBox="0 0 100 200" fill="none">
            <rect
              x="20"
              y="80"
              width="60"
              height="90"
              rx="8"
              fill="#3B82F6"
              stroke="#2563EB"
              strokeWidth="2"
            />
            <rect x="25" y="60" width="50" height="30" rx="6" fill="#2563EB" />
            <rect
              x="28"
              y="65"
              width="44"
              height="20"
              rx="4"
              fill="#93C5FD"
              opacity="0.7"
            />
            <circle
              cx="30"
              cy="165"
              r="12"
              fill="#1F2937"
              stroke="#000"
              strokeWidth="2"
            />
            <circle
              cx="70"
              cy="165"
              r="12"
              fill="#1F2937"
              stroke="#000"
              strokeWidth="2"
            />
            <circle cx="30" cy="175" r="4" fill="#FCD34D" />
            <circle cx="70" cy="175" r="4" fill="#FCD34D" />
          </svg>
        </div>

        <div
          className="absolute left-[72%] top-0 animate-car-drive-slow"
          style={{ animationDelay: "4s" }}
        >
          <svg className="w-14 h-28" viewBox="0 0 100 200" fill="none">
            <rect
              x="20"
              y="80"
              width="60"
              height="90"
              rx="8"
              fill="#FBBF24"
              stroke="#F59E0B"
              strokeWidth="2"
            />
            <rect x="25" y="60" width="50" height="30" rx="6" fill="#F59E0B" />
            <rect
              x="28"
              y="65"
              width="44"
              height="20"
              rx="4"
              fill="#93C5FD"
              opacity="0.7"
            />
            <circle
              cx="30"
              cy="165"
              r="12"
              fill="#1F2937"
              stroke="#000"
              strokeWidth="2"
            />
            <circle
              cx="70"
              cy="165"
              r="12"
              fill="#1F2937"
              stroke="#000"
              strokeWidth="2"
            />
            <circle cx="30" cy="175" r="4" fill="#FCD34D" />
            <circle cx="70" cy="175" r="4" fill="#FCD34D" />
          </svg>
        </div>

        {/* Glowing effects */}
        <div className="absolute top-0 left-0 w-full h-64 bg-gradient-to-b from-white/5 to-transparent"></div>
        <div className="absolute bottom-0 left-0 w-full h-64 bg-gradient-to-t from-black/20 to-transparent"></div>
      </div>

      {/* Signup Card */}
      <div className="relative z-10 min-h-screen flex items-center justify-center p-4">
        <div className="w-full max-w-md">
          <div className="bg-white/95 backdrop-blur-xl rounded-3xl shadow-2xl p-8 md:p-10 border-2 border-white/30">
            {/* Header */}
            <div className="text-center mb-8">
              <div className="inline-block p-4 ">
                <Image
                  src={"/front-logo.webp"}
                  alt="logo"
                  width={64}
                  height={64}
                />
              </div>
              <h1 className="text-3xl font-bold text-gray-900 mb-2 tracking-tight">
                Drive Defensively Texas
              </h1>
              <p className="text-gray-600 font-medium">
                Start your journey to safer driving
              </p>
            </div>

            {/* Form */}
            <div className="space-y-6">
              {/* Email Field */}
              <div>
                <label
                  htmlFor="email"
                  className="block text-sm font-semibold text-gray-700 mb-2"
                >
                  Email Address
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <Mail className="h-5 w-5 text-gray-400" />
                  </div>
                  <input
                    id="email"
                    type="email"
                    value={formData.email}
                    onChange={(e) => handleChange("email", e.target.value)}
                    className={`w-full pl-12 pr-4 py-3.5 border-2 rounded-xl focus:ring-2 focus:ring-red-500 focus:border-transparent transition-all font-medium ${
                      errors.email
                        ? "border-red-300 bg-red-50"
                        : "border-gray-200 bg-white hover:border-gray-300"
                    }`}
                    placeholder="you@example.com"
                  />
                </div>
                {errors.email && (
                  <p className="mt-2 text-sm text-red-600 flex items-center gap-1 font-medium">
                    <span className="text-lg">⚠</span> {errors.email}
                  </p>
                )}
              </div>

              {/* Password Field */}
              <div>
                <label
                  htmlFor="password"
                  className="block text-sm font-semibold text-gray-700 mb-2"
                >
                  Password
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <Lock className="h-5 w-5 text-gray-400" />
                  </div>
                  <input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    value={formData.password}
                    onChange={(e) => handleChange("password", e.target.value)}
                    className={`w-full pl-12 pr-12 py-3.5 border-2 rounded-xl focus:ring-2 focus:ring-red-500 focus:border-transparent transition-all font-medium ${
                      errors.password
                        ? "border-red-300 bg-red-50"
                        : "border-gray-200 bg-white hover:border-gray-300"
                    }`}
                    placeholder="••••••••"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 right-0 pr-4 flex items-center text-gray-400 hover:text-gray-600 transition-colors"
                  >
                    {showPassword ? (
                      <EyeOff className="h-5 w-5" />
                    ) : (
                      <Eye className="h-5 w-5" />
                    )}
                  </button>
                </div>
                {errors.password && (
                  <p className="mt-2 text-sm text-red-600 flex items-center gap-1 font-medium">
                    <span className="text-lg">⚠</span> {errors.password}
                  </p>
                )}
              </div>

              {/* Submit Button */}
              <button
                onClick={handleSubmit}
                disabled={isLoading}
                className="w-full cursor-pointer bg-gradient-to-r from-red-600 via-red-700 to-red-800 hover:from-red-700 hover:via-red-800 hover:to-red-900 text-white font-bold py-4 px-6 rounded-xl shadow-xl hover:shadow-2xl transform hover:scale-[1.02] active:scale-[0.98] transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none flex items-center justify-center gap-2"
              >
                {isLoading ? (
                  <>
                    <svg
                      className="animate-spin h-5 w-5 text-white"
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
                    Logging Account...
                  </>
                ) : (
                  <>
                    <CheckCircle className="h-5 w-5" />
                    Login In Now
                  </>
                )}
              </button>
            </div>

            {/* Footer */}
            <div className="mt-6 text-center">
              <p className="text-sm text-gray-600">
                Forgot your password?{" "}
                <Link
                  href={'/forget-password'}
                  className="font-bold text-red-600 hover:text-red-700 transition-colors underline decoration-2 underline-offset-2"
                >
                  Reset it here
                </Link>
              </p>
            </div>
          </div>

          {/* Bottom Text */}
          <div className="text-center mt-6 space-y-2">
            <p className="text-white text-sm font-semibold drop-shadow-lg">
              ✓ Approved by the Texas Department of Licensing and Regulation
            </p>
            <p className="text-white/80 text-xs drop-shadow">
              Drive safe. Drive smart. Drive defensively.
            </p>
          </div>
        </div>
      </div>

      <style>{`
        @keyframes road-dash {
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
        
        @keyframes car-drive {
          0% {
            transform: translateY(-200px);
            opacity: 0;
          }
          5% {
            opacity: 1;
          }
          95% {
            opacity: 1;
          }
          100% {
            transform: translateY(100vh);
            opacity: 0;
          }
        }

        @keyframes car-drive-slow {
          0% {
            transform: translateY(-200px);
            opacity: 0;
          }
          5% {
            opacity: 1;
          }
          95% {
            opacity: 1;
          }
          100% {
            transform: translateY(100vh);
            opacity: 0;
          }
        }
        
        .animate-road-dash {
          animation: road-dash 2.5s linear infinite;
        }
        
        .animate-car-drive {
          animation: car-drive 6s linear infinite;
        }

        .animate-car-drive-slow {
          animation: car-drive-slow 8s linear infinite;
        }
      `}</style>
    </div>
  );
};

export default SigninPage;
