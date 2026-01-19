import { useState } from "react";
import {
  CreditCard,
  Lock,
  CheckCircle,
  Shield,
  AlertCircle,
} from "lucide-react";
import {
  PaymentElement,
  useElements,
  useStripe,
} from "@stripe/react-stripe-js";
import api from "@/utils/axios";
import { useRouter } from "next/navigation";
interface CheckoutFormProps {
  payment: number;
}

const CheckoutForm: React.FC<CheckoutFormProps> = ({ payment }) => {
  const router = useRouter();
  
  const [isProcessing, setIsProcessing] = useState(false);
  const [paymentSuccess, setPaymentSuccess] = useState(false);
  const [error, setError] = useState("");
  const stripe = useStripe();
  const elements = useElements();
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsProcessing(true);
    setError("");

    if (!stripe || !elements) return;

    const result = await stripe.confirmPayment({
      elements,
      redirect: "if_required",
    });

    if (result.error) {
      setError(result.error.message || "An unexpected error occurred.");
      setIsProcessing(false);
      return;
    }

    if (result.paymentIntent?.status === "succeeded") {
      const { id, amount, currency } = result.paymentIntent;
 
      const res = await api.post(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}/payment/verify`,
        {
          paymentIntentId: id,
          amount: amount / 100,
          currency: currency,
        }
      );
      console.log(res.data);

      if (res.data.success) {
        router.push("/register/thank-you");
      }
    }

    setIsProcessing(false);
  };

  if (paymentSuccess) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-red-700 via-red-600 to-red-800 flex items-center justify-center p-4">
        <div className="bg-white rounded-3xl shadow-2xl p-12 max-w-md w-full text-center animate-scale-in">
          <div className="inline-flex items-center justify-center w-24 h-24 bg-green-100 rounded-full mb-6 animate-bounce">
            <CheckCircle className="w-12 h-12 text-green-600" />
          </div>
          <h2 className="text-3xl font-bold text-gray-900 mb-3">
            Payment Successful!
          </h2>
          <p className="text-gray-600 mb-6">
            Your payment has been processed successfully. You'll receive a
            confirmation email shortly.
          </p>
          <button className="w-full bg-gradient-to-r from-green-600 to-green-700 text-white font-bold py-3 rounded-xl hover:from-green-700 hover:to-green-800 transition-all">
            Continue to Dashboard
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-red-700 via-red-600 to-red-800 flex items-center justify-center p-4 relative overflow-hidden">
      {/* Animated Background */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-20 left-10 w-72 h-72 bg-white rounded-full mix-blend-overlay filter blur-3xl opacity-10 animate-float"></div>
        <div className="absolute bottom-20 right-10 w-80 h-80 bg-red-300 rounded-full mix-blend-overlay filter blur-3xl opacity-10 animate-float-delayed"></div>

        {/* Road lines */}
        <div className="absolute left-[20%] w-2 h-full opacity-20">
          {[...Array(6)].map((_, i) => (
            <div
              key={`line1-${i}`}
              className="absolute left-0 w-2 bg-white rounded animate-road-line"
              style={{
                height: "80px",
                top: `-80px`,
                animationDelay: `${i * 0.5}s`,
              }}
            ></div>
          ))}
        </div>
        <div className="absolute right-[20%] w-2 h-full opacity-20">
          {[...Array(6)].map((_, i) => (
            <div
              key={`line2-${i}`}
              className="absolute left-0 w-2 bg-white rounded animate-road-line"
              style={{
                height: "80px",
                top: `-80px`,
                animationDelay: `${i * 0.5}s`,
              }}
            ></div>
          ))}
        </div>
      </div>

      {/* Checkout Card */}
      <div className="relative z-10 w-full max-w-2xl">
        <div className="bg-white/95 backdrop-blur-xl rounded-3xl shadow-2xl border-2 border-white/30 overflow-hidden">
          {/* Header */}
          <div className="bg-gradient-to-r from-red-600 to-red-700 p-8 text-white">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center backdrop-blur">
                  <CreditCard className="w-6 h-6" />
                </div>
                <div>
                  <h1 className="text-2xl font-bold">Secure Checkout</h1>
                  <p className="text-red-100 text-sm">
                    Drive Defensively Texas
                  </p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-sm text-red-100">Total Amount</p>
                <p className="text-3xl font-bold">${payment} </p>
              </div>
            </div>
          </div>

          {/* Form */}
          <div className="p-8 md:p-10">
            {/* Order Summary */}
            <div className="bg-gray-50 rounded-2xl p-6 mb-8 border border-gray-200">
              <h3 className="font-bold text-gray-900 mb-4 flex items-center gap-2">
                <Shield className="w-5 h-5 text-red-600" />
                Order Summary
              </h3>
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">
                    Texas Defensive Driving Course
                  </span>
                  <span className="font-semibold text-gray-900">
                    ${payment}{" "}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Processing Fee</span>
                  <span className="font-semibold text-gray-900">$0 </span>
                </div>
                <div className="border-t-2 border-gray-300 pt-3 flex justify-between items-center">
                  <span className="font-bold text-gray-900">Total</span>
                  <span className="font-bold text-2xl text-red-600">
                    ${payment}{" "}
                  </span>
                </div>
              </div>
            </div>

            {/* Payment Form */}
            <div className="space-y-6">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-3">
                  Payment Information
                </label>

                {/* This is where Stripe PaymentElement goes */}
                <div className="border-2 border-gray-200 rounded-xl p-6 bg-white hover:border-red-300 transition-all">
                  <PaymentElement />
                  <p className="text-xs text-gray-500 mt-4 text-center">
                    Replace this section with{" "}
                    <code className="bg-gray-100 px-2 py-1 rounded">
                      {"<PaymentElement />"}
                    </code>
                  </p>
                </div>
              </div>

              {/* Error Message */}
              {error && (
                <div className="bg-red-50 border-2 border-red-200 rounded-xl p-4 flex items-start gap-3 animate-shake">
                  <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
                  <p className="text-red-600 text-sm font-semibold">{error}</p>
                </div>
              )}

              {/* Security Notice */}
              <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 flex items-start gap-3">
                <Lock className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-semibold text-gray-900 mb-1">
                    Secure Payment
                  </p>
                  <p className="text-xs text-gray-600">
                    Your payment information is encrypted and secure. We never
                    store your card details.
                  </p>
                </div>
              </div>

              {/* Submit Button */}
              <button
                onClick={handleSubmit}
                disabled={isProcessing}
                className="w-full bg-gradient-to-r from-red-600 via-red-700 to-red-800 hover:from-red-700 hover:via-red-800 hover:to-red-900 text-white font-bold py-4 px-6 rounded-xl shadow-xl hover:shadow-2xl transform hover:scale-[1.02] active:scale-[0.98] transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none flex items-center justify-center gap-3"
              >
                {isProcessing ? (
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
                    Processing Payment...
                  </>
                ) : (
                  <>
                    <Lock className="w-5 h-5" />
                    Pay ${payment} Securely
                    <CheckCircle className="w-5 h-5" />
                  </>
                )}
              </button>

              {/* Trust Badges */}
              <div className="flex items-center justify-center gap-6 pt-4 opacity-70">
                <div className="flex items-center gap-2">
                  <Shield className="w-4 h-4 text-gray-600" />
                  <span className="text-xs font-medium text-gray-600">
                    SSL Secure
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <Lock className="w-4 h-4 text-gray-600" />
                  <span className="text-xs font-medium text-gray-600">
                    PCI Compliant
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-gray-600">
                    Powered by Stripe
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Footer Text */}
        <p className="text-center text-white/90 text-sm mt-6 drop-shadow-lg font-medium">
          🔒 Your payment is protected by industry-leading security
        </p>
      </div>

      <style>{`
        @keyframes float {
          0%, 100% { transform: translateY(0px) scale(1); }
          50% { transform: translateY(-30px) scale(1.1); }
        }

        @keyframes float-delayed {
          0%, 100% { transform: translateY(0px) scale(1); }
          50% { transform: translateY(-40px) scale(1.15); }
        }

        @keyframes road-line {
          0% { transform: translateY(-80px); opacity: 0; }
          10% { opacity: 1; }
          90% { opacity: 1; }
          100% { transform: translateY(100vh); opacity: 0; }
        }

        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          25% { transform: translateX(-8px); }
          75% { transform: translateX(8px); }
        }

        @keyframes scale-in {
          0% { transform: scale(0.8); opacity: 0; }
          100% { transform: scale(1); opacity: 1; }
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

        .animate-shake {
          animation: shake 0.4s ease-in-out;
        }

        .animate-scale-in {
          animation: scale-in 0.5s ease-out;
        }
      `}</style>
    </div>
  );
};

export default CheckoutForm;
