
export const getStatusStyle = (status) => {
    switch ((status || '').toUpperCase()) {
        case 'ON_LOAN':
        case 'ACTIVE':
        case 'BORROWING':
            return { bg: 'bg-secondary text-white', text: 'text-secondary', label: 'Borrowing' };
        case 'OVERDUE':
            return { bg: 'bg-error-container text-on-error-container', text: 'text-error', label: 'Overdue' };
        case 'RETURNED':
        case 'COMPLETED':
            return { bg: 'bg-surface-container-high text-on-surface-variant', text: 'text-on-surface-variant', label: 'Returned' };
        case 'LOST':
            return { bg: 'bg-tertiary text-white', text: 'text-tertiary', label: 'Lost' };
        default:
            return { bg: 'bg-surface-container-high text-on-surface-variant', text: 'text-on-surface-variant', label: status || 'Unknown' };
    }
};

export const getIconForType = (type) => {
    switch ((type || '').toUpperCase()) {
        case 'PHYSICAL': return 'inventory_2';
        case 'DIGITAL': return 'devices';
        case 'MIXED': return 'layers';
        default: return 'menu_book';
    }
};

export const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
    });
};

export const formatCurrency = (amount) => {
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(amount || 0);
};
