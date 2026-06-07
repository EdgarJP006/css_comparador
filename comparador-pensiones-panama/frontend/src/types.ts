export type SalaryByYear = {
  year: number;
  salary: number;
};

export type ExtractedData = {
  personalData: {
    fullName: string | null;
    nationalId: string | null;
    birthDate: string | null;
  };
  contributions: {
    reportedQuotasTotal: number | null;
    reportedSalariesTotal: number | null;
    salaryByYear: SalaryByYear[];
  };
  metadata: {
    source: string;
    confidence: string;
    message: string;
  };
};

export type ProjectionInput = {
  currentMonthlySalary: number;
  annualGrowth: number;
  retirementAge: number;
  currentQuotas: number;
};

export type ProjectionResult = {
  sebd: ProjectionSystemResult;
  mixto: ProjectionSystemResult;
  sucgs: ProjectionSystemResult;
};

export type ProjectionSystemResult = {
  estimatedMonthlyPension: null;
  replacementRate: null;
  message: "pendiente de implementación";
};
