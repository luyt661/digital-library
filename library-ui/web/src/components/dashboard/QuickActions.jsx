import React from 'react';
import { useNavigate, useOutletContext } from 'react-router-dom';

export default function QuickActions() {
    const navigate = useNavigate();
    const { openAddBookModal } = useOutletContext();

    return (
        <div className="bg-card border border-border rounded-xl p-6 flex flex-col justify-between shadow-sm h-full">
            <div>
                <h4 className="text-[20px] font-bold text-primary mb-6">Quick Actions</h4>
                <div className="grid grid-cols-2 gap-4">
                    <button 
                        onClick={openAddBookModal}
                        className="flex flex-col items-center gap-3 p-4 bg-muted/30 border border-border rounded-xl hover:bg-primary hover:border-primary hover:text-primary-foreground transition-all group"
                    >
                        <span className="material-symbols-outlined text-primary group-hover:text-primary-foreground">add_circle</span>
                        <span className="text-xs font-bold uppercase tracking-wider">Add Book</span>
                    </button>
                    <button 
                        onClick={() => navigate('/dashboard/settings')}
                        className="flex flex-col items-center gap-3 p-4 bg-muted/30 border border-border rounded-xl hover:bg-primary hover:border-primary hover:text-primary-foreground transition-all group"
                    >
                        <span className="material-symbols-outlined text-primary group-hover:text-primary-foreground">person_add</span>
                        <span className="text-xs font-bold uppercase tracking-wider">New User</span>
                    </button>
                    <button className="flex flex-col items-center gap-3 p-4 bg-muted/30 border border-border rounded-xl hover:bg-primary hover:border-primary hover:text-primary-foreground transition-all group">
                        <span className="material-symbols-outlined text-primary group-hover:text-primary-foreground">qr_code_scanner</span>
                        <span className="text-xs font-bold uppercase tracking-wider">Scan Book</span>
                    </button>
                    <button className="flex flex-col items-center gap-3 p-4 bg-muted/30 border border-border rounded-xl hover:bg-primary hover:border-primary hover:text-primary-foreground transition-all group">
                        <span className="material-symbols-outlined text-primary group-hover:text-primary-foreground">file_download</span>
                        <span className="text-xs font-bold uppercase tracking-wider">Export Data</span>
                    </button>
                </div>
            </div>
            {/* Note: The prompt requested to remove the 'AI-powered inventory assistant' banner, so it's omitted here */}
        </div>
    );
}
