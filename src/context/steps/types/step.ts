export interface StepData {
  id: number;
  step: number;
  complete: boolean;
}

export interface StepResponse {
  data: StepData;
  message: string;
  success: boolean;
}
