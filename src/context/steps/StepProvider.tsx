"use client";

import { useEffect, useState, useCallback } from "react";
import { StepContext } from "./StepContext";
import { StepResponse } from "./types/step";
import api from "@/utils/axios";

export default function StepProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [stepData, setStepData] = useState<StepResponse | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchStep = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get<StepResponse>(`${process.env.NEXT_PUBLIC_BACKEND_URL}/register/validate-user-step`);
      setStepData(res.data);
    } catch (error) {
      console.error("Step API Error", error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchStep();
  }, [fetchStep]);

  return (
    <StepContext.Provider
      value={{
        stepData,
        loading,
        refetch: fetchStep,
      }}
    >
      {children}
    </StepContext.Provider>
  );
}
