import React from 'react';
import { formatCurrency } from './history/utils';

export default function LoanFineAlert({ fineAmount, overdueDays }) {
    if (!fineAmount || overdueDays <= 0) {
        return null; // Do not display if not overdue or no fine
    }

    return (
        <div className="bg-red-50 border border-red-200 rounded-lg p-3 flex items-start gap-3 mt-4">
            <span className="material-symbols-outlined text-red-600">warning</span>
            <div className="flex-1">
                <p className="text-sm font-bold text-red-800">Outstanding Fine</p>
                <div className="flex justify-between items-end mt-1">
                    <span className="text-lg font-black text-red-700">{typeof fineAmount === 'number' ? formatCurrency(fineAmount) : fineAmount}</span>
                    <span className="text-xs font-semibold text-red-600">{overdueDays} overdue days</span>
                </div>
            </div>
        </div>
    );
}
