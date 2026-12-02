import React from 'react';
import { Link } from 'react-router-dom';
import { Card } from '@/components/ui/card';
import { useAuth } from '@/auth/AuthContext';
import { getLandingPath } from '@/auth/authConstants';

export default function Forbidden() {
  const { role } = useAuth();

  return (
    <div className="min-h-screen bg-background text-foreground flex items-center justify-center p-6 font-sans">
      <Card className="w-full max-w-md rounded-xl p-8 md:p-12 shadow-xl border-border text-center">
        <div className="mb-6">
          <div className="w-20 h-20 mx-auto bg-destructive/10 rounded-full flex items-center justify-center mb-4">
            <span className="text-4xl font-bold text-destructive">403</span>
          </div>
          <h1 className="text-2xl font-bold text-foreground mb-2">Access Denied</h1>
          <p className="text-muted-foreground text-sm">
            You do not have permission to access this page.
          </p>
        </div>

        <div className="flex flex-col gap-3">
          <Link
            to={getLandingPath(role)}
            className="inline-flex items-center justify-center px-6 py-2.5 bg-primary text-primary-foreground rounded-full text-sm font-bold hover:opacity-90 transition-opacity"
          >
            Go back
          </Link>
        </div>
      </Card>
    </div>
  );
}
