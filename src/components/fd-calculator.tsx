'use client';

import { useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm, type SubmitHandler } from 'react-hook-form';
import { z } from 'zod';
import { Calculator, Sparkles, Loader2, Eraser, Bot } from 'lucide-react';
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
} from 'recharts';

import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { getAiReport } from '@/app/actions';

const formSchema = z.object({
  fdAmount: z.coerce.number().min(1, 'Amount must be greater than 0'),
  interestRate: z.coerce
    .number()
    .min(0.1, 'Interest rate must be positive')
    .max(100, 'Interest rate cannot exceed 100'),
  period: z.coerce.number().min(1, 'Period must be at least 1 year'),
  compoundingFrequency: z.enum(['monthly', 'quarterly', 'annually']),
});

type FormValues = z.infer<typeof formSchema>;
type CalculationResult = {
  maturityAmount: number;
  interestEarned: number;
};

export default function FdCalculator() {
  const [results, setResults] = useState<CalculationResult | null>(null);
  const [report, setReport] = useState<string | null>(null);
  const [isGeneratingReport, setIsGeneratingReport] = useState(false);
  const { toast } = useToast();

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      fdAmount: 100000,
      interestRate: 7.5,
      period: 5,
      compoundingFrequency: 'annually',
    },
  });

  const onSubmit: SubmitHandler<FormValues> = (data) => {
    const P = data.fdAmount;
    const r = data.interestRate / 100;
    const t = data.period;
    const n = { monthly: 12, quarterly: 4, annually: 1 }[
      data.compoundingFrequency
    ];

    const maturityAmount = P * Math.pow(1 + r / n, n * t);
    const interestEarned = maturityAmount - P;

    setResults({ maturityAmount, interestEarned });
    setReport(null);
  };

  const handleGenerateReport = async () => {
    const formValues = form.getValues();
    if (!results) {
      toast({
        variant: 'destructive',
        title: 'Calculation Required',
        description:
          'Please calculate the FD results before generating a report.',
      });
      return;
    }

    setIsGeneratingReport(true);
    setReport(null);
    try {
      const response = await getAiReport({
        ...formValues,
        ...results,
      });
      setReport(response.report);
    } catch (error) {
      console.error('Error generating report:', error);
      toast({
        variant: 'destructive',
        title: 'Error Generating Report',
        description:
          'There was an issue generating the AI report. Please try again.',
      });
    } finally {
      setIsGeneratingReport(false);
    }
  };

  const handleClear = () => {
    form.reset();
    setResults(null);
    setReport(null);
  };
  
  const formatCurrency = (amount: number) =>
    new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(amount);

  const pieChartData = results
    ? [
        {
          name: 'Principal Amount',
          value: form.getValues().fdAmount,
          fill: 'hsl(var(--secondary))',
        },
        {
          name: 'Interest Earned',
          value: results.interestEarned,
          fill: 'hsl(var(--primary))',
        },
      ]
    : [];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
      <Card className="shadow-lg">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-2xl">
            <Calculator />
            FD Calculator
          </CardTitle>
          <CardDescription>
            Enter your fixed deposit details to calculate the maturity amount.
          </CardDescription>
        </CardHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)}>
            <CardContent className="space-y-6">
              <FormField
                control={form.control}
                name="fdAmount"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>FD Amount (₹)</FormLabel>
                    <FormControl>
                      <Input type="number" placeholder="e.g., 100000" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="interestRate"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Interest Rate (%)</FormLabel>
                    <FormControl>
                      <Input type="number" step="0.1" placeholder="e.g., 7.5" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="period"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Period (Years)</FormLabel>
                    <FormControl>
                      <Input type="number" placeholder="e.g., 5" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="compoundingFrequency"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Compounding Frequency</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select compounding frequency" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="annually">Annually</SelectItem>
                        <SelectItem value="quarterly">Quarterly</SelectItem>
                        <SelectItem value="monthly">Monthly</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </CardContent>
            <CardFooter className="flex justify-between gap-4">
              <Button
                type="button"
                variant="outline"
                onClick={handleClear}
              >
                <Eraser /> Clear
              </Button>
              <Button type="submit">
                <Calculator /> Calculate
              </Button>
            </CardFooter>
          </form>
        </Form>
      </Card>

      <div className="space-y-8">
        {results && (
          <Card className="shadow-lg animate-in fade-in-50 duration-500">
            <CardHeader>
              <CardTitle className="text-2xl">Calculation Results</CardTitle>
              <CardDescription>
                Here is a breakdown of your investment.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
               <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-center">
                <div className="p-4 bg-secondary rounded-lg">
                  <p className="text-sm text-muted-foreground">Interest Earned</p>
                  <p className="text-2xl font-bold text-primary">
                    {formatCurrency(results.interestEarned)}
                  </p>
                </div>
                <div className="p-4 bg-secondary rounded-lg">
                  <p className="text-sm text-muted-foreground">Maturity Amount</p>
                  <p className="text-2xl font-bold text-primary">
                    {formatCurrency(results.maturityAmount)}
                  </p>
                </div>
              </div>
              <div>
                <ResponsiveContainer width="100%" height={250}>
                  <PieChart>
                    <Pie
                      data={pieChartData}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      outerRadius={80}
                      label
                    >
                      {pieChartData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.fill} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(value) => formatCurrency(Number(value))} />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
            <CardFooter>
              <Button
                onClick={handleGenerateReport}
                disabled={isGeneratingReport}
                className="w-full bg-accent hover:bg-accent/90 text-accent-foreground"
              >
                {isGeneratingReport ? (
                  <Loader2 className="animate-spin" />
                ) : (
                  <Sparkles />
                )}
                Generate AI Report
              </Button>
            </CardFooter>
          </Card>
        )}

        {isGeneratingReport && !report && (
           <Card className="shadow-lg animate-in fade-in-50 duration-500">
             <CardHeader>
                <CardTitle className="flex items-center gap-2 text-2xl"><Bot /> AI Financial Advisor</CardTitle>
                <CardDescription>Generating your personalized report...</CardDescription>
              </CardHeader>
             <CardContent className='flex items-center justify-center p-10'>
                <Loader2 className="w-10 h-10 animate-spin text-primary" />
            </CardContent>
           </Card>
        )}

        {report && (
          <Card className="shadow-lg animate-in fade-in-50 duration-500">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-2xl">
                <Bot /> AI Financial Advisor
              </CardTitle>
              <CardDescription>
                Here is a detailed report based on your calculations.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="prose prose-sm max-w-none text-foreground whitespace-pre-wrap">
                {report}
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
