import React from 'react';
import { Link } from 'react-router-dom';
import { Map, Zap, Users, ShieldCheck } from 'lucide-react';

const Home = () => {
    return (
        <div className="animate-fade-in bg-[var(--color-bg-base)] min-h-[90vh] text-[var(--color-text-main)] transition-colors duration-300">
            {/* Hero Section */}
            <section className="relative overflow-hidden py-24 sm:py-32 border-b border-[var(--color-border)]">
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-blue-500/10 dark:bg-blue-600/20 rounded-full blur-[120px] pointer-events-none"></div>
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10">
                    <div className="inline-flex items-center px-4 py-2 rounded-full border border-[var(--color-border)] dark:bg-white/5 bg-black/5 backdrop-blur-md mb-8 hover-lift cursor-pointer">
                        <Zap className="h-4 w-4 text-[var(--color-neon-blue)] mr-2" />
                        <span className="text-sm font-medium tracking-wide">The New Way to Commute</span>
                    </div>
                    <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight mb-8 text-[var(--color-text-main)]">
                        Commuters Move <br className="hidden md:block" />
                        <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-cyan-500 dark:from-blue-400 dark:to-[#00f0ff] dark:drop-shadow-[0_0_10px_rgba(0,240,255,0.4)]">Together.</span>
                    </h1>
                    <p className="text-xl text-[var(--color-text-muted)] max-w-2xl mx-auto leading-relaxed mb-12">
                        Match instantly with people heading your way. Split cab fares automatically, travel securely, and make every ride count.
                    </p>
                    <div className="flex flex-col sm:flex-row justify-center gap-6">
                        <Link to="/register" className="bg-blue-600 text-white dark:bg-white dark:text-black hover:bg-blue-700 dark:hover:bg-gray-200 font-bold px-8 py-4 rounded-full text-lg transition-all shadow-[0_0_15px_rgba(59,130,246,0.3)] dark:shadow-[0_0_20px_rgba(255,255,255,0.15)] hover:shadow-[0_0_25px_rgba(59,130,246,0.5)] dark:hover:shadow-[0_0_25px_rgba(255,255,255,0.3)] hover-lift">
                            Get Started
                        </Link>
                        <Link to="/login" className="border border-[var(--color-border)] bg-[var(--color-surface)] hover:bg-[var(--color-surface-hover)] text-[var(--color-text-main)] font-bold px-8 py-4 rounded-full text-lg transition-all hover-lift">
                            Sign In
                        </Link>
                    </div>
                </div>
            </section>

            {/* Features Section */}
            <section className="py-24 bg-[var(--color-surface-hover)] border-t border-[var(--color-border)]">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="grid md:grid-cols-3 gap-8">
                        <FeatureCard
                            icon={<ShieldCheck className="h-8 w-8 text-[#00f0ff]" />}
                            title="Verified Safety"
                            description="Secure authentication logic. Your privacy is protected until a match is confirmed."
                        />
                        <FeatureCard
                            icon={<Map className="h-8 w-8 text-blue-400" />}
                            title="Smart Routing"
                            description="Our engine groups you with 3-4 other commuters taking similar routes at the exact same time."
                        />
                        <FeatureCard
                            icon={<Users className="h-8 w-8 text-purple-400" />}
                            title="Split the Cost"
                            description="Turn an expensive solo cab ride into an affordable commute by automatically splitting the fare."
                        />
                    </div>
                </div>
            </section>
        </div>
    );
};

const FeatureCard = ({ icon, title, description }) => (
    <div className="glass-panel text-[var(--color-text-main)] p-8 rounded-2xl hover:border-gray-400 dark:hover:border-[#444] transition-colors group hover-lift cursor-pointer">
        <div className="w-16 h-16 rounded-xl bg-blue-50 dark:bg-[#1a1a1a] border border-blue-100 dark:border-[#333] flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
            {icon}
        </div>
        <h3 className="text-2xl font-bold mb-4">{title}</h3>
        <p className="text-[var(--color-text-muted)] leading-relaxed text-lg">{description}</p>
    </div>
);

export default Home;
