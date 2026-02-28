import React, { useContext, useState } from 'react';
import { MapPin, Calendar, Clock, Users, IndianRupee, CheckCircle, AlertCircle } from 'lucide-react';
import { AuthContext } from '../../context/AuthContext';
import api from '../../services/api';

const RideCard = ({ ride, isMyRide, onBookingSuccess }) => {
    const { user } = useContext(AuthContext);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    const date = new Date(ride.departureTime);
    const formattedDate = date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
    const formattedTime = date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });

    const handleBook = async () => {
        setLoading(true);
        setError('');
        setSuccess('');
        try {
            await api.post('/bookings', { rideId: ride._id, seatsBooked: 1 });
            setSuccess('Ride booked successfully!');
            if (onBookingSuccess) onBookingSuccess();
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to book ride');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 hover:shadow-md transition-shadow relative overflow-hidden group">
            {/* Driver Badge */}
            <div className="absolute top-0 right-0 bg-primary-100 text-primary-800 text-xs font-bold px-3 py-1 rounded-bl-lg">
                {ride.status.toUpperCase()}
            </div>

            <div className="flex justify-between items-start mb-4">
                <div>
                    <h3 className="text-lg font-bold text-gray-900 flex items-center">
                        <span className="w-8 h-8 rounded-full bg-primary-100 text-primary-700 flex items-center justify-center mr-2 text-sm">
                            {ride.driver?.name?.charAt(0).toUpperCase() || 'U'}
                        </span>
                        {ride.driver?.name || 'Unknown Driver'}
                    </h3>
                    <p className="text-sm text-gray-500 ml-10">College ID: {ride.driver?.collegeId}</p>
                </div>
                <div className="text-right">
                    <div className="text-xl font-bold text-gray-900 flex items-center justify-end">
                        <IndianRupee className="h-4 w-4" />
                        {ride.pricePerSeat > 0 ? ride.pricePerSeat : 'Free'}
                    </div>
                    <p className="text-xs text-gray-500">per seat</p>
                </div>
            </div>

            <div className="space-y-3 mb-6">
                <div className="flex items-start bg-gray-50 p-3 rounded-lg">
                    <MapPin className="h-5 w-5 text-gray-400 mt-0.5 mr-3 flex-shrink-0" />
                    <div className="flex-1">
                        <div className="relative pl-4 border-l-2 border-dashed border-gray-300 ml-2 pb-6">
                            <span className="absolute -left-1.5 top-0 w-3 h-3 rounded-full border-2 border-primary-500 bg-white"></span>
                            <p className="text-sm font-semibold text-gray-900 -mt-1">{ride.origin}</p>
                        </div>
                        <div className="relative pl-4 border-l-2 border-transparent ml-2">
                            <span className="absolute -left-1.5 top-0 w-3 h-3 rounded-full bg-primary-600"></span>
                            <p className="text-sm font-semibold text-gray-900 -mt-1">{ride.destination}</p>
                        </div>
                    </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                    <div className="flex items-center text-sm text-gray-600">
                        <Calendar className="h-4 w-4 mr-2 text-gray-400" />
                        {formattedDate}
                    </div>
                    <div className="flex items-center text-sm text-gray-600">
                        <Clock className="h-4 w-4 mr-2 text-gray-400" />
                        {formattedTime}
                    </div>
                    <div className="flex items-center text-sm text-gray-600 col-span-2">
                        <Users className="h-4 w-4 mr-2 text-gray-400" />
                        {ride.availableSeats} of {ride.totalSeats} seats available
                    </div>
                </div>
            </div>

            {error && <p className="text-xs text-red-600 mb-3 flex items-center"><AlertCircle className="w-3 h-3 mr-1" />{error}</p>}
            {success && <p className="text-xs text-green-600 mb-3 flex items-center"><CheckCircle className="w-3 h-3 mr-1" />{success}</p>}

            {!isMyRide && user?.role === 'passenger' && (
                <button
                    onClick={handleBook}
                    disabled={loading || ride.availableSeats === 0 || success}
                    className="w-full bg-primary-600 hover:bg-primary-700 text-white font-medium py-2 px-4 rounded-lg transition-colors disabled:opacity-50 flex justify-center items-center h-10"
                >
                    {loading ? <div className="animate-spin rounded-full h-4 w-4 border-t-2 border-b-2 border-white"></div> : success ? 'Booked' : 'Book Seat'}
                </button>
            )}

            {isMyRide && (
                <div className="w-full bg-gray-100 text-gray-700 font-medium py-2 px-4 rounded-lg text-center">
                    Your Ride
                </div>
            )}
        </div>
    );
};

export default RideCard;
