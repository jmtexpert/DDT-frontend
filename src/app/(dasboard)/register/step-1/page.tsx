"use client";

import { PageLoader } from "@/components/loader";
import { StepContext } from "@/context/steps/StepContext";
import { useContext, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import api from "@/utils/axios";
import MagnetLines from "@/components/MagnetLines";
import { ToastContainer } from "react-toastify";
import { ToastShow } from "@/utils/toast";
import { isAxiosError } from "axios";

const Page = () => {
  const { stepData, loading } = useContext(StepContext);
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!loading && stepData?.data) {
      if (stepData.data.complete) {
        router.replace("/dashboard");
      } else if (stepData.data.step !== 1) {
        router.replace(`/register/step-${stepData.data.step}`);
      }
    }
  }, [loading, stepData, router]);

  if (loading || (stepData?.data?.step && stepData.data.step !== 1)) {
    return <PageLoader message="Loading..." />;
  }

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    e.stopPropagation(); // Add this to stop event bubbling
    
    if (submitting) return;
    setSubmitting(true);

    const formData = new FormData(e.currentTarget);
    const payload = {
      firstname: formData.get("firstname") as string,
      middlename: formData.get("middlename") as string,
      lastname: formData.get("lastname") as string,
      phonenumber: formData.get("phonenumber") as string,
    };

    const toast = new ToastShow();

    try {
      const response = await api.post(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}/register/step-1`,
        payload
      );

      if (!response.data.success) {
        toast.error(response.data.message || "Failed To Submit Form");
        return; // Return early on error
      }
        console.log(response.data);
        
      toast.success(response.data.message || "Form Submitted Successfully");
      window.location.href = `/register/step-2`;
    } catch (error) {
      if (isAxiosError(error)) {
        toast.error(error.response?.data?.message || "Failed To Submit Form");
      } else {
        toast.error("An unexpected error occurred");
      }
    } finally {
      setSubmitting(false);
    }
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
        <div className="w-[420px] bg-white p-10 rounded-[14px] shadow-[0_15px_40px_rgba(0,0,0,0.08)] border-t-[6px] border-red-600">
          <h2 className="text-center mb-7 text-gray-900 text-[22px] font-semibold">
            Personal Information
          </h2>

          <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
            {[
              { label: "First Name", name: "firstname", type: "text" },
              { label: "Middle Name", name: "middlename", type: "text" },
              { label: "Last Name", name: "lastname", type: "text" },
              { label: "Phone Number", name: "phonenumber", type: "tel" },
            ].map(({ label, name, type }) => (
              <div key={name} className="flex flex-col">
                <label className="text-[13px] mb-1.5 text-gray-700 font-medium">
                  {label}
                </label>
                <input
                  type={type}
                  name={name}
                  required
                  className="px-3 py-3 rounded-lg border border-gray-200 text-sm outline-none focus:ring-2 focus:ring-red-500"
                />
              </div>
            ))}

            <button
              type="submit"
              disabled={submitting}
              className={`mt-2 py-3 cursor-pointer rounded-lg text-white text-[15px] font-semibold transition ${
                submitting
                  ? "bg-gray-400 cursor-not-allowed"
                  : "bg-red-600 hover:bg-red-700"
              }`}
            >
              {submitting ? "Submitting..." : "Next →"}
            </button>
          </form>
        </div>
      </main>
    </div>
  );
};

export default Page;