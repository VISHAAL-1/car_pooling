import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import { MapPin, Calendar, Clock, Car, Rocket, AlertCircle, Users } from 'lucide-react';

const RequestCommute = () => {
    const [formData, setFormData] = useState({
        origin: '',
        destination: '',
        date: '',
        time: '',
        vehicleType: 'cab'
    });

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const navigate = useNavigate();

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        try {
            const departureTime = new Date(`${formData.date}T${formData.time}`);

            if (departureTime < new Date()) {
                throw new Error('Departure time cannot be in the past');
            }

            await api.post('/tripgroups/join', {
                origin: formData.origin,
                destination: formData.destination,
                departureTime,
                vehicleType: formData.vehicleType
            });

            navigate('/dashboard');
        } catch (err) {
            setError(err.response?.data?.message || err.message || 'Failed to request commute');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen transition-colors duration-300 bg-[var(--color-bg-base)] pt-12 px-4 pb-20 animate-fade-in">
            <div className="max-w-2xl mx-auto glass-panel rounded-2xl overflow-hidden shadow-sm transition-all duration-300">
                <div className="px-8 pt-8 pb-6 border-b border-[var(--color-border)]">
                    <h1 className="text-3xl font-bold text-[var(--color-text-main)]">Find Your Commute</h1>
                    <p className="text-[var(--color-text-muted)] mt-2">We will automatically group you with people taking the same route.</p>
                </div>

                <form onSubmit={handleSubmit} className="p-8 space-y-8">
                    {error && (
                        <div className="bg-red-900/20 border border-red-500/50 p-4 rounded-lg flex items-start">
                            <AlertCircle className="h-5 w-5 text-red-400 mr-2 flex-shrink-0" />
                            <p className="text-sm text-red-200">{error}</p>
                        </div>
                    )}

                    {/* Location Inputs */}
                    <div className="space-y-4">
                        <div className="flex items-start space-x-4">
                            <div className="flex flex-col items-center mt-3">
                                <div className="w-3 h-3 rounded-full border-2 border-[var(--color-neon-blue)]"></div>
                                <div className="w-0.5 h-16 bg-[var(--color-border)]"></div>
                                <div className="w-3 h-3 rounded-full bg-blue-500"></div>
                            </div>
                            <div className="flex-1 space-y-4">
                                <div className="hover-lift">
                                    <label className="block text-sm font-medium text-[var(--color-text-muted)] mb-1">Pickup Location</label>
                                    <input
                                        type="text"
                                        name="origin"
                                        required
                                        value={formData.origin}
                                        onChange={handleChange}
                                        className="w-full px-4 py-3 bg-[var(--color-surface)] text-[var(--color-text-main)] rounded-lg border border-[var(--color-border)] focus:border-[var(--color-neon-blue)] focus:ring-1 focus:ring-[var(--color-neon-blue)] outline-none transition-all"
                                        placeholder="e.g. Campus North Gate"
                                    />
                                </div>
                                <div className="hover-lift">
                                    <label className="block text-sm font-medium text-[var(--color-text-muted)] mb-1">Drop-off Destination</label>
                                    <input
                                        type="text"
                                        name="destination"
                                        required
                                        value={formData.destination}
                                        onChange={handleChange}
                                        className="w-full px-4 py-3 bg-[var(--color-surface)] text-[var(--color-text-main)] rounded-lg border border-[var(--color-border)] focus:border-[var(--color-neon-blue)] focus:ring-1 focus:ring-[var(--color-neon-blue)] outline-none transition-all"
                                        placeholder="e.g. City Center Mall"
                                    />
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Time & Vehicle Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4">
                        <div className="space-y-4">
                            <div className="hover-lift">
                                <label className="block text-sm font-medium text-[var(--color-text-muted)] mb-1 flex items-center">
                                    <Calendar className="h-4 w-4 mr-1" /> Date
                                </label>
                                <input
                                    type="date"
                                    name="date"
                                    required
                                    min={new Date().toISOString().split('T')[0]}
                                    value={formData.date}
                                    onChange={handleChange}
                                    className="w-full px-4 py-3 bg-[var(--color-surface)] text-[var(--color-text-main)] rounded-lg border border-[var(--color-border)] focus:border-[var(--color-neon-blue)] focus:ring-1 focus:ring-[var(--color-neon-blue)] outline-none transition-all dark:[color-scheme:dark]"
                                />
                            </div>
                            <div className="hover-lift">
                                <label className="block text-sm font-medium text-[var(--color-text-muted)] mb-1 flex items-center">
                                    <Clock className="h-4 w-4 mr-1" /> Time
                                </label>
                                <input
                                    type="time"
                                    name="time"
                                    required
                                    value={formData.time}
                                    onChange={handleChange}
                                    className="w-full px-4 py-3 bg-[var(--color-surface)] text-[var(--color-text-main)] rounded-lg border border-[var(--color-border)] focus:border-[var(--color-neon-blue)] focus:ring-1 focus:ring-[var(--color-neon-blue)] outline-none transition-all dark:[color-scheme:dark]"
                                />
                            </div>
                        </div>

                        <div className="flex flex-col justify-end">
                            <label className="block text-sm font-medium text-[var(--color-text-muted)] mb-2">Vehicle Preference</label>
                            <div className="space-y-3">
                                <div
                                    className={`border rounded-lg p-4 cursor-pointer transition-all flex items-center justify-between hover-lift ${formData.vehicleType === 'cab' ? 'border-[var(--color-neon-blue)] bg-blue-50 dark:bg-blue-900/10 shadow-[0_0_15px_rgba(0,190,255,0.1)] dark:shadow-[0_0_15px_rgba(0,240,255,0.2)]' : 'border-[var(--color-border)] bg-[var(--color-surface)] hover:border-gray-400 dark:hover:border-gray-500'}`}
                                    onClick={() => setFormData({ ...formData, vehicleType: 'cab' })}
                                >
                                    <div className="flex flex-col">
                                        <span className="font-bold text-[var(--color-text-main)]">Cab</span>
                                        <span className="text-xs text-[var(--color-text-muted)] flex items-center mt-1"><Rocket className="w-3 h-3 mr-1" /> Max 4 passengers</span>
                                    </div>
                                    <Car className={`w-6 h-6 ${formData.vehicleType === 'cab' ? 'text-[var(--color-neon-blue)]' : 'text-gray-400 dark:text-gray-500'}`} />
                                </div>

                                <div
                                    className={`border rounded-lg p-4 cursor-pointer transition-all flex items-center justify-between hover-lift ${formData.vehicleType === 'auto' ? 'border-[var(--color-neon-blue)] bg-blue-50 dark:bg-blue-900/10 shadow-[0_0_15px_rgba(0,190,255,0.1)] dark:shadow-[0_0_15px_rgba(0,240,255,0.2)]' : 'border-[var(--color-border)] bg-[var(--color-surface)] hover:border-gray-400 dark:hover:border-gray-500'}`}
                                    onClick={() => setFormData({ ...formData, vehicleType: 'auto' })}
                                >
                                    <div className="flex flex-col">
                                        <span className="font-bold text-[var(--color-text-main)]">Auto Rickshaw</span>
                                        <span className="text-xs text-[var(--color-text-muted)] flex items-center mt-1"><Users className="w-3 h-3 mr-1" /> Max 3 passengers</span>
                                    </div>
                                    <Car className={`w-6 h-6 ${formData.vehicleType === 'auto' ? 'text-[var(--color-neon-blue)]' : 'text-gray-400 dark:text-gray-500'}`} />
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="pt-6">
                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full bg-blue-600 text-white dark:bg-white dark:text-black hover:bg-blue-700 dark:hover:bg-gray-200 font-bold py-4 px-4 rounded-lg transition-all shadow-md  disabled:opacity-50 flex justify-center items-center text-lg hover-lift"
                        >
                            {loading ? <div className="animate-spin rounded-full h-6 w-6 border-t-2 border-b-2 border-current"></div> : 'Request Match'}
                        </button>
                        <p className="text-center text-xs text-[var(--color-text-muted)] mt-5">If no existing groups fit your time and route, a new one will be created instantly.</p>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default RequestCommute;
