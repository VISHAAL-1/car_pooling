import React, { useState, useContext, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { UserPlus, AlertCircle } from 'lucide-react';

const Register = () => {
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        password: '',
        confirmPassword: '',
        phone: '',
    });
    const [localError, setLocalError] = useState('');

    const { register, user, loading, error } = useContext(AuthContext);
    const navigate = useNavigate();

    useEffect(() => {
        if (user) {
            navigate('/dashboard');
        }
    }, [user, navigate]);

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLocalError('');

        if (formData.password !== formData.confirmPassword) {
            return setLocalError('Passwords do not match');
        }

        if (!formData.name || !formData.email || !formData.password) {
            return setLocalError('Please fill in all required fields');
        }

        const result = await register({
            name: formData.name,
            email: formData.email,
            password: formData.password,
            phone: formData.phone
        });

        if (!result.success) {
            setLocalError(result.error);
        }
    };

    return (
        <div className="py-12 flex items-center justify-center min-h-[90vh] px-4 animate-fade-in sm:px-6 lg:px-8 bg-[var(--color-bg-base)] transition-colors duration-300">
            <div className="max-w-2xl w-full glass-panel rounded-2xl overflow-hidden relative border border-[var(--color-border)] shadow-sm">
                <div className="absolute -top-24 -left-24 w-64 h-64 bg-blue-500/10 dark:bg-blue-600/10 blur-[80px] pointer-events-none"></div>
                <div className="absolute -bottom-24 -right-24 w-64 h-64 bg-purple-500/10 dark:bg-purple-600/10 blur-[80px] pointer-events-none"></div>

                <div className="p-10 relative z-10">
                    <div className="text-center mb-10">
                        <div className="mx-auto w-16 h-16 bg-[var(--color-surface)] rounded-full flex items-center justify-center border border-[var(--color-border)] mb-4 glow-effect hover-lift cursor-pointer shadow-sm">
                            <UserPlus className="h-8 w-8 text-[var(--color-neon-blue)]" />
                        </div>
                        <h2 className="text-3xl font-bold tracking-tight text-[var(--color-text-main)] mb-2">Join PoolX</h2>
                        <p className="text-[var(--color-text-muted)]">Match intelligently with fellow daily commuters</p>
                    </div>

                    {(localError || error) && (
                        <div className="mb-8 bg-red-900/20 border border-red-500/50 p-4 rounded-lg flex items-start">
                            <AlertCircle className="h-5 w-5 text-red-400 mr-3 flex-shrink-0 mt-0.5" />
                            <p className="text-sm text-red-200">{localError || error}</p>
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="space-y-6 flex flex-col items-center max-w-lg mx-auto w-full">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 w-full">
                            <div className="space-y-1.5 hover-lift">
                                <label className="block text-sm font-medium text-[var(--color-text-muted)]">Full Name *</label>
                                <input
                                    type="text"
                                    name="name"
                                    value={formData.name}
                                    onChange={handleChange}
                                    className="w-full px-4 py-3 bg-[var(--color-surface)] text-[var(--color-text-main)] rounded-lg border border-[var(--color-border)] focus:border-[var(--color-neon-blue)] focus:ring-1 focus:ring-[var(--color-neon-blue)] outline-none transition-all placeholder:text-gray-400 dark:placeholder:text-gray-600"
                                    placeholder="John Doe"
                                />
                            </div>
                            <div className="space-y-1.5 hover-lift">
                                <label className="block text-sm font-medium text-[var(--color-text-muted)]">Email Address *</label>
                                <input
                                    type="email"
                                    name="email"
                                    value={formData.email}
                                    onChange={handleChange}
                                    className="w-full px-4 py-3 bg-[var(--color-surface)] text-[var(--color-text-main)] rounded-lg border border-[var(--color-border)] focus:border-[var(--color-neon-blue)] focus:ring-1 focus:ring-[var(--color-neon-blue)] outline-none transition-all placeholder:text-gray-400 dark:placeholder:text-gray-600"
                                    placeholder="name@email.com"
                                />
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 w-full">
                            <div className="space-y-1.5 md:col-span-2 hover-lift">
                                <label className="block text-sm font-medium text-[var(--color-text-muted)]">Phone Number (req for matches) *</label>
                                <input
                                    type="text"
                                    name="phone"
                                    required
                                    value={formData.phone}
                                    onChange={handleChange}
                                    className="w-full px-4 py-3 bg-[var(--color-surface)] text-[var(--color-text-main)] rounded-lg border border-[var(--color-border)] focus:border-[var(--color-neon-blue)] focus:ring-1 focus:ring-[var(--color-neon-blue)] outline-none transition-all placeholder:text-gray-400 dark:placeholder:text-gray-600"
                                    placeholder="+91 9876543210"
                                />
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 w-full">
                            <div className="space-y-1.5 hover-lift">
                                <label className="block text-sm font-medium text-[var(--color-text-muted)]">Password *</label>
                                <input
                                    type="password"
                                    name="password"
                                    value={formData.password}
                                    onChange={handleChange}
                                    className="w-full px-4 py-3 bg-[var(--color-surface)] text-[var(--color-text-main)] rounded-lg border border-[var(--color-border)] focus:border-[var(--color-neon-blue)] focus:ring-1 focus:ring-[var(--color-neon-blue)] outline-none transition-all placeholder:text-gray-400 dark:placeholder:text-gray-600"
                                    placeholder="••••••••"
                                />
                            </div>
                            <div className="space-y-1.5 hover-lift">
                                <label className="block text-sm font-medium text-[var(--color-text-muted)]">Confirm Password *</label>
                                <input
                                    type="password"
                                    name="confirmPassword"
                                    value={formData.confirmPassword}
                                    onChange={handleChange}
                                    className="w-full px-4 py-3 bg-[var(--color-surface)] text-[var(--color-text-main)] rounded-lg border border-[var(--color-border)] focus:border-[var(--color-neon-blue)] focus:ring-1 focus:ring-[var(--color-neon-blue)] outline-none transition-all placeholder:text-gray-400 dark:placeholder:text-gray-600"
                                    placeholder="••••••••"
                                />
                            </div>
                        </div>

                        <div className="w-full pt-4">
                            <button
                                type="submit"
                                disabled={loading}
                                className="w-full bg-blue-600 text-white dark:bg-white dark:text-black hover:bg-blue-700 dark:hover:bg-gray-200 font-bold py-3.5 px-4 rounded-lg transition-all shadow-md disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center hover-lift"
                            >
                                {loading ? (
                                    <div className="animate-spin rounded-full h-5 w-5 border-t-2 border-b-2 border-current"></div>
                                ) : (
                                    'Create Secure Account'
                                )}
                            </button>
                        </div>
                    </form>

                    <p className="mt-8 text-center text-sm text-[var(--color-text-muted)]">
                        Already have an account?{' '}
                        <Link to="/login" className="font-bold text-[var(--color-text-main)] hover:text-[var(--color-neon-blue)] transition-colors underline decoration-[var(--color-border)] underline-offset-4 pointer-events-auto">
                            Sign in here
                        </Link>
                    </p>
                </div>
            </div>
        </div>
    );
};

export default Register;
