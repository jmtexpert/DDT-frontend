"use client";

import { PageLoader } from "@/components/loader";
import { StepContext } from "@/context/steps/StepContext";
import { useState, FormEvent, useContext, useEffect } from "react";
import { useRouter } from "next/navigation";
import api from "@/utils/axios";
import MagnetLines from "@/components/MagnetLines";
import { ToastContainer } from "react-toastify";
import { ToastShow } from "@/utils/toast";
import { isAxiosError } from "axios";

type FormState = {
  email: string;
  address: string;
  city: string;
  state_prov: string;
  zip_code: string;
  birth_date: string;
  gender: "M" | "F";
  driver_license_number: string;
  driver_license_state: string;
  course_Type: string;
  court: string;
};

function Page({ email }: { email: string }) {
  const [form, setForm] = useState<FormState>({
    email,
    address: "",
    city: "",
    state_prov: "",
    zip_code: "",
    birth_date: "",
    gender: "F",
    driver_license_number: "",
    driver_license_state: "TX",
    course_Type: "Ticket Dismissal",
    court: "",
  });
  
  const [submitting, setSubmitting] = useState(false);
  const [formErrors, setFormErrors] = useState<{ [key: string]: string }>({});
  const { stepData, loading } = useContext(StepContext);
  const router = useRouter();

  useEffect(() => {
    if (!loading && stepData?.data) {
      if (stepData.data.complete) {
        router.replace("/dashboard");
      } else if (stepData.data.step !== 3) {
        router.replace(`/register/step-${stepData.data.step}`);
      }
    }
  }, [loading, stepData, router]);

  if (loading || (stepData?.data?.step && stepData.data.step !== 3)) {
    return <PageLoader message="Loading..." />;
  }

  const validateForm = () => {
    const errors: { [key: string]: string } = {};
    
    const requiredFields = [
      'address', 'city', 'state_prov', 'zip_code', 
      'birth_date', 'driver_license_number'
    ];
    
    requiredFields.forEach(field => {
      if (!form[field as keyof FormState]) {
        errors[field] = "This field is required";
      }
    });
    
    if (form.course_Type === "Ticket Dismissal" && !form.court.trim()) {
      errors.court = "Court name is required for Ticket Dismissal course";
    }
    
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    
    if (formErrors[name]) {
      setFormErrors(prev => ({ ...prev, [name]: "" }));
    }
    
    if (name === "course_Type") {
      if (value !== "Ticket Dismissal") {
        setForm((prev) => ({ ...prev, court: "" }));
      }
      if (formErrors.court) {
        setFormErrors(prev => ({ ...prev, court: "" }));
      }
    }
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    e.stopPropagation();
    
    if (submitting) return;
    
    if (!validateForm()) {
      const toast = new ToastShow();
      toast.error("Please fill all required fields correctly");
      return;
    }
    
    setSubmitting(true);

    const toast = new ToastShow();

    try {
      const response = await api.post(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}/register/step-3`,
        form
      );

      if (!response.data.success) {
        toast.error(response.data.message || "Failed To Submit Form");
        return;
      }
      
      toast.success(response.data.message || "Form Submitted Successfully");
      window.location.href = `/register/step-4`;
      
    } catch (error) {
      if (isAxiosError(error)) {
        toast.error(error.response?.data?.message || "Failed To Submit Form");
      } else {
        toast.error("An unexpected error occurred");
      }
      console.error(error);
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

      <main className="relative z-10 flex items-center justify-center min-h-screen px-4">
        <div className="w-full max-w-[520px] bg-white p-8 md:p-10 rounded-[14px] shadow-[0_15px_40px_rgba(0,0,0,0.08)] border-t-[6px] border-red-600">
          <div className="text-center mb-2">
            <img 
              src="/assets/img/front-logo.png" 
              alt="logo" 
              className="mx-auto h-12 mb-4"
            />
          </div>

          <h2 className="text-center mb-2 text-gray-900 text-[22px] font-semibold">
            Additional Information
          </h2>
          
          <p className="text-center text-gray-600 text-sm mb-7">
            Please fill out your information correctly.
          </p>

          <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
            {/* Email (Read-only) */}
            {/* <div className="flex flex-col">
              <label className="text-[13px] mb-1.5 text-gray-700 font-medium">
                Email Address
              </label>
              <input
                type="email"
                value={email}
                readOnly
                className="px-3 py-3 rounded-lg border border-gray-300 text-sm outline-none bg-gray-50 text-gray-500 cursor-not-allowed"
              />
            </div> */}

            {/* Address */}
            <div className="flex flex-col">
              <label className="text-[13px] mb-1.5 text-gray-700 font-medium">
                Street Address *
              </label>
              <input
                type="text"
                name="address"
                required
                value={form.address}
                onChange={handleChange}
                className={`px-3 py-3 rounded-lg border text-sm outline-none focus:ring-2 focus:ring-red-500 ${
                  formErrors.address 
                    ? "border-red-500 focus:ring-red-500" 
                    : "border-gray-200"
                }`}
              />
              {formErrors.address && (
                <span className="text-red-500 text-xs mt-1">{formErrors.address}</span>
              )}
            </div>

            {/* City, State, Zip in a row on larger screens */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="flex flex-col">
                <label className="text-[13px] mb-1.5 text-gray-700 font-medium">
                  City *
                </label>
                <input
                  type="text"
                  name="city"
                  required
                  value={form.city}
                  onChange={handleChange}
                  className={`px-3 py-3 rounded-lg border text-sm outline-none focus:ring-2 focus:ring-red-500 ${
                    formErrors.city 
                      ? "border-red-500 focus:ring-red-500" 
                      : "border-gray-200"
                  }`}
                />
                {formErrors.city && (
                  <span className="text-red-500 text-xs mt-1">{formErrors.city}</span>
                )}
              </div>

              <div className="flex flex-col">
                <label className="text-[13px] mb-1.5 text-gray-700 font-medium">
                  State/Prov *
                </label>
                <input
                  type="text"
                  name="state_prov"
                  required
                  value={form.state_prov}
                  onChange={handleChange}
                  className={`px-3 py-3 rounded-lg border text-sm outline-none focus:ring-2 focus:ring-red-500 ${
                    formErrors.state_prov 
                      ? "border-red-500 focus:ring-red-500" 
                      : "border-gray-200"
                  }`}
                />
                {formErrors.state_prov && (
                  <span className="text-red-500 text-xs mt-1">{formErrors.state_prov}</span>
                )}
              </div>

              <div className="flex flex-col">
                <label className="text-[13px] mb-1.5 text-gray-700 font-medium">
                  Zip Code *
                </label>
                <input
                  type="text"
                  name="zip_code"
                  required
                  value={form.zip_code}
                  onChange={handleChange}
                  className={`px-3 py-3 rounded-lg border text-sm outline-none focus:ring-2 focus:ring-red-500 ${
                    formErrors.zip_code 
                      ? "border-red-500 focus:ring-red-500" 
                      : "border-gray-200"
                  }`}
                />
                {formErrors.zip_code && (
                  <span className="text-red-500 text-xs mt-1">{formErrors.zip_code}</span>
                )}
              </div>
            </div>

            {/* Birth Date and Gender */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="flex flex-col">
                <label className="text-[13px] mb-1.5 text-gray-700 font-medium">
                  Birth Date *
                </label>
                <input
                  type="date"
                  name="birth_date"
                  required
                  value={form.birth_date}
                  onChange={handleChange}
                  className={`px-3 py-3 rounded-lg border text-sm outline-none focus:ring-2 focus:ring-red-500 ${
                    formErrors.birth_date 
                      ? "border-red-500 focus:ring-red-500" 
                      : "border-gray-200"
                  }`}
                />
                {formErrors.birth_date && (
                  <span className="text-red-500 text-xs mt-1">{formErrors.birth_date}</span>
                )}
              </div>

              <div className="flex flex-col">
                <label className="text-[13px] mb-1.5 text-gray-700 font-medium">
                  Gender *
                </label>
                <select
                  name="gender"
                  value={form.gender}
                  onChange={handleChange}
                  className="px-3 py-3 rounded-lg border border-gray-200 text-sm outline-none focus:ring-2 focus:ring-red-500 bg-white"
                >
                  <option value="F">Female</option>
                  <option value="M">Male</option>
                </select>
              </div>
            </div>

            {/* Driver License Info */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="flex flex-col">
                <label className="text-[13px] mb-1.5 text-gray-700 font-medium">
                  Driver License Number *
                </label>
                <input
                  type="text"
                  name="driver_license_number"
                  required
                  maxLength={8}
                  value={form.driver_license_number}
                  onChange={handleChange}
                  className={`px-3 py-3 rounded-lg border text-sm outline-none focus:ring-2 focus:ring-red-500 ${
                    formErrors.driver_license_number 
                      ? "border-red-500 focus:ring-red-500" 
                      : "border-gray-200"
                  }`}
                />
                {formErrors.driver_license_number && (
                  <span className="text-red-500 text-xs mt-1">{formErrors.driver_license_number}</span>
                )}
              </div>

              <div className="flex flex-col">
                <label className="text-[13px] mb-1.5 text-gray-700 font-medium">
                  Driver License State *
                </label>
                <select
                  name="driver_license_state"
                  value={form.driver_license_state}
                  onChange={handleChange}
                  className="px-3 py-3 rounded-lg border border-gray-200 text-sm outline-none focus:ring-2 focus:ring-red-500 bg-white"
                >
                  <option value="TX">TX</option>
                  <option value="CA">CA</option>
                  <option value="NY">NY</option>
                  <option value="FL">FL</option>
                  <option value="IL">IL</option>
                  <option value="PA">PA</option>
                  <option value="OH">OH</option>
                  <option value="GA">GA</option>
                  <option value="NC">NC</option>
                  <option value="MI">MI</option>
                  <option value="NJ">NJ</option>
                  {/* Add more states as needed */}
                </select>
              </div>
            </div>

            {/* Course Type */}
            <div className="flex flex-col">
              <label className="text-[13px] mb-1.5 text-gray-700 font-medium">
                Course Type *
              </label>
              <select
                name="course_Type"
                value={form.course_Type}
                onChange={handleChange}
                className="px-3 py-3 rounded-lg border border-gray-200 text-sm outline-none focus:ring-2 focus:ring-red-500 bg-white"
              >
                <option value="Ticket Dismissal">Ticket Dismissal</option>
                <option value="Insurance">Insurance</option>
                <option value="Education">Education</option>
              </select>
            </div>

            {/* Court Name - Required only for Ticket Dismissal */}
            {form.course_Type === "Ticket Dismissal" && (
              <div className="flex flex-col">
                <label className="text-[13px] mb-1.5 text-gray-700 font-medium">
                  Court Name *
                </label>
                <input
                  type="text"
                  name="court"
                  value={form.court}
                  onChange={handleChange}
                  className={`px-3 py-3 rounded-lg border text-sm outline-none focus:ring-2 focus:ring-red-500 ${
                    formErrors.court 
                      ? "border-red-500 focus:ring-red-500" 
                      : "border-gray-200"
                  }`}
                  placeholder="Enter court name"
                />
                {formErrors.court && (
                  <span className="text-red-500 text-xs mt-1">{formErrors.court}</span>
                )}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className={`mt-4 py-3 cursor-pointer rounded-lg text-white text-[15px] font-semibold transition ${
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
}

export default Page;