import React, { useState } from 'react';
import { Card } from '@/components/ui/card';
import { GoogleLogin } from '@react-oauth/google';
import { useNavigate, Link } from 'react-router-dom';
import backgroundPattern from '@/assets/images/background.png';
import brandLogo from '@/assets/images/brand.png';
import { LoadingOverlay } from '@/components/ui/LoadingOverlay';
import { useAuth } from '@/auth/AuthContext';
import { register, loginWithGoogle } from '@/api/authApi';
import { getLandingPath } from '@/auth/authConstants';

export default function Register() {
    const [fullName, setFullName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [error, setError] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const navigate = useNavigate();
    const { login } = useAuth();

    const handleRegister = async (e) => {
        e.preventDefault();
        setError('');

        if (password !== confirmPassword) {
            setError('Password confirmation does not match.');
            return;
        }

        setIsLoading(true);
        try {
            const res = await register({ fullName, email, password, confirmPassword });
            login(res.data);
            navigate(getLandingPath(res.data.role), { replace: true });
        } catch (err) {
            const message = err.response?.status === 409
                ? 'This email is already in use.'
                : 'Registration failed. Please check your details and try again.';
            setError(message);
        } finally {
            setIsLoading(false);
        }
    };

    const handleGoogleSuccess = async (credentialResponse) => {
        try {
            setError('');
            setIsLoading(true);
            const res = await loginWithGoogle(credentialResponse.credential);
            login(res.data);
            navigate(getLandingPath(res.data.role), { replace: true });
        } catch {
            setError('Google registration failed. Please try again.');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-background text-foreground flex flex-col relative font-sans">
            {isLoading && <LoadingOverlay message="Creating your account..." />}

            <div className="fixed inset-0 z-0 overflow-hidden pointer-events-none">
                <div
                    className="w-full h-full bg-cover bg-center opacity-20 dark:opacity-30"
                    style={{ backgroundImage: `url(${backgroundPattern})` }}
                ></div>
                <div className="absolute inset-0 bg-gradient-to-b from-background/40 via-transparent to-background/40"></div>
            </div>

            <main className="flex-grow relative z-10 flex items-center justify-center p-6 md:p-16 h-full">
                <Card className="w-full max-w-md rounded-xl p-8 md:p-12 shadow-xl border-border animate-in fade-in zoom-in-95 duration-500 bg-card/80 backdrop-blur-sm">

                    <div className="flex flex-col items-center text-center mb-10">
                        <div className="w-24 h-24 mb-6">
                            <img
                                src={brandLogo}
                                alt="Library Management System Logo"
                                className="w-full h-full object-contain drop-shadow-md"
                            />
                        </div>
                        <h1 className="text-3xl font-bold text-primary mb-3 tracking-tight font-serif">
                            Create an account
                        </h1>
                        <p className="text-sm text-muted-foreground max-w-[280px]">
                            Join the library and start exploring the collection.
                        </p>
                    </div>

                    <div className="flex flex-col items-center justify-center space-y-4">
                        {error && (
                            <div className="text-sm text-destructive font-medium bg-destructive/10 px-4 py-2 rounded-md w-full text-center">
                                {error}
                            </div>
                        )}

                        <form onSubmit={handleRegister} className="w-full space-y-3">
                            <div>
                                <input
                                    type="text"
                                    placeholder="Full name"
                                    value={fullName}
                                    onChange={(e) => setFullName(e.target.value)}
                                    required
                                    minLength={2}
                                    maxLength={100}
                                    className="w-full h-11 px-4 bg-background border border-border rounded-lg text-sm focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all"
                                />
                            </div>
                            <div>
                                <input
                                    type="email"
                                    placeholder="Email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    required
                                    className="w-full h-11 px-4 bg-background border border-border rounded-lg text-sm focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all"
                                />
                            </div>
                            <div>
                                <input
                                    type="password"
                                    placeholder="Password"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    required
                                    className="w-full h-11 px-4 bg-background border border-border rounded-lg text-sm focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all"
                                />
                            </div>
                            <div>
                                <input
                                    type="password"
                                    placeholder="Confirm password"
                                    value={confirmPassword}
                                    onChange={(e) => setConfirmPassword(e.target.value)}
                                    required
                                    className="w-full h-11 px-4 bg-background border border-border rounded-lg text-sm focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all"
                                />
                            </div>
                            <button
                                type="submit"
                                disabled={isLoading}
                                className="w-full h-11 bg-primary text-primary-foreground rounded-lg text-sm font-bold hover:opacity-90 transition-opacity disabled:opacity-50"
                            >
                                Sign up
                            </button>
                        </form>

                        <div className="w-full flex items-center gap-3 my-2">
                            <div className="flex-1 h-px bg-border"></div>
                            <span className="text-xs text-muted-foreground font-medium">Or</span>
                            <div className="flex-1 h-px bg-border"></div>
                        </div>

                        <div className="w-full flex justify-center">
                            <GoogleLogin
                                onSuccess={handleGoogleSuccess}
                                onError={() => {
                                    setError('Google registration failed. Please try again.');
                                }}
                                useOneTap
                                theme="filled_blue"
                                shape="pill"
                                size="large"
                                width="300"
                                text="continue_with"
                            />
                        </div>
                    </div>

                    <div className="mt-8 text-center">
                        <p className="text-sm text-muted-foreground">
                            Already have an account?{' '}
                            <Link to="/login" className="text-primary font-bold hover:underline">
                                Sign in
                            </Link>
                        </p>
                    </div>
                </Card>
            </main>
        </div>
    );
}
