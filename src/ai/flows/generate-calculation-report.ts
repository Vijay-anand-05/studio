'use server';

/**
 * @fileOverview A flow to generate a comprehensive report summarizing the FD calculations.
 *
 * - generateCalculationReport - A function that handles the generation of the calculation report.
 * - GenerateCalculationReportInput - The input type for the generateCalculationReport function.
 * - GenerateCalculationReportOutput - The return type for the generateCalculationReport function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateCalculationReportInputSchema = z.object({
  fdAmount: z.number().describe('The fixed deposit amount.'),
  interestRate: z.number().describe('The interest rate (as a percentage).'),
  period: z.number().describe('The period of the fixed deposit in years.'),
  compoundingFrequency: z
    .enum(['monthly', 'quarterly', 'annually'])
    .describe('The compounding frequency.'),
  maturityAmount: z.number().describe('The final maturity amount.'),
  interestEarned: z.number().describe('The total interest earned.'),
});
export type GenerateCalculationReportInput = z.infer<
  typeof GenerateCalculationReportInputSchema
>;

const GenerateCalculationReportOutputSchema = z.object({
  report: z.string().describe('A comprehensive report summarizing the FD calculations.'),
});
export type GenerateCalculationReportOutput = z.infer<
  typeof GenerateCalculationReportOutputSchema
>;

export async function generateCalculationReport(
  input: GenerateCalculationReportInput
): Promise<GenerateCalculationReportOutput> {
  return generateCalculationReportFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateCalculationReportPrompt',
  input: {schema: GenerateCalculationReportInputSchema},
  output: {schema: GenerateCalculationReportOutputSchema},
  prompt: `You are an expert financial advisor specializing in fixed deposit (FD) accounts.

  Based on the following FD calculation details, generate a comprehensive report summarizing the key factors and potential outcomes. Provide insights and advice to help the user make an informed decision about their investment. Include a brief overview of how different compounding frequencies affect the final returns.

  FD Amount: {{{fdAmount}}}
  Interest Rate: {{{interestRate}}}%
  Period: {{{period}}} years
  Compounding Frequency: {{{compoundingFrequency}}}
  Maturity Amount: {{{maturityAmount}}}
  Interest Earned: {{{interestEarned}}}

  Report:`,
});

const generateCalculationReportFlow = ai.defineFlow(
  {
    name: 'generateCalculationReportFlow',
    inputSchema: GenerateCalculationReportInputSchema,
    outputSchema: GenerateCalculationReportOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
