import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ShieldAlert, Trash2, Users, Search, Flag, Check, X, Phone, Star, MessageSquare } from 'lucide-react';
import api from '../services/api';

const AdminDashboard = () => {
    const [users, setUsers] = useState([]);
    const [reports, setReports] = useState([]);
    const [flaggedNumbers, setFlaggedNumbers] = useState([]);
    const [feedbacks, setFeedbacks] = useState([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [activeTab, setActiveTab] = useState('users'); // 'users', 'reports', 'flagged', 'feedback'
    const navigate = useNavigate();

    const userInfo = JSON.parse(localStorage.getItem('userInfo'));

    useEffect(() => {
        if (!userInfo || !userInfo.isAdmin) {
            navigate('/dashboard');
            return;
        }

        const fetchData = async () => {
            try {
                const [usersRes, reportsRes, flaggedRes, feedbackRes] = await Promise.all([
                    api.get('/admin/users'),
                    api.get('/admin/reports/pending'),
                    api.get('/admin/flagged-numbers'),
                    api.get('/feedback')
                ]);
                setUsers(usersRes.data);
                setReports(reportsRes.data);
                setFlaggedNumbers(flaggedRes.data);
                setFeedbacks(feedbackRes.data);
            } catch (err) {
                console.error("Failed to fetch admin data", err);
            }
        };

        fetchData();
    }, [navigate, userInfo]);

    const handleDelete = async (userId, userName) => {
        if (window.confirm(`Force terminate user: ${userName}? This will flag their account and prevent them from logging in.`)) {
            try {
                await api.delete(`/admin/users/${userId}`);
                setUsers(users.map(u => u._id === userId ? { ...u, isTerminated: true } : u));
                // Refetch flagged numbers as a new terminal record was created
                const updatedFlagged = await api.get('/admin/flagged-numbers');
                setFlaggedNumbers(updatedFlagged.data);
            } catch (err) {
                alert(err.response?.data?.message || 'Failed to terminate user');
            }
        }
    };

    const handleReportAction = async (reportId, action) => {
        try {
            await api.post(`/admin/reports/${reportId}/${action}`);
            setReports(reports.filter(r => r._id !== reportId));

            // If verified, reload users in case they crossed the termination threshold
            if (action === 'verify') {
                const { data } = await api.get('/admin/users');
                setUsers(data);
            }
        } catch (err) {
            alert(err.response?.data?.message || `Failed to ${action} report`);
        }
    };

    const getFilteredData = (data, searchFields) => {
        return data.filter(item =>
            searchFields.some(field => {
                const val = field.split('.').reduce((o, i) => o?.[i], item);
                return val && val.toLowerCase().includes(searchTerm.toLowerCase());
            })
        );
    };

    return (
        <div className="max-w-6xl mx-auto pt-10 px-4 pb-20 animate-fade-in transition-colors duration-300">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
                <div className="flex items-center space-x-3">
                    <div className="w-12 h-12 rounded-xl bg-red-100 dark:bg-red-500/10 flex items-center justify-center border border-red-200 dark:border-red-500/30 shadow-sm dark:shadow-[0_0_20px_rgba(239,68,68,0.2)]">
                        <ShieldAlert className="w-6 h-6 text-red-600 dark:text-red-500" />
                    </div>
                    <div>
                        <h1 className="text-3xl font-bold text-[var(--color-text-main)] tracking-tight">System Administration</h1>
                        <p className="text-[var(--color-text-muted)] mt-1">Manage platform users and active commutations.</p>
                    </div>
                </div>

                {/* Search Bar */}
                <div className="relative w-full md:w-72 hover-lift">
                    <input
                        type="text"
                        placeholder="Search users..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full bg-[var(--color-surface)] border border-[var(--color-border)] rounded-lg pl-10 pr-4 py-2.5 text-[var(--color-text-main)] placeholder-gray-400 dark:placeholder-gray-500 focus:outline-none focus:border-red-500/50 focus:ring-1 focus:ring-red-500/50 transition-all shadow-sm"
                    />
                    <Search className="w-5 h-5 text-gray-400 dark:text-gray-500 absolute left-3 top-3" />
                </div>
            </div>

            {/* Stats Overview */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
                <div onClick={() => setActiveTab('users')} className={`cursor-pointer glass-panel p-5 rounded-2xl border transition-all flex items-center space-x-4 hover-lift ${activeTab === 'users' ? 'border-blue-500 dark:border-[#00f0ff] shadow-md dark:shadow-[0_0_15px_rgba(0,240,255,0.15)] bg-blue-50 dark:bg-[#00f0ff]/5' : 'border-[var(--color-border)] hover:border-gray-400 dark:hover:border-gray-500'}`}>
                    <div className="bg-white dark:bg-[#111] p-3 rounded-xl border border-[var(--color-border)] shadow-sm">
                        <Users className="w-6 h-6 text-blue-500 dark:text-[#00f0ff]" />
                    </div>
                    <div>
                        <p className="text-sm text-[var(--color-text-muted)] font-medium">All Users</p>
                        <p className="text-2xl font-bold text-[var(--color-text-main)]">{users.length}</p>
                    </div>
                </div>

                <div onClick={() => setActiveTab('reports')} className={`cursor-pointer glass-panel p-5 rounded-2xl border transition-all flex items-center space-x-4 hover-lift ${activeTab === 'reports' ? 'border-yellow-500 shadow-md dark:shadow-[0_0_15px_rgba(234,179,8,0.15)] bg-yellow-50 dark:bg-yellow-500/5' : 'border-[var(--color-border)] hover:border-gray-400 dark:hover:border-gray-500'}`}>
                    <div className="bg-white dark:bg-[#111] p-3 rounded-xl border border-[var(--color-border)] shadow-sm">
                        <Flag className="w-6 h-6 text-yellow-500" />
                    </div>
                    <div>
                        <p className="text-sm text-[var(--color-text-muted)] font-medium">Pending Reports</p>
                        <p className="text-2xl font-bold text-[var(--color-text-main)]">{reports.length}</p>
                    </div>
                </div>

                <div onClick={() => setActiveTab('flagged')} className={`cursor-pointer glass-panel p-5 rounded-2xl border transition-all flex items-center space-x-4 hover-lift ${activeTab === 'flagged' ? 'border-red-500 shadow-md dark:shadow-[0_0_15px_rgba(239,68,68,0.15)] bg-red-50 dark:bg-red-500/5' : 'border-[var(--color-border)] hover:border-gray-400 dark:hover:border-gray-500'}`}>
                    <div className="bg-white dark:bg-[#111] p-3 rounded-xl border border-[var(--color-border)] shadow-sm">
                        <Phone className="w-6 h-6 text-red-500" />
                    </div>
                    <div>
                        <p className="text-sm text-[var(--color-text-muted)] font-medium">Flagged Numbers</p>
                        <p className="text-2xl font-bold text-[var(--color-text-main)]">{flaggedNumbers.length}</p>
                    </div>
                </div>

                <div onClick={() => setActiveTab('feedback')} className={`cursor-pointer glass-panel p-5 rounded-2xl border transition-all flex items-center space-x-4 hover-lift ${activeTab === 'feedback' ? 'border-blue-500 dark:border-[#00f0ff] shadow-md dark:shadow-[0_0_15px_rgba(0,240,255,0.15)] bg-blue-50 dark:bg-[#00f0ff]/5' : 'border-[var(--color-border)] hover:border-gray-400 dark:hover:border-gray-500'}`}>
                    <div className="bg-white dark:bg-[#111] p-3 rounded-xl border border-[var(--color-border)] shadow-sm">
                        <MessageSquare className="w-6 h-6 text-blue-500 dark:text-[#00f0ff]" />
                    </div>
                    <div>
                        <p className="text-sm text-[var(--color-text-muted)] font-medium">User Feedback</p>
                        <p className="text-2xl font-bold text-[var(--color-text-main)]">{feedbacks.length}</p>
                    </div>
                </div>
            </div>

            {/* Tab Contents */}
            <div className="glass-panel rounded-2xl border border-[var(--color-border)] overflow-hidden shadow-sm">
                {activeTab === 'users' && (
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="bg-[var(--color-surface-hover)] border-b border-[var(--color-border)]">
                                    <th className="p-4 text-xs font-semibold text-[var(--color-text-muted)] uppercase tracking-wider">User</th>
                                    <th className="p-4 text-xs font-semibold text-[var(--color-text-muted)] uppercase tracking-wider">Contact</th>
                                    <th className="p-4 text-xs font-semibold text-[var(--color-text-muted)] uppercase tracking-wider">Status</th>
                                    <th className="p-4 text-xs font-semibold text-[var(--color-text-muted)] uppercase tracking-wider text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-[var(--color-border)] bg-[var(--color-surface)]">
                                {getFilteredData(users, ['name', 'email']).length === 0 ? (
                                    <tr><td colSpan="4" className="p-8 text-center text-[var(--color-text-muted)]">No users found.</td></tr>
                                ) : (
                                    getFilteredData(users, ['name', 'email']).map((user) => (
                                        <tr key={user._id} className={`transition-colors ${user.isTerminated ? 'bg-red-50 dark:bg-red-900/5' : 'hover:bg-[var(--color-surface-hover)]'}`}>
                                            <td className="p-4">
                                                <div className="flex items-center space-x-3">
                                                    <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold ${user.isTerminated ? 'bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-500 border border-red-200 dark:border-red-900/50' : 'bg-gray-100 dark:bg-[#222] border border-gray-200 dark:border-[#444] text-[var(--color-text-main)]'}`}>
                                                        {user.name.charAt(0).toUpperCase()}
                                                    </div>
                                                    <div>
                                                        <p className={`font-semibold ${user.isTerminated ? 'text-red-600 dark:text-red-400 line-through' : 'text-[var(--color-text-main)]'}`}>{user.name}</p>
                                                        <p className="text-xs text-[var(--color-text-muted)] font-mono mt-0.5">ID: {user._id.substring(user._id.length - 6)}</p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="p-4">
                                                <p className="text-sm text-[var(--color-text-main)]">{user.email}</p>
                                                <p className="text-xs text-[var(--color-text-muted)] mt-0.5">{user.phone || 'No phone'}</p>
                                            </td>
                                            <td className="p-4">
                                                {user.isTerminated ? (
                                                    <span className="bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400 border border-red-200 dark:border-red-500/20 px-2 py-1 rounded text-xs font-bold font-mono uppercase tracking-wider">
                                                        Banned
                                                    </span>
                                                ) : (
                                                    <div className="flex items-center space-x-2">
                                                        <span className="text-sm text-[var(--color-text-muted)]">
                                                            {new Date(user.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                                                        </span>
                                                        <span className="text-[10px] px-2 py-0.5 rounded border font-bold text-[var(--color-text-main)] border-gray-200 dark:border-[#444] bg-gray-50 dark:bg-[#222] flex items-center shadow-sm">
                                                            <Star className="w-3 h-3 text-yellow-500 mr-1 fill-current" /> {user.totalRatings > 0 ? user.averageRating.toFixed(1) : 'New'}
                                                        </span>
                                                        {user.verifiedReportsCount > 0 && (
                                                            <span className={`text-[10px] px-2 py-0.5 rounded border font-bold ${user.verifiedReportsCount >= 4 ? 'text-red-600 dark:text-red-500 border-red-200 dark:border-red-500/50 bg-red-50 dark:bg-red-900/20' : 'text-yellow-600 dark:text-yellow-500 border-yellow-200 dark:border-yellow-500/50 bg-yellow-50 dark:bg-yellow-900/20'}`}>
                                                                {user.verifiedReportsCount} Flags
                                                            </span>
                                                        )}
                                                    </div>
                                                )}
                                            </td>
                                            <td className="p-4 text-right">
                                                {!user.isTerminated && (
                                                    <button
                                                        onClick={() => handleDelete(user._id, user.name)}
                                                        className="bg-red-50 dark:bg-red-900/10 text-red-600 dark:text-red-500 hover:bg-red-100 dark:hover:bg-red-900/30 p-2 rounded-lg transition-colors border border-transparent hover:border-red-200 dark:hover:border-900/50 group hover-lift"
                                                        title="Force Terminate User"
                                                    >
                                                        <Trash2 className="w-5 h-5 group-hover:scale-110 transition-transform" />
                                                    </button>
                                                )}
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                )}

                {activeTab === 'reports' && (
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="bg-[var(--color-surface-hover)] border-b border-[var(--color-border)]">
                                    <th className="p-4 text-xs font-semibold text-[var(--color-text-muted)] uppercase tracking-wider">Reported User</th>
                                    <th className="p-4 text-xs font-semibold text-[var(--color-text-muted)] uppercase tracking-wider">Reason (from Reporter)</th>
                                    <th className="p-4 text-xs font-semibold text-[var(--color-text-muted)] uppercase tracking-wider">Date</th>
                                    <th className="p-4 text-xs font-semibold text-[var(--color-text-muted)] uppercase tracking-wider text-right">Action</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-[var(--color-border)] bg-[var(--color-surface)]">
                                {getFilteredData(reports, ['reportedUser.name', 'reporter.name', 'reason']).length === 0 ? (
                                    <tr><td colSpan="4" className="p-8 text-center text-gray-500">No pending reports.</td></tr>
                                ) : (
                                    getFilteredData(reports, ['reportedUser.name', 'reporter.name', 'reason']).map((report) => (
                                        <tr key={report._id} className="hover:bg-[var(--color-surface-hover)] transition-colors">
                                            <td className="p-4">
                                                <p className="font-semibold text-[var(--color-text-main)]">{report.reportedUser.name}</p>
                                                <p className="text-xs text-[var(--color-text-muted)] mt-0.5">{report.reportedUser.email}</p>
                                                <p className="text-xs font-mono text-red-600 dark:text-red-400 mt-1 flex items-center">
                                                    <Phone className="w-3 h-3 mr-1" /> {report.reportedUser.phone || 'No Phone'}
                                                </p>
                                            </td>
                                            <td className="p-4">
                                                <div className="bg-[var(--color-bg-base)] p-3 rounded-lg border border-[var(--color-border)] mb-2 shadow-sm">
                                                    <p className="text-sm text-[var(--color-text-main)] font-medium">"{report.reason}"</p>
                                                </div>
                                                <div className="flex flex-col text-xs text-[var(--color-text-muted)] bg-[var(--color-surface-hover)] p-2 rounded border border-[var(--color-border)]">
                                                    <span className="font-semibold text-[var(--color-text-main)] flex items-center mb-1">
                                                        Reporter: {report.reporter.name}
                                                    </span>
                                                    <span className="flex items-center">
                                                        <Phone className="w-3 h-3 mr-1" /> {report.reporter.phone || 'No Phone'}
                                                    </span>
                                                </div>
                                            </td>
                                            <td className="p-4">
                                                {report.tripGroup ? (
                                                    <div className="text-xs text-[var(--color-text-muted)] space-y-1">
                                                        <p className="font-medium text-[var(--color-text-main)] truncate max-w-[150px]" title={report.tripGroup.origin}>
                                                            <span className="text-blue-500 dark:text-blue-400">A:</span> {report.tripGroup.origin}
                                                        </p>
                                                        <p className="font-medium text-[var(--color-text-main)] truncate max-w-[150px]" title={report.tripGroup.destination}>
                                                            <span className="text-blue-600 dark:text-[#00f0ff]">B:</span> {report.tripGroup.destination}
                                                        </p>
                                                        <p className="text-yellow-600 dark:text-yellow-500 mt-1">
                                                            {new Date(report.tripGroup.departureTime).toLocaleString([], {
                                                                month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit'
                                                            })}
                                                        </p>
                                                    </div>
                                                ) : (
                                                    <span className="text-xs text-gray-500 dark:text-gray-600 italic">Trip Data Unavailable</span>
                                                )}
                                            </td>
                                            <td className="p-4">
                                                <div className="flex items-center justify-end space-x-2">
                                                    <button onClick={() => handleReportAction(report._id, 'verify')} className="p-2 bg-green-50 dark:bg-green-900/20 text-green-600 dark:text-green-500 hover:bg-green-500 hover:text-white rounded-lg transition-colors border border-green-200 dark:border-green-500/20 hover-lift" title="Verify & Penalize"><Check className="w-5 h-5" /></button>
                                                    <button onClick={() => handleReportAction(report._id, 'reject')} className="p-2 bg-[var(--color-surface)] text-[var(--color-text-muted)] hover:bg-gray-200 dark:hover:bg-gray-700 hover:text-[var(--color-text-main)] rounded-lg transition-colors border border-[var(--color-border)] hover-lift" title="Dismiss as spam"><X className="w-5 h-5" /></button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                )}

                {activeTab === 'flagged' && (
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="bg-[var(--color-surface-hover)] border-b border-[var(--color-border)]">
                                    <th className="p-4 text-xs font-semibold text-[var(--color-text-muted)] uppercase tracking-wider">Active Account</th>
                                    <th className="p-4 text-xs font-semibold text-[var(--color-text-muted)] uppercase tracking-wider">Current Contact</th>
                                    <th className="p-4 text-xs font-semibold text-[var(--color-text-muted)] uppercase tracking-wider">Flag Cause</th>
                                    <th className="p-4 text-xs font-semibold text-[var(--color-text-muted)] uppercase tracking-wider text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-[var(--color-border)] bg-[var(--color-surface)]">
                                {getFilteredData(flaggedNumbers, ['name', 'email', 'phone']).length === 0 ? (
                                    <tr><td colSpan="4" className="p-8 text-center text-gray-500">No active users found using terminated phone numbers.</td></tr>
                                ) : (
                                    getFilteredData(flaggedNumbers, ['name', 'email', 'phone']).map((user) => (
                                        <tr key={user._id} className="hover:bg-[var(--color-surface-hover)] transition-colors bg-red-50 dark:bg-red-900/5">
                                            <td className="p-4">
                                                <p className="font-semibold text-[var(--color-text-main)]">{user.name}</p>
                                                <p className="text-xs text-[var(--color-text-muted)] font-mono mt-0.5">ID: {user._id.substring(user._id.length - 6)}</p>
                                            </td>
                                            <td className="p-4">
                                                <p className="text-sm text-[var(--color-text-main)]">{user.email}</p>
                                                <p className="text-sm font-bold text-red-600 dark:text-red-400 flex items-center mt-1"><Phone className="w-4 h-4 mr-1" /> {user.phone}</p>
                                            </td>
                                            <td className="p-4">
                                                <span className="text-xs text-red-700 dark:text-red-300 bg-red-100 dark:bg-red-900/30 px-3 py-1.5 rounded-full border border-red-200 dark:border-red-500/20 font-medium">
                                                    Matched with past Ban
                                                </span>
                                            </td>
                                            <td className="p-4 text-right">
                                                <button
                                                    onClick={() => handleDelete(user._id, user.name)}
                                                    className="bg-red-100 dark:bg-red-900/20 text-red-600 dark:text-red-500 hover:bg-red-600 hover:text-white px-3 py-2 rounded-lg transition-colors border border-red-300 dark:border-red-500/30 font-bold text-sm hover-lift"
                                                >
                                                    Terminate Evasion
                                                </button>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                )}

                {activeTab === 'feedback' && (
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="bg-[var(--color-surface-hover)] border-b border-[var(--color-border)]">
                                    <th className="p-4 text-xs font-semibold text-[var(--color-text-muted)] uppercase tracking-wider w-1/4">User</th>
                                    <th className="p-4 text-xs font-semibold text-[var(--color-text-muted)] uppercase tracking-wider w-1/2">Feedback</th>
                                    <th className="p-4 text-xs font-semibold text-[var(--color-text-muted)] uppercase tracking-wider w-1/4">Date</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-[var(--color-border)] bg-[var(--color-surface)]">
                                {getFilteredData(feedbacks, ['user.name', 'user.email', 'message']).length === 0 ? (
                                    <tr><td colSpan="3" className="p-8 text-center text-gray-500">No feedback submitted yet.</td></tr>
                                ) : (
                                    getFilteredData(feedbacks, ['user.name', 'user.email', 'message']).map((item) => (
                                        <tr key={item._id} className="hover:bg-[var(--color-surface-hover)] transition-colors">
                                            <td className="p-4 align-top">
                                                <div className="flex items-center space-x-3">
                                                    <div className="w-10 h-10 rounded-full bg-blue-50 dark:bg-[#00f0ff]/10 text-blue-600 dark:text-[#00f0ff] border border-blue-200 dark:border-[#00f0ff]/30 flex items-center justify-center font-bold shadow-sm">
                                                        {item.user?.name ? item.user.name.charAt(0).toUpperCase() : '?'}
                                                    </div>
                                                    <div>
                                                        <p className="font-semibold text-[var(--color-text-main)]">{item.user?.name || 'Unknown User'}</p>
                                                        <p className="text-xs text-[var(--color-text-muted)]">{item.user?.email}</p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="p-4">
                                                <div className="bg-[var(--color-bg-base)] p-4 rounded-xl border border-[var(--color-border)] text-sm text-[var(--color-text-main)] whitespace-pre-wrap leading-relaxed shadow-sm">
                                                    {item.message}
                                                </div>
                                            </td>
                                            <td className="p-4 align-top">
                                                <p className="text-sm text-[var(--color-text-muted)] font-medium">
                                                    {new Date(item.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                                                </p>
                                                <p className="text-xs text-[var(--color-text-muted)] opacity-70 mt-1">
                                                    {new Date(item.createdAt).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
                                                </p>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    );
};

export default AdminDashboard;
