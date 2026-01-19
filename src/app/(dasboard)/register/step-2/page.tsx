"use client";

import { PageLoader } from "@/components/loader";
import { StepContext } from "@/context/steps/StepContext";
import { useContext, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import api from "@/utils/axios";
import { ToastContainer } from "react-toastify";
import { ToastShow } from "@/utils/toast";
import { isAxiosError } from "axios";
import MagnetLines from "@/components/MagnetLines";
import Image from "next/image";

const BASE_AMOUNT = 25.0;

const Page = () => {
  const [certificateFee, setCertificateFee] = useState<number>(14.99);
  const [submitting, setSubmitting] = useState(false);
  const { stepData, loading } = useContext(StepContext);
  const router = useRouter();

  const totalAmount = BASE_AMOUNT + certificateFee;

  useEffect(() => {
    if (!loading && stepData?.data) {
      if (stepData.data.complete) {
        router.replace("/dashboard");
      } else if (stepData.data.step !== 2) {
        router.replace(`/register/step-${stepData.data.step}`);
      }
    }
  }, [loading, stepData, router]);

  if (loading || (stepData && stepData.data.step !== 2)) {
    return <PageLoader message="Loading..." />;
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setSubmitting(true);

    const payload = {
      course: "Take Defensive Driving Online",
      certificateFee,
      totalAmount,
    };
    localStorage.setItem("step2Payload", JSON.stringify(payload));

    const toast = new ToastShow();
    toast.success("Selection saved. Proceeding to payment...");

    router.push("/register/payment");
  };

  return (
    <div className="relative min-h-screen">
      <ToastContainer key="toast" />

      <div className="fixed inset-0 w-screen h-screen -z-10 overflow-hidden pointer-events-none blur-sm">
        <MagnetLines
          rows={12}
          columns={12}
          containerSize="100vw"
          lineColor="tomato"
          lineWidth="0.8vmin"
          lineHeight="5vmin"
          baseAngle={0}
        />
      </div>

      <main className="relative z-10 flex items-center justify-center min-h-screen">
        <div className="min-h-screen flex items-center justify-center p-6">
          <ToastContainer />
          <div className="max-w-md w-full bg-white rounded-xl shadow-lg p-8 space-y-6">
            <div className="flex justify-center">
              <Image
                src="/front-logo.webp"
                alt="Logo"
                width={160} 
                height={160} 
                className="object-contain"
              />
            </div>

            <div className="text-center">
              <h2 className="text-2xl font-bold text-gray-800 mb-2">Welcome</h2>
              <p className="text-gray-600 text-sm space-y-1">
                <span>Tuition: $22</span>
                <br />
                <span>TDLR Administrative Fee: $3</span>
                <br />
                <span>Digital Certificate: Included!</span>
                <br />
                <span className="font-semibold text-gray-800 text-lg">
                  Total: ${totalAmount.toFixed(2)}
                </span>
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-1">
                <label className="block text-gray-700 font-medium">
                  Course <span className="text-red-500">*</span>
                </label>
                <select
                  required
                  className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-red-500"
                >
                  <option>Take Defensive Driving Online ($25)</option>
                </select>
              </div>

              <div className="space-y-2">
                <p className="text-gray-700 font-medium">Certificate Option</p>
                <label className="flex items-center space-x-3">
                  <input
                    type="radio"
                    checked={certificateFee === 14.99}
                    onChange={() => setCertificateFee(14.99)}
                    className="w-4 h-4 text-red-600 border-gray-300 focus:ring-red-500"
                  />
                  <span>Add Print Certificate: $14.99</span>
                </label>
                <label className="flex items-center space-x-3">
                  <input
                    type="radio"
                    checked={certificateFee === 0}
                    onChange={() => setCertificateFee(0)}
                    className="w-4 h-4 text-red-600 border-gray-300 focus:ring-red-500"
                  />
                  <span>Digital Certificate Only: FREE</span>
                </label>
              </div>

              <div className="text-right font-semibold text-gray-800">
                Total: ${totalAmount.toFixed(2)}
              </div>

              <button
                type="submit"
                disabled={submitting}
                className={`w-full py-3 cursor-pointer rounded-lg font-semibold text-white transition ${
                  submitting
                    ? "bg-gray-400 cursor-not-allowed"
                    : "bg-red-600 hover:bg-red-700"
                }`}
              >
                {submitting ? "Processing..." : "Next"}
              </button>
            </form>
          </div>
        </div>
      </main>
    </div>
  );
};

export default Page;
