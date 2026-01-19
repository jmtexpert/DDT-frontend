"use client";

import { PageLoader } from "@/components/loader";
import CheckoutForm from "@/components/payments/checkoutform";
import StripeProvider from "@/context/providers/StripeProvider";
import { StepContext } from "@/context/steps/StepContext";
import api from "@/utils/axios";
import { useRouter } from "next/navigation";
import { useContext, useEffect, useState } from "react";

export default function Page() {
  const [payment, setPayment] = useState(0);
  const [clientSecret, setClientSecret] = useState("");
  const [loadingPage, setLoadingPage] = useState(true);
  const [error, setError] = useState("");

  const router = useRouter();
  const { stepData, loading } = useContext(StepContext);

  useEffect(() => {
    if (loading) return;

    // Redirect if step is not 2
    if (stepData?.data?.step !== 2) {
      router.replace(`/register/step-${stepData?.data?.step}`);
      return;
    }

    const createPaymentIntent = async () => {
    try {
      const storedPayload = localStorage.getItem("step2Payload");
      if (!storedPayload) {
        throw new Error("Payment data not found. Please go back and try again.");
      }

      const payload = JSON.parse(storedPayload);
      const amount = Number(payload.totalAmount);

      if (isNaN(amount) || amount <= 0) {
        throw new Error("Invalid payment amount.");
      }

      setPayment(amount);

      // Create Stripe payment intent
      const result = await api.post(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}/payment/create-payment-intent`,
        { amount: amount * 100 } // Stripe expects cents
      );

      if (!result.data.clientSecret) {
        throw new Error("Failed to get client secret from server.");
      }

      setClientSecret(result.data.clientSecret);
    } catch (err: any) {
      console.error("Payment Intent Error:", err);
      setError(err.message || "Failed to initialize payment.");
    } finally {
      setLoadingPage(false);
    }
  };

  createPaymentIntent();
}, [loading, stepData, router]);

  // Show loader while initializing
  if (loading || loadingPage) {
    return <PageLoader message="Loading payment..." />;
  }

  // Show error if payment intent failed
  if (error) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-6 bg-gray-50">
        <h2 className="text-xl font-semibold text-red-600 mb-4">Payment Error</h2>
        <p className="text-gray-700 mb-6 text-center">{error}</p>
        <button
          onClick={() => router.push(`/register/step-2`)}
          className="bg-red-600 text-white px-6 py-3 rounded-lg hover:bg-red-700 transition"
        >
          Go Back
        </button>
      </div>
    );
  }

  // Render Stripe checkout form
  return (
    <StripeProvider clientSecret={clientSecret}>
      <CheckoutForm payment={payment} />
    </StripeProvider>
  );
}
