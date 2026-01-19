"use client";

import { createContext } from "react";
import { StepResponse } from "./types/step";

interface StepContextType {
  stepData: StepResponse | null;
  loading: boolean;
  refetch: () => Promise<void>;
}

export const StepContext = createContext<StepContextType>({
  stepData: null,
  loading: true,
  refetch: async () => {},
});
