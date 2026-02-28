import React, { useState, useEffect, useContext } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import { AuthContext } from '../context/AuthContext';
import { AlertCircle, Plus, ShieldAlert, AlertTriangle, MessageSquare, X, MapPin, ArrowRight, Activity, Clock } from 'lucide-react';
import GroupCard from '../components/dashboard/GroupCard';
import ChatBox from '../components/dashboard/ChatBox';

const Dashboard = () => {
    const [groups, setGroups] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const { user } = useContext(AuthContext);

    const [activeTab, setActiveTab] = useState('active'); // 'active', 'completed'
    const [feedbackModalOpen, setFeedbackModalOpen] = useState(false);
    const [feedbackText, setFeedbackText] = useState('');
    const [feedbackLoading, setFeedbackLoading] = useState(false);
    const [floatingChatGroupId, setFloatingChatGroupId] = useState(null);


    const fetchMyGroups = async () => {
        try {
            setLoading(true);
            const { data } = await api.get('/tripgroups/my');
            setGroups(data);
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to fetch your groups');
        } finally {
            setLoading(false);
        }
    };

    const handleFeedbackSubmit = async (e) => {
        e.preventDefault();
        if (!feedbackText.trim()) return;

        try {
            setFeedbackLoading(true);
            await api.post('/feedback', { message: feedbackText });
            alert('Thank you for your feedback! The admins will review it.');
            setFeedbackModalOpen(false);
            setFeedbackText('');
        } catch (err) {
            alert(err.response?.data?.message || 'Failed to submit feedback');
        } finally {
            setFeedbackLoading(false);
        }
    };

    useEffect(() => {
        if (user) {
            fetchMyGroups();
        }
    }, [user]);

    if (loading) {
        return (
            <div className="min-h-[90vh] flex items-center justify-center bg-[var(--color-bg-base)] transition-colors duration-300">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500 dark:border-[var(--color-neon-blue)] shadow-md dark:shadow-[0_0_15px_rgba(0,240,255,0.5)]"></div>
            </div>
        );
    }

    const now = new Date();
    const activeGroups = groups.filter(g => new Date(g.departureTime) >= now);
    const completedGroups = groups.filter(g => new Date(g.departureTime) < now);

    const displayGroups = activeTab === 'active' ? activeGroups : completedGroups;

    return (
        <div className="min-h-[90vh] bg-[var(--color-bg-base)] transition-colors duration-300 pt-10 px-4 pb-20 animate-fade-in">
            <div className="max-w-7xl mx-auto">
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
                    <div>
                        <h1 className="text-3xl font-bold text-[var(--color-text-main)] mb-2">Your Commute Groups</h1>
                        <p className="text-[var(--color-text-muted)]">View your active groups and matching status.</p>
                    </div>

                    <div className="flex items-center space-x-3 shrink-0">
                        <button
                            onClick={() => setFeedbackModalOpen(true)}
                            className="bg-[var(--color-surface)] text-[var(--color-text-muted)] hover:text-[var(--color-text-main)] border border-[var(--color-border)] hover:border-gray-400 dark:hover:border-gray-500 px-4 py-3 rounded-full font-medium transition-colors flex items-center hover-lift"
                        >
                            <MessageSquare className="w-4 h-4 mr-2" />
                            Submit Feedback
                        </button>
                        <Link
                            to="/request-commute"
                            className="bg-blue-600 text-white dark:bg-white dark:text-black hover:bg-blue-700 dark:hover:bg-gray-200 px-6 py-3 rounded-full font-bold transition-all shadow-md flex items-center hover-lift"
                        >
                            <Plus className="w-5 h-5 mr-2" />
                            Find Another Ride
                        </Link>
                    </div>
                </div>

                {/* Tabs */}
                <div className="flex space-x-4 mb-8 border-b border-[var(--color-border)]">
                    <button
                        onClick={() => setActiveTab('active')}
                        className={`pb-4 px-2 font-bold transition-colors ${activeTab === 'active' ? 'text-[var(--color-text-main)] border-b-2 border-blue-500 dark:border-[var(--color-neon-blue)]' : 'text-[var(--color-text-muted)] hover:text-[var(--color-text-main)]'}`}
                    >
                        Active Commutes ({activeGroups.length})
                    </button>
                    <button
                        onClick={() => setActiveTab('completed')}
                        className={`pb-4 px-2 font-bold transition-colors ${activeTab === 'completed' ? 'text-[var(--color-text-main)] border-b-2 border-yellow-500' : 'text-[var(--color-text-muted)] hover:text-[var(--color-text-main)]'}`}
                    >
                        Completed ({completedGroups.length})
                    </button>
                </div>

                {/* Trust & Safety Rules Card */}
                <div className="mb-8 glass-panel p-8 rounded-2xl border border-[var(--color-border)] relative overflow-hidden transition-colors">
                    <div className="flex items-start space-x-5 relative z-10">
                        <div className="w-14 h-14 rounded-2xl bg-[var(--color-surface)] flex items-center justify-center border border-[var(--color-border)] flex-shrink-0 shadow-sm">
                            <ShieldAlert className="w-7 h-7 text-red-600 dark:text-red-500" />
                        </div>
                        <div>
                            <h2 className="text-2xl font-bold text-[var(--color-text-main)] mb-3 flex items-center">
                                Community Standards & Accountability
                            </h2>
                            <p className="text-[var(--color-text-muted)] text-base mb-6 max-w-3xl">
                                PoolX relies on trust. To ensure everyone gets to campus on time, we strictly monitor no-shows. Please review these guidelines actively:
                            </p>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                                <div className="bg-[var(--color-surface)] p-5 rounded-xl border border-[var(--color-border)] flex items-start space-x-4 shadow-sm hover-lift cursor-default transition-colors">
                                    <AlertTriangle className="w-6 h-6 text-yellow-600 dark:text-yellow-500 flex-shrink-0 mt-0.5" />
                                    <p className="text-sm text-[var(--color-text-muted)] leading-relaxed"><strong className="text-[var(--color-text-main)] text-base block mb-1">Reporting</strong> You can report a commuter if they fail to show up. Reports are manually verified by Admins.</p>
                                </div>
                                <div className="bg-[var(--color-surface)] p-5 rounded-xl border border-[var(--color-border)] flex items-start space-x-4 shadow-sm hover-lift cursor-default transition-colors">
                                    <ShieldAlert className="w-6 h-6 text-red-600 dark:text-red-500 flex-shrink-0 mt-0.5" />
                                    <p className="text-sm text-[var(--color-text-muted)] leading-relaxed"><strong className="text-[var(--color-text-main)] text-base block mb-1">Termination</strong> Accounts with <strong className="text-red-600 dark:text-red-500">5 lifetime reports</strong> or <strong className="text-red-600 dark:text-red-500">2 reports within 7 days</strong> are permanently banned.</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {error && (
                    <div className="mb-8 bg-red-900/20 border border-red-500/50 p-4 rounded-lg flex items-start">
                        <AlertCircle className="h-5 w-5 text-red-400 mr-2 flex-shrink-0" />
                        <p className="text-sm text-red-200">{error}</p>
                    </div>
                )}

                {displayGroups.length === 0 ? (
                    <div className="glass-panel border border-[var(--color-border)] rounded-2xl p-16 text-center">
                        <div className="w-20 h-20 bg-[var(--color-surface-hover)] rounded-full flex items-center justify-center mx-auto mb-6 border border-[var(--color-border)]">
                            <span className="text-3xl">{activeTab === 'active' ? '🚗' : '🏁'}</span>
                        </div>
                        <h3 className="text-2xl font-bold text-[var(--color-text-main)] mb-3">No {activeTab === 'active' ? 'Active' : 'Completed'} Groups</h3>
                        <p className="text-[var(--color-text-muted)] max-w-md mx-auto mb-8">
                            {activeTab === 'active'
                                ? 'You are not currently part of any commute clusters. Request a commute to get matched with other people nearby!'
                                : 'You do not have any past completed trips yet.'}
                        </p>
                        {activeTab === 'active' && (
                            <Link
                                to="/request-commute"
                                className="inline-flex bg-blue-600 text-white dark:bg-white dark:text-black hover:bg-blue-700 dark:hover:bg-gray-200 px-8 py-3 rounded-full font-bold transition-all shadow-md hover-lift"
                            >
                                Start Matching
                            </Link>
                        )}
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {displayGroups.map(group => (
                            <GroupCard
                                key={group._id}
                                group={group}
                                currentUserId={user._id}
                                isCurrentUserInGroup={true}
                                onLeave={fetchMyGroups}
                                onOpenChat={setFloatingChatGroupId}
                            />
                        ))}
                    </div>
                )}
            </div>

            {/* Feedback Modal */}
            {feedbackModalOpen && (
                <div className="fixed inset-0 bg-black/60 dark:bg-black/80 backdrop-blur-md flex items-center justify-center z-50 p-4">
                    <div className="bg-[var(--color-bg-base)] border border-[var(--color-border)] rounded-2xl w-full max-w-md overflow-hidden animate-fade-in relative shadow-xl">
                        <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-blue-500 dark:via-[#00f0ff] to-transparent"></div>
                        <div className="p-6">
                            <div className="flex justify-between items-center mb-6">
                                <h3 className="text-xl font-bold text-[var(--color-text-main)] flex items-center">
                                    <MessageSquare className="w-5 h-5 text-blue-500 dark:text-[#00f0ff] mr-2" /> Platform Feedback
                                </h3>
                                <button onClick={() => setFeedbackModalOpen(false)} className="text-[var(--color-text-muted)] hover:text-[var(--color-text-main)] transition-colors">
                                    <X className="w-6 h-6" />
                                </button>
                            </div>

                            <p className="text-sm text-[var(--color-text-muted)] mb-6">
                                Let the admins know what you think of PoolX, report bugs, or request new features!
                            </p>

                            <form onSubmit={handleFeedbackSubmit}>
                                <div className="mb-6 hover-lift">
                                    <textarea
                                        className="w-full bg-[var(--color-surface-hover)] border border-[var(--color-border)] rounded-lg p-3 text-[var(--color-text-main)] placeholder-gray-400 dark:placeholder-gray-600 focus:outline-none focus:border-blue-500/50 dark:focus:border-[#00f0ff]/50 focus:ring-1 focus:ring-blue-500/50 dark:focus:ring-[#00f0ff]/50 resize-none h-32 transition-all"
                                        placeholder="Type your feedback here..."
                                        value={feedbackText}
                                        onChange={(e) => setFeedbackText(e.target.value)}
                                        required
                                    ></textarea>
                                </div>
                                <div className="flex justify-end space-x-3">
                                    <button
                                        type="button"
                                        onClick={() => setFeedbackModalOpen(false)}
                                        className="px-4 py-2 rounded-lg text-[var(--color-text-muted)] hover:text-[var(--color-text-main)] border border-[var(--color-border)] hover:bg-[var(--color-surface-hover)] transition-colors font-medium text-sm"
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        type="submit"
                                        disabled={feedbackLoading}
                                        className="px-6 py-2 rounded-lg bg-blue-600 dark:bg-[#00f0ff] hover:bg-blue-700 dark:hover:bg-[#00c0cc] text-white dark:text-black transition-colors font-bold text-sm shadow-md flex items-center hover-lift"
                                    >
                                        {feedbackLoading ? (
                                            <div className="animate-spin rounded-full h-4 w-4 border-t-2 border-b-2 border-current mr-2"></div>
                                        ) : 'Submit'}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            )}

            {/* Floating Chat Window */}
            {floatingChatGroupId && (
                <div className="fixed bottom-6 right-6 w-96 max-w-[calc(100vw-3rem)] h-[500px] max-h-[80vh] bg-[var(--color-bg-base)] border border-[var(--color-border)] rounded-2xl shadow-2xl flex flex-col overflow-hidden z-[100] animate-fade-in hover-lift transition-colors">
                    <div className="flex justify-between items-center p-3 bg-[var(--color-surface-hover)] border-b border-[var(--color-border)]">
                        <h4 className="font-bold text-[var(--color-text-main)] flex items-center">
                            <MessageSquare className="w-4 h-4 mr-2 text-blue-600 dark:text-[#00f0ff]" /> Group Chat
                        </h4>
                        <button
                            onClick={() => setFloatingChatGroupId(null)}
                            className="p-1 text-[var(--color-text-muted)] hover:text-red-500 rounded-lg transition-colors"
                        >
                            <X className="w-5 h-5" />
                        </button>
                    </div>
                    <div className="flex-1 bg-[var(--color-bg-base)] relative p-4 flex flex-col transition-colors">
                        <ChatBox groupId={floatingChatGroupId} currentUserId={user._id} />
                    </div>
                </div>
            )}
        </div>
    );
};

export default Dashboard;
