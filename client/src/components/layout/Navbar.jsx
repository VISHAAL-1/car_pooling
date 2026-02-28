import React, { useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';
import { ThemeContext } from '../../context/ThemeContext';
import { Car, LogOut, Search, Moon, Sun } from 'lucide-react';

const Navbar = () => {
    const { user, logout } = useContext(AuthContext);
    const { theme, toggleTheme } = useContext(ThemeContext);
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    return (
        <nav className="border-b border-[var(--color-border)] sticky top-0 z-50 glass-panel transition-colors duration-300 bg-[var(--color-surface)]/80 dark:bg-[var(--color-surface)]/70">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex justify-between h-16">
                    <div className="flex items-center">
                        <Link to="/" className="flex items-center space-x-2 group hover-lift">
                            <Car className="h-8 w-8 text-[var(--color-text-main)] group-hover:text-[var(--color-neon-blue)] transition-colors duration-300 dark:drop-shadow-[0_0_8px_rgba(0,240,255,0.8)]" />
                            <span className="text-xl font-bold tracking-wider text-[var(--color-text-main)]">
                                POOL<span className="text-[var(--color-neon-blue)] glow-effect">X</span>
                            </span>
                        </Link>
                    </div>

                    <div className="flex items-center space-x-4">
                        {/* Theme Toggle Button */}
                        <button
                            onClick={toggleTheme}
                            className="p-2 mr-2 rounded-full text-[var(--color-text-muted)] hover:text-[var(--color-text-main)] hover:bg-[var(--color-surface-hover)] transition-all hover-lift"
                            aria-label="Toggle theme"
                        >
                            {theme === 'dark' ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
                        </button>
                        {user ? (
                            <>
                                {user.isAdmin ? (
                                    <Link to="/admin" className="text-red-400 font-bold hover:text-red-300 px-3 py-2 rounded-md transition-colors hover:bg-red-500/10 border border-transparent hover:border-red-500/30">
                                        Admin Panel
                                    </Link>
                                ) : (
                                    <>
                                        <Link to="/dashboard" className="text-[var(--color-text-muted)] hover:text-[var(--color-text-main)] px-3 py-2 rounded-md font-medium transition-colors hover:bg-[var(--color-surface-hover)]">
                                            Dashboard
                                        </Link>
                                        <Link to="/request-commute" className="flex items-center space-x-1 text-white dark:text-black bg-blue-600 dark:bg-white hover:bg-blue-700 dark:hover:bg-gray-200 px-4 py-2 rounded-full font-bold transition-all hover-lift shadow-[0_0_10px_rgba(59,130,246,0.2)] dark:shadow-[0_0_10px_rgba(255,255,255,0.2)] dark:hover:shadow-[0_0_15px_rgba(255,255,255,0.4)]">
                                            <Search className="h-4 w-4" />
                                            <span>Find Ride</span>
                                        </Link>
                                    </>
                                )}

                                <div className="flex items-center space-x-3 ml-4 pl-4 border-l border-[var(--color-border)]">
                                    <div className="flex items-center space-x-2 text-sm text-[var(--color-text-muted)]">
                                        <div className="h-8 w-8 rounded-full bg-gradient-to-tr from-blue-500 to-cyan-400 dark:from-blue-600 dark:to-[#00f0ff] flex items-center justify-center text-white font-bold dark:shadow-[0_0_8px_rgba(0,240,255,0.5)]">
                                            {user.name.charAt(0).toUpperCase()}
                                        </div>
                                        <span className="hidden sm:block font-medium">{user.name}</span>
                                    </div>
                                    <button
                                        onClick={handleLogout}
                                        className="p-2 text-[var(--color-text-muted)] hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-full transition-colors"
                                        title="Logout"
                                    >
                                        <LogOut className="h-5 w-5" />
                                    </button>
                                </div>
                            </>
                        ) : (
                            <>
                                <Link to="/login" className="text-[var(--color-text-muted)] hover:text-[var(--color-text-main)] px-3 py-2 rounded-md font-medium transition-colors">
                                    Log in
                                </Link>
                                <Link to="/register" className="text-white dark:text-black bg-blue-600 dark:bg-white hover:bg-blue-700 dark:hover:bg-gray-200 px-5 py-2 rounded-full font-bold transition-all hover-lift shadow-[0_0_10px_rgba(59,130,246,0.2)] dark:shadow-[0_0_10px_rgba(255,255,255,0.2)] dark:hover:shadow-[0_0_15px_rgba(255,255,255,0.4)]">
                                    Sign up
                                </Link>
                            </>
                        )}
                    </div>
                </div>
            </div>
        </nav>
    );
};

export default Navbar;
