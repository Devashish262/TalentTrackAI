
"use client";

import { useState, useEffect, useMemo } from "react";
import { PageHeader } from "@/components/page-header";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Download, ChevronsRight, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import type { PayrollRecord, Employee } from "@/lib/types";
import { mockPayrollData } from "@/lib/mock-data";

export default function PayrollPage() {
    const [isPayrollRunning, setIsPayrollRunning] = useState(false);
    const [selectedPayslip, setSelectedPayslip] = useState<PayrollRecord | null>(null);
    const { toast } = useToast();
    const [currentUser, setCurrentUser] = useState<Employee | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const userStr = sessionStorage.getItem('mockUser');
        if (userStr) {
            setCurrentUser(JSON.parse(userStr));
        }
        setIsLoading(false);
    }, []);

    const role = currentUser?.role;

    const handleRunPayroll = () => {
        setIsPayrollRunning(true);
        setTimeout(() => {
            setIsPayrollRunning(false);
            toast({
                title: "Payroll Processed",
                description: "The monthly payroll has been successfully processed for all employees.",
            });
        }, 2000);
    };
    
    if (isLoading || !role) {
        return <div className="flex h-screen items-center justify-center"><Loader2 className="h-8 w-8 animate-spin" /></div>;
    }

    return (
        <>
            <PageHeader
                title="Payroll"
                description={role === 'Management Admin' ? "Manage and process company-wide payroll." : "View your pay slips and salary history."}
            >
              {role === 'Management Admin' && (
                  <Button onClick={handleRunPayroll} disabled={isPayrollRunning}>
                      {isPayrollRunning ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <ChevronsRight className="mr-2 h-4 w-4" />}
                      Run Payroll for June
                  </Button>
              )}
            </PageHeader>

            {role === 'Management Admin' ? (
                <AdminPayrollView onSelectPayslip={setSelectedPayslip} />
            ) : (
                currentUser && <EmployeePayrollView onSelectPayslip={setSelectedPayslip} employeeId={currentUser!.uid}/>
            )}

            {selectedPayslip && (
                <Dialog open={!!selectedPayslip} onOpenChange={() => setSelectedPayslip(null)}>
                    <DialogContent>
                        <DialogHeader>
                            <DialogTitle className="font-headline">Pay Slip Summary</DialogTitle>
                            <DialogDescription>
                                Details for pay period: {selectedPayslip.payPeriod}
                            </DialogDescription>
                        </DialogHeader>
                        <div className="grid gap-4 py-4 text-sm">
                            <div className="flex justify-between">
                                <span className="text-muted-foreground">Employee</span>
                                <span className="font-medium">{selectedPayslip.employeeName}</span>
                            </div>
                             <div className="flex justify-between">
                                <span className="text-muted-foreground">Gross Pay</span>
                                <span className="font-medium">${selectedPayslip.amount.toFixed(2)}</span>
                            </div>
                             <div className="flex justify-between">
                                <span className="text-muted-foreground">Deductions</span>
                                <span className="font-medium text-red-500">-$500.00</span>
                            </div>
                             <div className="flex justify-between border-t pt-4">
                                <span className="text-muted-foreground font-bold">Net Pay</span>
                                <span className="font-bold text-lg">${(selectedPayslip.amount - 500).toFixed(2)}</span>
                            </div>
                             <div className="flex justify-between">
                                <span className="text-muted-foreground">Status</span>
                                <Badge>{selectedPayslip.status}</Badge>
                            </div>
                        </div>
                        <DialogFooter>
                            <Button variant="outline" onClick={() => setSelectedPayslip(null)}>Close</Button>
                        </DialogFooter>
                    </DialogContent>
                </Dialog>
            )}
        </>
    );
}

const EmployeePayrollView = ({ onSelectPayslip, employeeId }: { onSelectPayslip: (slip: any) => void; employeeId: string; }) => {
    const [payrollRecords, setPayrollRecords] = useState<PayrollRecord[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        setIsLoading(true);
        setPayrollRecords(mockPayrollData);
        setIsLoading(false);
    }, []);

    const employeeSlips = useMemo(() => {
        return payrollRecords.filter(p => p.employeeId === employeeId);
    }, [payrollRecords, employeeId]);

    return (
        <Card>
            <CardHeader>
                <CardTitle className="font-headline">My Pay History</CardTitle>
            </CardHeader>
            <CardContent>
                {isLoading ? (
                    <div className="flex justify-center items-center h-40"><Loader2 className="h-6 w-6 animate-spin" /></div>
                ) : (
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Pay Period</TableHead>
                            <TableHead>Amount</TableHead>
                            <TableHead>Status</TableHead>
                            <TableHead className="text-right">Actions</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {employeeSlips.map((slip) => (
                            <TableRow key={slip.id}>
                                <TableCell className="font-medium">{slip.payPeriod}</TableCell>
                                <TableCell>${slip.amount.toFixed(2)}</TableCell>
                                <TableCell><Badge>{slip.status}</Badge></TableCell>
                                <TableCell className="text-right">
                                    <Button variant="ghost" size="sm" onClick={() => onSelectPayslip(slip)}>View Summary</Button>
                                    <Button variant="ghost" size="icon"><Download className="h-4 w-4" /></Button>
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
                )}
            </CardContent>
        </Card>
    );
};

const AdminPayrollView = ({ onSelectPayslip }: { onSelectPayslip: (slip: any) => void }) => {
    const [payrollRecords, setPayrollRecords] = useState<PayrollRecord[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        setIsLoading(true);
        setPayrollRecords(mockPayrollData);
        setIsLoading(false);
    }, []);
    
    return (
        <Card>
            <CardHeader>
                <CardTitle className="font-headline">Company Payroll Overview</CardTitle>
                 <CardDescription>Click a row to see a detailed summary.</CardDescription>
            </CardHeader>
            <CardContent>
                 {isLoading ? (
                    <div className="flex justify-center items-center h-60"><Loader2 className="h-6 w-6 animate-spin" /></div>
                ) : (
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Employee</TableHead>
                            <TableHead>Pay Period</TableHead>
                            <TableHead>Amount</TableHead>
                            <TableHead>Status</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {payrollRecords.map((slip) => (
                            <TableRow key={slip.id} onClick={() => onSelectPayslip(slip)} className="cursor-pointer">
                                <TableCell className="font-medium">{slip.employeeName}</TableCell>
                                <TableCell>{slip.payPeriod}</TableCell>
                                <TableCell>${slip.amount.toFixed(2)}</TableCell>
                                <TableCell><Badge>{slip.status}</Badge></TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
                )}
            </CardContent>
        </Card>
    );
};
