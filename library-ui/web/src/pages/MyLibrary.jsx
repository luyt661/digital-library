import React from "react";
import CurrentRequestsTab from "../components/loans/CurrentRequestsTab";
import { useQuery } from "@tanstack/react-query";
import { getMemberLibrarySummary } from "../api/myLibraryApi";
import { formatCurrency } from "../components/loans/history/utils";

export default function MyLibrary() {

  const {
    data: summary,
    isLoading,
    isError,
  } = useQuery({
    queryKey: ["librarySummary"],
    queryFn: getMemberLibrarySummary,
  });

  return (
    <main className="max-w-7xl mx-auto px-6 lg:px-16 py-12 min-h-screen font-body-md text-body-md overflow-x-hidden bg-background text-foreground">
      {/* Dashboard Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
        <div>
          <h1 className="font-serif text-4xl text-primary mb-2 font-bold tracking-tight">
            Reservation
          </h1>
          <p className="text-lg text-muted-foreground">
            Manage your borrow requests
          </p>
        </div>
      </div>

      {/* Summary Cards Bento Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-10">
        <div className="bg-card p-6 rounded-xl border border-border flex items-start justify-between shadow-sm hover:shadow-md transition-shadow">
          <div>
            <p className="text-xs font-bold text-muted-foreground uppercase mb-1 tracking-wider">
              Borrowed Books
            </p>
            <h3 className="font-serif text-3xl font-bold text-primary">
              {isLoading
                ? "..."
                : (summary?.activeLoans || 0).toString().padStart(2, "0")}
            </h3>
            <p className="text-[12px] text-primary mt-2 font-medium flex items-center gap-1">
              <span className="material-symbols-outlined text-[14px]">
                auto_stories
              </span>
              View details below
            </p>
          </div>
          <span className="material-symbols-outlined text-primary p-2 bg-primary/10 rounded-lg">
            book
          </span>
        </div>

        <div className="bg-card p-6 rounded-xl border border-border flex items-start justify-between shadow-sm hover:shadow-md transition-shadow">
          <div>
            <p className="text-xs font-bold text-muted-foreground uppercase mb-1 tracking-wider">
              Borrow History
            </p>
            <h3 className="font-serif text-3xl font-bold text-primary">
              {isLoading
                ? "..."
                : (summary?.borrowHistoryCount || 0)
                    .toString()
                    .padStart(2, "0")}
            </h3>
            <p className="text-[12px] text-muted-foreground mt-2 font-medium flex items-center gap-1">
              <span className="material-symbols-outlined text-[14px]">
                history
              </span>
              Lifetime reads
            </p>
          </div>
          <span className="material-symbols-outlined text-muted-foreground p-2 bg-muted rounded-lg">
            history_edu
          </span>
        </div>

        <div className="bg-card p-6 rounded-xl border border-border flex items-start justify-between shadow-sm hover:shadow-md transition-shadow">
          <div>
            <p className="text-xs font-bold text-muted-foreground uppercase mb-1 tracking-wider">
              Outstanding Fines
            </p>
            <h3
              className={`font-serif text-3xl font-bold ${summary?.outstandingFine > 0 ? "text-destructive" : "text-primary"}`}
            >
              {isLoading
                ? "..."
                : formatCurrency(summary?.outstandingFine || 0)}
            </h3>
            <p
              className={`text-[12px] mt-2 font-medium flex items-center gap-1 ${summary?.outstandingFine > 0 ? "text-destructive" : "text-primary"}`}
            >
              <span className="material-symbols-outlined text-[14px]">
                {summary?.outstandingFine > 0 ? "error" : "check_circle"}
              </span>
              {isLoading
                ? "Loading..."
                : summary?.outstandingFine > 0
                  ? "Payment required"
                  : "Account in good standing"}
            </p>
          </div>
          <span
            className={`material-symbols-outlined p-2 rounded-lg ${summary?.outstandingFine > 0 ? "text-destructive bg-destructive/10" : "text-primary bg-primary/10"}`}
          >
            payments
          </span>
        </div>
      </div>

      {/* Content Sections */}
      <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
        <CurrentRequestsTab />
      </div>
    </main>
  );
}
