import React, { useState } from 'react';
import { MapPin, Users, Phone, Clock, User, CheckCircle, Car, Flag, X, Star } from 'lucide-react';
import api from '../../services/api';

const GroupCard = ({ group, isCurrentUserInGroup, onLeave, currentUserId, onOpenChat }) => {
    const isFull = group.members.length >= group.maxCapacity;
    const isReady = group.status === 'ready' || isFull;
    const [reportModalOpen, setReportModalOpen] = useState(false);
    const [reportedUserId, setReportedUserId] = useState(null);
    const [reportReason, setReportReason] = useState('');
    const [reportLoading, setReportLoading] = useState(false);

    const [ratingModalOpen, setRatingModalOpen] = useState(false);
    const [userToRate, setUserToRate] = useState(null);
    const [ratingScore, setRatingScore] = useState(5);
    const [ratingLoading, setRatingLoading] = useState(false);

    const [profileModalOpen, setProfileModalOpen] = useState(false);
    const [profileData, setProfileData] = useState(null);
    const [profileLoading, setProfileLoading] = useState(false);

    // Format dates
    const departureDate = new Date(group.departureTime);
    const formattedDate = departureDate.toLocaleDateString('en-US', {
        weekday: 'short', month: 'short', day: 'numeric'
    });
    const formattedTime = departureDate.toLocaleTimeString('en-US', {
        hour: '2-digit', minute: '2-digit'
    });

    const isCompleted = new Date() > departureDate;

    const handleLeave = async () => {
        try {
            if (window.confirm('Are you sure you want to leave this group?')) {
                await api.post(`/tripgroups/leave/${group._id}`);
                onLeave();
            }
        } catch (err) {
            alert(err.response?.data?.message || 'Failed to leave group');
        }
    };

    const handleSwitchToAuto = async () => {
        try {
            if (window.confirm('Switch this Cab group to an Auto? It will become fully booked immediately.')) {
                await api.post(`/tripgroups/switch-to-auto/${group._id}`);
                onLeave(); // Inherits the dashboard fetchMyGroups refresh
            }
        } catch (err) {
            alert(err.response?.data?.message || 'Failed to switch to auto');
        }
    };

    const handleReportSubmit = async (e) => {
        e.preventDefault();
        if (!reportReason.trim()) return;

        try {
            setReportLoading(true);
            await api.post('/reports', {
                reportedUserId,
                tripGroupId: group._id,
                reason: reportReason
            });
            alert('Report submitted successfully. An Admin will verify it.');
            setReportModalOpen(false);
            setReportReason('');
        } catch (err) {
            alert(err.response?.data?.message || 'Failed to submit report');
        } finally {
            setReportLoading(false);
        }
    };

    const handleRateSubmit = async (e) => {
        e.preventDefault();
        try {
            setRatingLoading(true);
            await api.post(`/users/${userToRate}/rate`, { score: ratingScore });
            alert('Rating submitted successfully!');
            setRatingModalOpen(false);
        } catch (err) {
            alert(err.response?.data?.message || 'Failed to submit rating');
        } finally {
            setRatingLoading(false);
        }
    };

    const handleProfileClick = async (memberId) => {
        setProfileModalOpen(true);
        setProfileLoading(true);
        setProfileData(null);
        try {
            const { data } = await api.get(`/users/${memberId}`);
            setProfileData(data);
        } catch (err) {
            console.error("Failed to fetch profile", err);
        } finally {
            setProfileLoading(false);
        }
    };

    return (
        <div className={`glass-panel rounded-2xl overflow-hidden shadow-sm transition-all duration-300 relative ${isReady ? 'border-blue-300 dark:border-[#00f0ff] dark:shadow-[0_0_20px_rgba(0,240,255,0.15)] shadow-[0_0_20px_rgba(59,130,246,0.15)]' : 'hover:border-gray-400 dark:hover:border-gray-500'} hover-lift`}>

            {/* Ready Banner */}
            {!isCompleted && isReady && (
                <div className="absolute top-0 left-0 right-0 bg-gradient-to-r from-blue-100 to-cyan-100 dark:from-blue-600/30 dark:to-[#00f0ff]/30 border-b border-cyan-200 dark:border-[#00f0ff]/30 py-1.5 px-4 flex items-center justify-center">
                    <CheckCircle className="w-4 h-4 text-blue-600 dark:text-[#00f0ff] mr-2" />
                    <span className="text-xs font-bold text-blue-700 dark:text-[#00f0ff] uppercase tracking-wider">Group Ready - Vehicle Full</span>
                </div>
            )}

            {/* Completed Banner */}
            {isCompleted && (
                <div className="absolute top-0 left-0 right-0 bg-gradient-to-r from-yellow-600/30 to-yellow-400/30 border-b border-yellow-500/30 py-1.5 px-4 flex items-center justify-center">
                    <Star className="w-4 h-4 text-yellow-500 mr-2" />
                    <span className="text-xs font-bold text-yellow-500 uppercase tracking-wider">Trip Completed! Please Rate Your Commuters Below</span>
                </div>
            )}

            <div className={`p-6 ${isReady || isCompleted ? 'pt-10' : ''}`}>
                {/* Header: Locations & Type */}
                <div className="flex justify-between items-start mb-6">
                    <div className="flex-1">
                        <div className="flex items-center space-x-3 mb-3 hover-lift">
                            <div className="w-8 h-8 rounded-full bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center border border-blue-300 dark:border-blue-500/30">
                                <MapPin className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                            </div>
                            <p className="text-lg font-bold text-[var(--color-text-main)] leading-tight">{group.origin}</p>
                        </div>

                        <div className="ml-4 w-0.5 h-6 bg-[var(--color-border)] mb-3"></div>

                        <div className="flex items-center space-x-3 hover-lift">
                            <div className="w-8 h-8 rounded-full bg-cyan-100 dark:bg-[#00f0ff]/10 flex items-center justify-center border border-cyan-300 dark:border-[#00f0ff]/30">
                                <MapPin className="w-4 h-4 text-cyan-600 dark:text-[#00f0ff]" />
                            </div>
                            <p className="text-lg font-bold text-[var(--color-text-main)] leading-tight">{group.destination}</p>
                        </div>
                    </div>

                    <div className="flex flex-col items-end">
                        <div className="flex items-center space-x-1 bg-[var(--color-surface)] px-3 py-1.5 rounded-full border border-[var(--color-border)]">
                            <Car className={`w-4 h-4 ${group.vehicleType === 'cab' ? 'text-purple-500 dark:text-purple-400' : 'text-yellow-500 dark:text-yellow-400'}`} />
                            <span className="text-xs font-medium text-[var(--color-text-main)] capitalize">{group.vehicleType}</span>
                        </div>
                    </div>
                </div>

                {/* Time & Capacity Summary */}
                <div className="grid grid-cols-2 gap-4 mb-6 p-4 rounded-xl bg-[var(--color-surface-hover)] border border-[var(--color-border)]">
                    <div className="flex flex-col">
                        <span className="text-xs text-[var(--color-text-muted)] mb-1 flex items-center"><Clock className="w-3 h-3 mr-1" /> Departure</span>
                        <span className="font-semibold text-[var(--color-text-main)]">{formattedDate}</span>
                        <span className="text-sm text-[var(--color-neon-blue)]">{formattedTime}</span>
                    </div>
                    <div className="flex flex-col items-end justify-center border-l border-[var(--color-border)] pl-4">
                        <span className="text-xs text-[var(--color-text-muted)] mb-1 flex items-center"><Users className="w-3 h-3 mr-1" /> Capacity</span>
                        <div className="flex items-baseline space-x-1">
                            <span className={`text-2xl font-bold ${isFull ? 'text-[var(--color-neon-blue)]' : 'text-[var(--color-text-main)]'}`}>{group.members.length}</span>
                            <span className="text-[var(--color-text-muted)]">/ {group.maxCapacity}</span>
                        </div>
                        {!isFull && <span className="text-xs text-yellow-500 mt-1">Waiting for {group.maxCapacity - group.members.length} more...</span>}
                    </div>
                </div>

                <div className="space-y-3">
                    <h4 className="text-sm font-medium text-gray-400 uppercase tracking-wider mb-3">Group Members</h4>
                    {group.members.map((member, index) => {
                        const isMe = member._id === currentUserId;
                        const reports = member.verifiedReportsCount || 0;

                        // Rating Colors
                        let ratingColor = 'text-gray-400 border-transparent bg-transparent';
                        if (reports >= 4) {
                            ratingColor = 'text-red-500 bg-red-900/20 border-red-500/50';
                        } else if (reports >= 2) {
                            ratingColor = 'text-yellow-500 bg-yellow-900/20 border-yellow-500/50';
                        }

                        return (
                            <div key={member._id} className={`flex items-center justify-between p-3 rounded-lg border ${isMe ? 'bg-blue-50/50 dark:bg-white/5 border-blue-200 dark:border-gray-600' : 'bg-[var(--color-surface)] border-[var(--color-border)]'}`}>
                                <div className="flex items-center space-x-3">
                                    <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-lg ${isMe ? 'bg-[var(--color-text-main)] text-[var(--color-bg-base)]' : 'bg-[var(--color-surface-hover)] text-[var(--color-text-main)] border border-[var(--color-border)]'}`}>
                                        {member.name.charAt(0).toUpperCase()}
                                    </div>
                                    <div>
                                        <div className="flex items-center">
                                            <p
                                                className="font-medium text-[var(--color-text-main)] mr-2 cursor-pointer hover:text-blue-600 dark:hover:text-[#00f0ff] transition-colors underline decoration-transparent hover:decoration-blue-600 dark:hover:decoration-[#00f0ff] underline-offset-2"
                                                onClick={() => handleProfileClick(member._id)}
                                            >
                                                {member.name}
                                            </p>
                                            {isMe && <span className="text-xs bg-blue-100 text-blue-800 dark:bg-gray-700 dark:text-gray-300 px-2 py-0.5 rounded-full mr-2">You</span>}
                                            <span className="text-[10px] px-2 py-0.5 rounded border border-[var(--color-border)] bg-[var(--color-surface-hover)] text-[var(--color-text-main)] font-bold flex items-center mr-1 shadow-sm">
                                                <Star className="w-3 h-3 text-yellow-500 mr-1 fill-current" /> {member.totalRatings > 0 ? member.averageRating.toFixed(1) : 'New'}
                                            </span>
                                            {reports > 0 && (
                                                <span className={`text-[10px] px-2 py-0.5 rounded border font-bold ${ratingColor}`}>
                                                    {reports} Reports
                                                </span>
                                            )}
                                        </div>
                                        {member.phone ? (
                                            <p className="text-sm text-[var(--color-text-muted)] flex items-center mt-0.5"><Phone className="w-3 h-3 mr-1" /> {member.phone}</p>
                                        ) : (
                                            <p className="text-xs text-[var(--color-text-muted)] italic opacity-70 flex items-center mt-0.5">
                                                No phone provided
                                            </p>
                                        )}
                                    </div>
                                </div>
                                {!isMe && (
                                    <div className="flex items-center space-x-1">
                                        {isCompleted && (
                                            <button
                                                onClick={() => { setUserToRate(member._id); setRatingScore(5); setRatingModalOpen(true); }}
                                                className="p-2 text-gray-500 hover:text-yellow-400 hover:bg-yellow-900/20 rounded-lg transition-colors group"
                                                title="Rate Commuter"
                                            >
                                                <Star className="w-4 h-4 group-hover:scale-110 transition-transform" />
                                            </button>
                                        )}
                                        <button
                                            onClick={() => { setReportedUserId(member._id); setReportModalOpen(true); }}
                                            className="p-2 text-gray-500 hover:text-red-400 hover:bg-red-900/20 rounded-lg transition-colors group"
                                            title="Report No-Show"
                                        >
                                            <Flag className="w-4 h-4 group-hover:scale-110 transition-transform" />
                                        </button>
                                    </div>
                                )}
                            </div>
                        );
                    })}

                    {/* Empty Slots */}
                    {Array.from({ length: group.maxCapacity - group.members.length }).map((_, i) => (
                        <div key={`empty-${i}`} className="flex items-center space-x-3 p-3 rounded-lg border border-dashed border-[var(--color-border)] bg-[var(--color-surface)]/50 opacity-60">
                            <div className="w-10 h-10 rounded-full flex items-center justify-center bg-[var(--color-surface-hover)]">
                                <User className="w-5 h-5 text-[var(--color-text-muted)]" />
                            </div>
                            <p className="text-sm text-[var(--color-text-muted)] italic">Finding Match...</p>
                        </div>
                    ))}
                </div>

                {/* Actions */}
                {isCurrentUserInGroup && (
                    <div className="mt-6 pt-6 border-t border-[var(--color-border)] flex flex-col space-y-3">
                        {!isCompleted && group.vehicleType === 'cab' && group.members.length === 3 && (
                            <button
                                onClick={handleSwitchToAuto}
                                className="w-full py-3 rounded-lg bg-yellow-600 hover:bg-yellow-500 text-black font-bold text-sm transition-all shadow-[0_0_15px_rgba(234,179,8,0.2)] hover:shadow-[0_0_20px_rgba(234,179,8,0.4)] flex items-center justify-center"
                            >
                                <Car className="w-4 h-4 mr-2" />
                                Switch to Auto (Ready Now)
                            </button>
                        )}
                        <button
                            onClick={() => onOpenChat(group._id)}
                            className="w-full py-3 rounded-lg border border-[var(--color-neon-blue)]/50 text-[var(--color-neon-blue)] hover:bg-[var(--color-neon-blue)]/10 dark:hover:shadow-[0_0_15px_rgba(0,240,255,0.2)] transition-all font-bold text-sm hover-lift"
                        >
                            Open Group Chat
                        </button>
                        <button
                            onClick={handleLeave}
                            className="w-full py-3 rounded-lg border border-red-500/50 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 hover:border-red-500 transition-colors font-medium text-sm hover-lift"
                        >
                            Leave Group
                        </button>
                    </div>
                )}
            </div>

            {/* Report Modal */}
            {reportModalOpen && (
                <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4">
                    <div className="bg-[var(--color-bg-base)] border border-[var(--color-border)] rounded-2xl w-full max-w-md overflow-hidden animate-fade-in relative shadow-[0_0_30px_rgba(239,68,68,0.1)]">
                        {/* Red glow top */}
                        <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-red-500 to-transparent"></div>

                        <div className="p-6">
                            <div className="flex justify-between items-center mb-6">
                                <h3 className="text-xl font-bold text-[var(--color-text-main)] flex items-center">
                                    <Flag className="w-5 h-5 text-red-500 mr-2" /> Report User
                                </h3>
                                <button onClick={() => setReportModalOpen(false)} className="text-gray-500 hover:text-white transition-colors">
                                    <X className="w-6 h-6" />
                                </button>
                            </div>

                            <div className="bg-yellow-900/20 border border-yellow-500/50 p-3 rounded-lg mb-6">
                                <p className="text-sm text-yellow-500 font-medium mb-1">
                                    Did this user fail to show up, or show up severely late? Your report will be verified by an Administrator.
                                </p>
                                <p className="text-xs text-yellow-400 font-bold uppercase tracking-wider">
                                    Warning: False reporting is a violation of our terms and will lead to immediate account termination!
                                </p>
                            </div>

                            <form onSubmit={handleReportSubmit}>
                                <div className="mb-6">
                                    <label className="block text-sm font-medium text-[var(--color-text-muted)] mb-2">Reason for Report</label>
                                    <textarea
                                        className="w-full bg-[var(--color-surface)] border border-[var(--color-border)] rounded-lg p-3 text-[var(--color-text-main)] placeholder-[var(--color-text-muted)] focus:outline-none focus:border-red-500/50 focus:ring-1 focus:ring-red-500/50 resize-none h-24 shadow-sm"
                                        placeholder="e.g., They never showed up at the meeting point..."
                                        value={reportReason}
                                        onChange={(e) => setReportReason(e.target.value)}
                                        required
                                    ></textarea>
                                </div>
                                <div className="flex justify-end space-x-3">
                                    <button
                                        type="button"
                                        onClick={() => setReportModalOpen(false)}
                                        className="px-4 py-2 rounded-lg text-[var(--color-text-muted)] hover:text-[var(--color-text-main)] border border-[var(--color-border)] hover:bg-[var(--color-surface-hover)] transition-colors font-medium text-sm"
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        type="submit"
                                        disabled={reportLoading}
                                        className="px-4 py-2 rounded-lg bg-red-600 hover:bg-red-500 text-white transition-colors font-bold text-sm shadow-[0_0_15px_rgba(239,68,68,0.3)] hover:shadow-[0_0_20px_rgba(239,68,68,0.5)] flex items-center"
                                    >
                                        {reportLoading ? (
                                            <div className="animate-spin rounded-full h-4 w-4 border-t-2 border-b-2 border-white mr-2"></div>
                                        ) : 'Submit Report'}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            )}

            {/* Rating Modal */}
            {ratingModalOpen && (
                <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4">
                    <div className="bg-[var(--color-bg-base)] border border-[var(--color-border)] rounded-2xl w-full max-w-sm overflow-hidden animate-fade-in relative shadow-[0_0_30px_rgba(234,179,8,0.1)]">
                        <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-yellow-500 to-transparent"></div>
                        <div className="p-6">
                            <div className="flex justify-between items-center mb-6">
                                <h3 className="text-xl font-bold text-[var(--color-text-main)] flex items-center">
                                    <Star className="w-5 h-5 text-yellow-500 mr-2" /> Rate Commuter
                                </h3>
                                <button onClick={() => setRatingModalOpen(false)} className="text-gray-500 hover:text-white transition-colors">
                                    <X className="w-6 h-6" />
                                </button>
                            </div>

                            <p className="text-sm text-gray-400 mb-6">
                                How was your experience commuting with this user? Plase provide an honest rating.
                            </p>

                            <form onSubmit={handleRateSubmit}>
                                <div className="flex justify-center mb-8 space-x-2">
                                    {[1, 2, 3, 4, 5].map((star) => (
                                        <button
                                            key={star}
                                            type="button"
                                            onClick={() => setRatingScore(star)}
                                            className={`p-2 transition-transform hover:scale-110 ${ratingScore >= star ? 'text-yellow-500' : 'text-gray-600'}`}
                                        >
                                            <Star className={`w-10 h-10 ${ratingScore >= star ? 'fill-current' : ''}`} />
                                        </button>
                                    ))}
                                </div>
                                <div className="flex justify-end space-x-3">
                                    <button
                                        type="button"
                                        onClick={() => setRatingModalOpen(false)}
                                        className="px-4 py-2 rounded-lg text-[var(--color-text-muted)] hover:text-[var(--color-text-main)] border border-[var(--color-border)] hover:bg-[var(--color-surface-hover)] transition-colors font-medium text-sm"
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        type="submit"
                                        disabled={ratingLoading}
                                        className="px-4 py-2 rounded-lg bg-yellow-600 hover:bg-yellow-500 text-white transition-colors font-bold text-sm shadow-[0_0_15px_rgba(234,179,8,0.3)] hover:shadow-[0_0_20px_rgba(234,179,8,0.5)] flex items-center text-black"
                                    >
                                        {ratingLoading ? (
                                            <div className="animate-spin rounded-full h-4 w-4 border-t-2 border-b-2 border-black mr-2"></div>
                                        ) : 'Submit Rating'}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            )}

            {/* User Profile Modal */}
            {profileModalOpen && (
                <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4">
                    <div className="bg-[var(--color-bg-base)] border border-[var(--color-border)] rounded-2xl w-full max-w-sm overflow-hidden animate-fade-in relative shadow-[0_0_30px_rgba(0,240,255,0.1)]">
                        <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-blue-500 dark:via-[#00f0ff] to-transparent"></div>
                        <div className="p-6">
                            <div className="flex justify-between items-start mb-6">
                                <div className="flex items-center space-x-4">
                                    <div className="w-14 h-14 rounded-full bg-[var(--color-surface-hover)] border-2 border-[var(--color-border)] flex items-center justify-center font-bold text-2xl text-[var(--color-text-main)] shadow-sm">
                                        {profileData ? profileData.name.charAt(0).toUpperCase() : '?'}
                                    </div>
                                    <div>
                                        <h3 className="text-xl font-bold text-[var(--color-text-main)] leading-tight">{profileData ? profileData.name : 'Loading...'}</h3>
                                        <p className="text-xs text-[var(--color-text-muted)] font-mono mt-1">Commuter Profile</p>
                                    </div>
                                </div>
                                <button onClick={() => setProfileModalOpen(false)} className="text-gray-500 hover:text-white transition-colors">
                                    <X className="w-6 h-6" />
                                </button>
                            </div>

                            {profileLoading ? (
                                <div className="flex justify-center p-8">
                                    <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-[#00f0ff]"></div>
                                </div>
                            ) : profileData ? (
                                <div className="space-y-4">
                                    <div className="bg-[var(--color-surface)] p-4 rounded-xl border border-[var(--color-border)] shadow-sm">
                                        <div className="flex justify-between items-center">
                                            <span className="text-sm text-[var(--color-text-muted)]">Rating</span>
                                            <div className="flex items-center text-yellow-600 dark:text-yellow-500 font-bold">
                                                <Star className="w-4 h-4 fill-current mr-1" />
                                                {profileData.totalRatings > 0 ? profileData.averageRating.toFixed(1) : 'No trips yet'}
                                            </div>
                                        </div>
                                        {profileData.totalRatings > 0 && (
                                            <div className="text-right text-xs text-[var(--color-text-muted)] mt-1">
                                                Rated by {profileData.totalRatings} users
                                            </div>
                                        )}
                                    </div>

                                    <div className="bg-[var(--color-surface)] p-4 rounded-xl border border-[var(--color-border)] shadow-sm">
                                        <div className="flex justify-between items-center">
                                            <span className="text-sm text-[var(--color-text-muted)]">Account Standing</span>
                                            {profileData.verifiedReportsCount === 0 ? (
                                                <span className="text-green-600 dark:text-green-500 font-bold text-sm bg-green-50 dark:bg-green-900/20 px-2 py-0.5 rounded border border-green-200 dark:border-green-500/20">Excellent</span>
                                            ) : profileData.verifiedReportsCount < 4 ? (
                                                <span className="text-yellow-600 dark:text-yellow-500 font-bold text-sm bg-yellow-50 dark:bg-yellow-900/20 px-2 py-0.5 rounded border border-yellow-200 dark:border-yellow-500/20">Warning ({profileData.verifiedReportsCount})</span>
                                            ) : (
                                                <span className="text-red-600 dark:text-red-500 font-bold text-sm bg-red-50 dark:bg-red-900/20 px-2 py-0.5 rounded border border-red-200 dark:border-red-500/20">Danger ({profileData.verifiedReportsCount})</span>
                                            )}
                                        </div>
                                    </div>

                                    <div className="bg-[var(--color-surface)] p-4 rounded-xl border border-[var(--color-border)] shadow-sm">
                                        <p className="text-sm text-[var(--color-text-muted)] mb-1">Contact Details</p>
                                        <p className="font-semibold text-[var(--color-text-main)] flex items-center">
                                            <Phone className="w-4 h-4 mr-2 text-[var(--color-text-muted)]" />
                                            {profileData.phone || 'Unavailable'}
                                        </p>
                                    </div>
                                </div>
                            ) : (
                                <p className="text-center text-red-400">Failed to load profile data.</p>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default GroupCard;
