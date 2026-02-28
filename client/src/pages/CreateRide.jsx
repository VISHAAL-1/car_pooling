import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import { MapPin, Calendar, Clock, Users, IndianRupee, AlertCircle } from 'lucide-react';

const CreateRide = () => {
    const [formData, setFormData] = useState({
        origin: '',
        destination: '',
        date: '',
        time: '',
        totalSeats: 3,
        pricePerSeat: 0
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
            // Combine date and time
            const departureTime = new Date(`${formData.date}T${formData.time}`);

            if (departureTime < new Date()) {
                throw new Error('Departure time cannot be in the past');
            }

            await api.post('/rides', {
                origin: formData.origin,
                destination: formData.destination,
                departureTime,
                totalSeats: parseInt(formData.totalSeats),
                pricePerSeat: parseFloat(formData.pricePerSeat)
            });

            navigate('/dashboard');
        } catch (err) {
            setError(err.response?.data?.message || err.message || 'Failed to create ride');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="max-w-2xl mx-auto px-4 py-12 animate-fade-in">
            <div className="bg-white rounded-2xl shadow-xl overflow-hidden border border-gray-100">
                <div className="px-8 pt-8 pb-6 bg-gradient-to-r from-primary-600 to-blue-600 text-white">
                    <h1 className="text-3xl font-bold">Offer a Ride</h1>
                    <p className="text-primary-100 mt-2">Help fellow students commute</p>
                </div>

                <form onSubmit={handleSubmit} className="p-8 space-y-6">
                    {error && (
                        <div className="bg-red-50 border-l-4 border-red-500 p-4 rounded-md flex items-start">
                            <AlertCircle className="h-5 w-5 text-red-500 mr-2 flex-shrink-0" />
                            <p className="text-sm text-red-700">{error}</p>
                        </div>
                    )}

                    <div className="space-y-4">
                        <div className="flex items-center space-x-3">
                            <MapPin className="h-6 w-6 text-gray-400" />
                            <div className="flex-1">
                                <label className="block text-sm font-medium text-gray-700 mb-1">Origin (Leaving From)</label>
                                <input
                                    type="text"
                                    name="origin"
                                    required
                                    value={formData.origin}
                                    onChange={handleChange}
                                    className="w-full px-4 py-2.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-primary-500 outline-none"
                                    placeholder="E.g., North Campus Hostel"
                                />
                            </div>
                        </div>

                        <div className="flex items-center space-x-3">
                            <MapPin className="h-6 w-6 text-primary-500" />
                            <div className="flex-1">
                                <label className="block text-sm font-medium text-gray-700 mb-1">Destination (Going To)</label>
                                <input
                                    type="text"
                                    name="destination"
                                    required
                                    value={formData.destination}
                                    onChange={handleChange}
                                    className="w-full px-4 py-2.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-primary-500 outline-none"
                                    placeholder="E.g., City Center Metro"
                                />
                            </div>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1 flex items-center">
                                <Calendar className="h-4 w-4 mr-1 text-gray-400" /> Date
                            </label>
                            <input
                                type="date"
                                name="date"
                                required
                                min={new Date().toISOString().split('T')[0]}
                                value={formData.date}
                                onChange={handleChange}
                                className="w-full px-4 py-2.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-primary-500 outline-none"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1 flex items-center">
                                <Clock className="h-4 w-4 mr-1 text-gray-400" /> Time
                            </label>
                            <input
                                type="time"
                                name="time"
                                required
                                value={formData.time}
                                onChange={handleChange}
                                className="w-full px-4 py-2.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-primary-500 outline-none"
                            />
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1 flex items-center">
                                <Users className="h-4 w-4 mr-1 text-gray-400" /> Available Seats
                            </label>
                            <input
                                type="number"
                                name="totalSeats"
                                min="1"
                                max="8"
                                required
                                value={formData.totalSeats}
                                onChange={handleChange}
                                className="w-full px-4 py-2.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-primary-500 outline-none"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1 flex items-center">
                                <IndianRupee className="h-4 w-4 mr-1 text-gray-400" /> Price per Seat
                            </label>
                            <input
                                type="number"
                                name="pricePerSeat"
                                min="0"
                                step="10"
                                required
                                value={formData.pricePerSeat}
                                onChange={handleChange}
                                className="w-full px-4 py-2.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-primary-500 outline-none"
                            />
                        </div>
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full mt-6 bg-primary-600 hover:bg-primary-700 text-white font-bold py-3 px-4 rounded-lg shadow-md transition-transform transform hover:-translate-y-0.5 disabled:opacity-70 flex justify-center items-center"
                    >
                        {loading ? <div className="animate-spin rounded-full h-5 w-5 border-t-2 border-b-2 border-white"></div> : 'Publish Ride'}
                    </button>
                </form>
            </div>
        </div>
    );
};

export default CreateRide;
