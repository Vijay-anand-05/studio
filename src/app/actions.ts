'use server';

import {
  generateCalculationReport,
  type GenerateCalculationReportInput,
  type GenerateCalculationReportOutput,
} from '@/ai/flows/generate-calculation-report';

export async function getAiReport(
  input: GenerateCalculationReportInput
): Promise<GenerateCalculationReportOutput> {
  const report = await generateCalculationReport(input);
  return report;
}
