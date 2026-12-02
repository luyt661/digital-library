import React from 'react';
import TotalBooksCard from '@/components/dashboard/TotalBooksCard';
import RegisteredMembersCard from '@/components/dashboard/RegisteredMembersCard';
import ActiveLoansCard from '@/components/dashboard/ActiveLoansCard';
import ReturnedTodayCard from '@/components/dashboard/ReturnedTodayCard';
import OverdueLoansCard from '@/components/dashboard/OverdueLoansCard';
import PendingRequestsCard from '@/components/dashboard/PendingRequestsCard';
import BorrowingStatisticsChart from '@/components/dashboard/BorrowingStatisticsChart';
import BookCategoriesChart from '@/components/dashboard/BookCategoriesChart';
import MostBorrowedBooksTable from '@/components/dashboard/MostBorrowedBooksTable';
import RecentlyAddedBooks from '@/components/dashboard/RecentlyAddedBooks';
import BorrowRequestsList from '@/components/dashboard/BorrowRequestsList';
import NearingDueDateList from '@/components/dashboard/NearingDueDateList';
import QuickActions from '@/components/dashboard/QuickActions';
import SystemHealthPanel from '@/components/dashboard/SystemHealthPanel';
import dayjs from 'dayjs';

export default function AdminDashboard() {
    const today = dayjs().format('dddd, MMMM D, YYYY');

    return (
        <div className="flex flex-col animate-in fade-in duration-500">
            {/* Welcome Section */}
            <section className="mb-10 flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
                <div>
                    <h2 className="text-3xl font-bold text-primary tracking-tight">Good morning, Librarian</h2>
                    <p className="text-muted-foreground mt-1">Today is {today}. Here's what's happening today.</p>
                </div>
                <div className="flex gap-2 bg-card rounded-lg p-1 border border-border shadow-sm">
                    <button className="px-4 py-2 text-sm rounded-md bg-background shadow-sm font-semibold">Overview</button>
                    <button className="px-4 py-2 text-sm rounded-md text-muted-foreground hover:bg-background/50 transition-colors">Reports</button>
                </div>
            </section>

            {/* KPI Cards Grid */}
            <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-6 mb-10">
                <TotalBooksCard />
                <RegisteredMembersCard />
                <ActiveLoansCard />
                <ReturnedTodayCard />
                <OverdueLoansCard />
                <PendingRequestsCard />
            </section>

            {/* Charts Row */}
            <section className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-10">
                <BorrowingStatisticsChart />
                <BookCategoriesChart />
            </section>

            {/* Main Content Row */}
            <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 mb-10">
                <MostBorrowedBooksTable />
                <RecentlyAddedBooks />
            </div>

            {/* Actionable Row */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-10">
                <BorrowRequestsList />
                <NearingDueDateList />
            </div>

            {/* Sidebar/Footer Extras */}
            <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Note: The prompt instructed to re-grid to 2 columns and remove Recent Activities */}
                <QuickActions />
                <SystemHealthPanel />
            </section>
        </div>
    );
}
