import React from 'react';
import HeroSection from '@/components/home/HeroSection';
import ReadingStats from '@/components/home/ReadingStats';
import TrendingBooks from '@/components/home/TrendingBooks';
import CategoryGrid from '@/components/home/CategoryGrid';
import LatestArrivals from '@/components/home/LatestArrivals';
import DueReminders from '@/components/home/DueReminders';

export default function Home() {
    return (
        <div className="max-w-7xl mx-auto px-6 lg:px-16 py-8 space-y-16">
            <HeroSection />
            <ReadingStats />
            <TrendingBooks />
            
            <div className="grid lg:grid-cols-3 gap-12">
                {/* Left & Center Content: Categories and New Adds */}
                <div className="lg:col-span-2 space-y-16">
                    <CategoryGrid />
                    <LatestArrivals />
                </div>
                
                {/* Right Sidebar: Upcoming Due Dates */}
                <div>
                    <DueReminders />
                </div>
            </div>
        </div>
    );
}
