import React from 'react';
import { Outlet } from 'react-router-dom';
import Header from '@/components/common/Header';
import Footer from '@/components/common/Footer';

export default function MemberLayout() {
    return (
        <div className="font-sans text-foreground selection:bg-primary/20 selection:text-primary min-h-screen flex flex-col">
            <Header />
            
            {/* Main Content Canvas with padding-top to account for fixed Header + SubNav (72px + 48px = 120px) */}
            <main className="flex-grow pt-[120px] min-h-screen">
                <Outlet />
            </main>
            
            <Footer />
        </div>
    );
}
