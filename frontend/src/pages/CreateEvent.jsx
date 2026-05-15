import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import EventForm from '../components/EventForm';
import AnimatedBackground from '../components/AnimatedBackground';

function CreateEvent() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [isVisible, setIsVisible] = useState(true);

  const handleSubmit = async (formData) => {
    setError('');
    setLoading(true);

    try {
      const token = localStorage.getItem('token');
      const response = await fetch('http://localhost:5000/api/events', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(formData)
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to create event');
      }

      // Success animation
      setIsVisible(false);
      setTimeout(() => {
        navigate(`/events/${data.event.id}`);
      }, 300);
    } catch (err) {
      setError(err.message);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } finally {
      setLoading(false);
    }
  };

  if (!user) {
    return (
      <div className="relative min-h-screen overflow-hidden">
        <AnimatedBackground />
        <div className="relative min-h-screen flex items-center justify-center px-4">
          <div className="text-center animate-fade-in-up">
            <div className="text-8xl mb-6">🔒</div>
            <h2 className="text-4xl font-black text-gray-900 mb-4">Authentication Required</h2>
            <p className="text-xl text-gray-600 mb-8">Please sign in to create amazing events</p>
            <button
              onClick={() => navigate('/signin')}
              className="px-10 py-5 bg-gradient-to-r from-orange-500 to-red-500 text-white rounded-2xl font-bold text-lg hover:shadow-2xl transition-all duration-300 hover:scale-105"
            >
              Sign In Now
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="relative min-h-screen overflow-hidden">
      <AnimatedBackground />
      
      <div className="relative py-12 px-4">
        <div className={`max-w-5xl mx-auto transition-all duration-700 ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-10'}`}>
          {/* Header Section */}
          <div className="mb-12 animate-fade-in-up">
            <button
              onClick={() => navigate('/events')}
              className="group mb-6 inline-flex items-center gap-2 px-6 py-3 bg-white hover:bg-gray-50 rounded-xl font-semibold text-gray-900 shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105"
            >
              <span className="text-xl group-hover:-translate-x-1 transition-transform">←</span>
              Back to Events
            </button>
            
            <div className="text-center mb-8">
              <div className="inline-block mb-4">
                <span className="px-6 py-2 bg-gradient-to-r from-orange-500 to-red-500 text-white rounded-full text-sm font-semibold shadow-lg">
                  ✨ Create Something Amazing
                </span>
              </div>
              
              <h1 className="text-5xl md:text-7xl font-black mb-4 leading-tight">
                <span className="gradient-text">Create Your Event</span>
              </h1>
              
              <p className="text-xl text-gray-600 max-w-2xl mx-auto">
                Fill in the details below to create an unforgettable experience for your audience
              </p>
            </div>
          </div>

          {/* Error Alert */}
          {error && (
            <div className="mb-8 animate-fade-in-up">
              <div className="bg-red-50 border-2 border-red-200 rounded-2xl p-6 flex items-start gap-4">
                <div className="text-3xl">⚠️</div>
                <div className="flex-1">
                  <h3 className="text-lg font-bold text-red-900 mb-1">Error Creating Event</h3>
                  <p className="text-red-700">{error}</p>
                </div>
                <button
                  onClick={() => setError('')}
                  className="text-red-400 hover:text-red-600 text-xl"
                >
                  ✕
                </button>
              </div>
            </div>
          )}

          {/* Form Card */}
          <div className="bg-white rounded-3xl shadow-2xl overflow-hidden border-2 border-gray-100 animate-fade-in-up" style={{ animationDelay: '0.2s' }}>
            {/* Progress Indicator */}
            <div className="bg-gradient-to-r from-orange-500 to-red-500 h-2"></div>
            
            <div className="p-8 md:p-12">
              <EventForm
                onSubmit={handleSubmit}
                isLoading={loading}
                submitLabel={loading ? "Creating Your Event..." : "Create Event 🚀"}
              />
            </div>
          </div>

          {/* Tips Section */}
          <div className="mt-12 grid md:grid-cols-3 gap-6 animate-fade-in-up" style={{ animationDelay: '0.4s' }}>
            <div className="bg-gradient-to-br from-blue-50 to-cyan-50 rounded-2xl p-6 border-2 border-blue-100">
              <div className="text-4xl mb-3">💡</div>
              <h3 className="text-lg font-bold text-gray-900 mb-2">Pro Tip</h3>
              <p className="text-sm text-gray-600">Use high-quality images to attract more attendees to your event</p>
            </div>
            
            <div className="bg-gradient-to-br from-purple-50 to-pink-50 rounded-2xl p-6 border-2 border-purple-100">
              <div className="text-4xl mb-3">🎫</div>
              <h3 className="text-lg font-bold text-gray-900 mb-2">Ticket Types</h3>
              <p className="text-sm text-gray-600">Offer multiple ticket types to cater to different audience segments</p>
            </div>
            
            <div className="bg-gradient-to-br from-green-50 to-teal-50 rounded-2xl p-6 border-2 border-green-100">
              <div className="text-4xl mb-3">📅</div>
              <h3 className="text-lg font-bold text-gray-900 mb-2">Timing</h3>
              <p className="text-sm text-gray-600">Set sale deadlines to create urgency and boost early ticket sales</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default CreateEvent;
