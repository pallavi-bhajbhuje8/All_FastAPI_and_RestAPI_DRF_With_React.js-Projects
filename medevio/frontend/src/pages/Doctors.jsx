import React, { useEffect, useState } from 'react';
import { Star, Calendar, MessageSquare, Users, CheckCircle, Search, Award } from 'lucide-react';
import api from '../api';
import { useNavigate } from 'react-router-dom';
import { PageLoader } from '../components/LoadingSpinner';
import useChatStore from '../store/chatStore';
import toast from 'react-hot-toast';

function StarRating({ rating, size = 'sm' }) {
  return (
    <div className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map(i => (
        <Star
          key={i}
          className={`${size === 'sm' ? 'w-3 h-3' : 'w-4 h-4'} ${
            i <= Math.round(rating) ? 'text-yellow-400 fill-yellow-400' : 'text-surface-border'
          }`}
        />
      ))}
    </div>
  );
}

function ReviewModal({ providerId, onClose }) {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get(`/health/reviews/${providerId}`)
      .then(r => setReviews(r.data.reviews || []))
      .finally(() => setLoading(false));
  }, [providerId]);

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="card w-full max-w-md max-h-[80vh] overflow-y-auto animate-slide-up">
        <div className="p-5 border-b border-surface-border flex items-center justify-between">
          <h3 className="font-display font-bold text-white">Patient Reviews</h3>
          <button onClick={onClose} className="text-muted hover:text-white transition-colors text-lg leading-none">×</button>
        </div>
        <div className="p-4 space-y-3">
          {loading ? (
            <div className="py-8 flex justify-center"><div className="w-6 h-6 border-2 border-brand-500 border-t-transparent rounded-full animate-spin" /></div>
          ) : reviews.length === 0 ? (
            <div className="py-8 text-center text-secondary text-sm">No reviews yet</div>
          ) : (
            reviews.map(r => (
              <div key={r.id} className="p-3 bg-surface-elevated rounded-xl border border-surface-border">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-sm font-semibold text-white">{r.patient_name}</span>
                  <StarRating rating={r.rating} />
                </div>
                {r.comment && <p className="text-sm text-secondary leading-relaxed">{r.comment}</p>}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

function DoctorCard({ doctor, onBook, onMessage, onReviews }) {
  const specialties = ['Cardiology', 'General Medicine', 'Pediatrics', 'Neurology', 'Orthopedics'];
  const specialty = specialties[doctor.id % specialties.length];
  const colors = ['from-brand-500 to-brand-700', 'from-teal-500 to-teal-600', 'from-purple-500 to-purple-700', 'from-pink-500 to-pink-700'];
  const gradient = colors[doctor.id % colors.length];

  return (
    <div className="card hover:border-brand-500/30 transition-all duration-300 overflow-hidden group">
      {/* Card header gradient */}
      <div className={`h-20 bg-gradient-to-r ${gradient} opacity-20 group-hover:opacity-30 transition-opacity`} />

      <div className="p-5 -mt-10 relative">
        {/* Avatar */}
        <div className="flex items-start justify-between mb-3">
          <div className={`w-16 h-16 bg-gradient-to-br ${gradient} rounded-2xl flex items-center justify-center text-2xl font-bold text-white shadow-glow border-2 border-surface-card`}>
            {doctor.full_name.charAt(0)}
          </div>
          <div className="flex items-center gap-2 mt-8">
            <div className={`w-2.5 h-2.5 rounded-full ${doctor.is_online ? 'bg-emerald-400' : 'bg-surface-border'}`} />
            <span className={`text-xs font-medium ${doctor.is_online ? 'text-emerald-400' : 'text-muted'}`}>
              {doctor.is_online ? 'Available' : 'Offline'}
            </span>
          </div>
        </div>

        <h3 className="font-display font-bold text-white text-lg">{doctor.full_name}</h3>
        <p className="text-brand-400 text-sm font-medium mt-0.5">{specialty}</p>

        {/* Rating */}
        <div className="flex items-center gap-2 mt-2">
          <StarRating rating={doctor.average_rating} />
          <span className="text-sm font-semibold text-white">{doctor.average_rating.toFixed(1)}</span>
          <span className="text-xs text-muted">({doctor.total_reviews} reviews)</span>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 gap-3 mt-4">
          <div className="bg-surface-elevated rounded-xl p-3 text-center">
            <div className="font-display font-bold text-white text-lg">{doctor.total_appointments}</div>
            <div className="text-xs text-secondary">Appointments</div>
          </div>
          <div className="bg-surface-elevated rounded-xl p-3 text-center">
            <div className="font-display font-bold text-white text-lg">{doctor.total_reviews}</div>
            <div className="text-xs text-secondary">Reviews</div>
          </div>
        </div>

        {/* Badges */}
        <div className="flex flex-wrap gap-1.5 mt-3">
          {doctor.total_appointments > 5 && (
            <span className="badge bg-brand-500/15 text-brand-400 flex items-center gap-1">
              <Award className="w-2.5 h-2.5" /> Experienced
            </span>
          )}
          {doctor.average_rating >= 4 && (
            <span className="badge bg-yellow-500/15 text-yellow-400 flex items-center gap-1">
              <Star className="w-2.5 h-2.5" /> Top Rated
            </span>
          )}
          {doctor.is_online && (
            <span className="badge bg-emerald-500/15 text-emerald-400 flex items-center gap-1">
              <CheckCircle className="w-2.5 h-2.5" /> Online Now
            </span>
          )}
        </div>

        {/* Actions */}
        <div className="flex gap-2 mt-4">
          <button
            onClick={() => onBook(doctor)}
            className="btn-primary flex-1 text-sm flex items-center justify-center gap-1.5"
          >
            <Calendar className="w-3.5 h-3.5" /> Book
          </button>
          <button
            onClick={() => onMessage(doctor)}
            className="btn-ghost flex items-center justify-center gap-1.5 px-3"
          >
            <MessageSquare className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={() => onReviews(doctor.id)}
            className="btn-ghost flex items-center justify-center gap-1.5 px-3"
          >
            <Star className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}

function Doctors() {
  const [doctors, setDoctors] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterOnline, setFilterOnline] = useState(false);
  const [reviewsProviderId, setReviewsProviderId] = useState(null);
  const navigate = useNavigate();
  const { setActiveConversation } = useChatStore();

  useEffect(() => {
    api.get('/health/providers/directory')
      .then(r => setDoctors(r.data))
      .finally(() => setIsLoading(false));
  }, []);

  const filtered = doctors.filter(d => {
    const matchSearch = d.full_name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchOnline = !filterOnline || d.is_online;
    return matchSearch && matchOnline;
  });

  const handleBook = (doctor) => {
    navigate('/appointments', { state: { preselectedProvider: doctor } });
    toast.success(`Booking with ${doctor.full_name}`);
  };

  const handleMessage = (doctor) => {
    setActiveConversation(doctor.id);
    navigate('/chat');
  };

  if (isLoading) return <PageLoader />;

  const avgRating = doctors.length
    ? (doctors.reduce((s, d) => s + d.average_rating, 0) / doctors.length).toFixed(1)
    : 0;

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
        <div>
          <h2 className="font-display font-bold text-white text-xl">Find a Doctor</h2>
          <p className="text-secondary text-sm mt-0.5">{doctors.length} providers available</p>
        </div>
        <div className="flex gap-3 w-full sm:w-auto">
          <div className="relative flex-1 sm:flex-none">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted" />
            <input
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder="Search doctors..."
              className="input-field pl-9 text-sm sm:w-56"
            />
          </div>
          <button
            onClick={() => setFilterOnline(!filterOnline)}
            className={`px-4 py-2 rounded-xl text-sm font-semibold border transition-all whitespace-nowrap ${
              filterOnline ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-400' : 'btn-ghost'
            }`}
          >
            Online Only
          </button>
        </div>
      </div>

      {/* Summary Bar */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { label: 'Total Providers', value: doctors.length, icon: Users, color: 'bg-brand-500/15 text-brand-400' },
          { label: 'Online Now', value: doctors.filter(d => d.is_online).length, icon: CheckCircle, color: 'bg-emerald-500/15 text-emerald-400' },
          { label: 'Avg Rating', value: avgRating, icon: Star, color: 'bg-yellow-500/15 text-yellow-400' },
        ].map(({ label, value, icon: Icon, color }) => (
          <div key={label} className="card p-4 flex items-center gap-3">
            <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${color}`}>
              <Icon className="w-4 h-4" />
            </div>
            <div>
              <div className="font-display font-bold text-white text-lg">{value}</div>
              <div className="text-secondary text-xs">{label}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Grid */}
      {filtered.length === 0 ? (
        <div className="card py-20 text-center">
          <Users className="w-12 h-12 text-muted mx-auto mb-4" />
          <p className="text-secondary">No doctors found</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map(doctor => (
            <DoctorCard
              key={doctor.id}
              doctor={doctor}
              onBook={handleBook}
              onMessage={handleMessage}
              onReviews={setReviewsProviderId}
            />
          ))}
        </div>
      )}

      {reviewsProviderId && (
        <ReviewModal providerId={reviewsProviderId} onClose={() => setReviewsProviderId(null)} />
      )}
    </div>
  );
}

export default Doctors;