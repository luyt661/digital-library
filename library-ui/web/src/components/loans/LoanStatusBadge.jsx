import React from 'react';

export default function LoanStatusBadge({ status, daysRemaining }) {
    let computedStatus = status;
    let badgeColor = '';
    
    if (status === 'Returned') {
        badgeColor = 'bg-green-100 text-green-800 border-green-200';
    } else if (status === 'Overdue' || daysRemaining < 0) {
        computedStatus = 'Overdue';
        badgeColor = 'bg-red-100 text-red-800 border-red-200';
    } else if (daysRemaining <= 2) {
        computedStatus = 'Due Soon';
        badgeColor = 'bg-orange-100 text-orange-800 border-orange-200';
    } else {
        computedStatus = 'Borrowed';
        badgeColor = 'bg-blue-100 text-blue-800 border-blue-200';
    }

    return (
        <span className={`text-xs font-bold px-3 py-1 rounded-full shadow-sm border ${badgeColor}`}>
            {computedStatus}
        </span>
    );
}
