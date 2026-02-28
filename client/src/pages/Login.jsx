import React, { useState, useContext, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { LogIn, AlertCircle } from 'lucide-react';

const Login = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [localError, setLocalError] = useState('');

    const { login, user, loading, error } = useContext(AuthContext);
    const navigate = useNavigate();
    const location = useLocation();

    const from = location.state?.from?.pathname || '/dashboard';

    useEffect(() => {
        if (user) {
            if (user.isAdmin) {
                navigate('/admin', { replace: true });
            } else {
                navigate(from, { replace: true });
            }
        }
    }, [user, navigate, from]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLocalError('');
        if (!email || !password) {
            return setLocalError('Please fill in all fields');
        }
        const result = await login(email, password);
        if (!result.success) {
            setLocalError(result.error);
        }
    };

    return (
        <div className="min-h-[90vh] flex items-center justify-center p-4 animate-fade-in bg-[var(--color-bg-base)] transition-colors duration-300">
            <div className="max-w-md w-full glass-panel rounded-2xl overflow-hidden relative shadow-sm">
                <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/10 dark:bg-blue-600/20 blur-[50px] pointer-events-none"></div>
                <div className="absolute bottom-0 left-0 w-32 h-32 bg-[var(--color-neon-blue)]/10 blur-[50px] pointer-events-none"></div>

                <div className="p-8 relative z-10">
                    <div className="text-center mb-8">
                        <div className="mx-auto w-16 h-16 bg-[var(--color-surface)] rounded-full flex items-center justify-center border border-[var(--color-border)] mb-4 glow-effect hover-lift cursor-pointer shadow-sm">
                            <LogIn className="h-8 w-8 text-[var(--color-neon-blue)]" />
                        </div>
                        <h2 className="text-3xl font-bold tracking-tight text-[var(--color-text-main)] mb-2">Welcome Back</h2>
                        <p className="text-[var(--color-text-muted)]">Sign in to find your commute cluster</p>
                    </div>

                    {(localError || error) && (
                        <div className="mb-6 bg-red-900/20 border border-red-500/50 p-4 rounded-lg flex items-start">
                            <AlertCircle className="h-5 w-5 text-red-400 mr-3 flex-shrink-0 mt-0.5" />
                            <p className="text-sm text-red-200">{localError || error}</p>
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="space-y-6">
                        <div className="space-y-1.5 hover-lift">
                            <label className="block text-sm font-medium text-[var(--color-text-muted)]">Email Address</label>
                            <input
                                type="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                className="w-full px-4 py-3 bg-[var(--color-surface)] text-[var(--color-text-main)] rounded-lg border border-[var(--color-border)] focus:border-[var(--color-neon-blue)] focus:ring-1 focus:ring-[var(--color-neon-blue)] outline-none transition-all placeholder:text-gray-400 dark:placeholder:text-gray-600"
                                placeholder="name@email.com"
                            />
                        </div>

                        <div className="space-y-1.5 hover-lift">
                            <label className="block text-sm font-medium text-[var(--color-text-muted)]">Password</label>
                            <input
                                type="password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                className="w-full px-4 py-3 bg-[var(--color-surface)] text-[var(--color-text-main)] rounded-lg border border-[var(--color-border)] focus:border-[var(--color-neon-blue)] focus:ring-1 focus:ring-[var(--color-neon-blue)] outline-none transition-all placeholder:text-gray-400 dark:placeholder:text-gray-600"
                                placeholder="••••••••"
                            />
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full bg-blue-600 text-white dark:bg-white dark:text-black hover:bg-blue-700 dark:hover:bg-gray-200 font-bold py-3.5 px-4 rounded-lg transition-all shadow-md  disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center mt-4 hover-lift"
                        >
                            {loading ? (
                                <div className="animate-spin rounded-full h-5 w-5 border-t-2 border-b-2 border-current"></div>
                            ) : (
                                'Sign In'
                            )}
                        </button>
                    </form>

                    <div className="mt-8 text-center text-sm">
                        <span className="text-[var(--color-text-muted)]">Don't have an account? </span>
                        <Link to="/register" className="font-bold text-[var(--color-text-main)] hover:text-[var(--color-neon-blue)] transition-colors underline decoration-[var(--color-border)] underline-offset-4">
                            Sign up now
                        </Link>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Login;
