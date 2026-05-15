import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import AnimatedBackground from '../components/AnimatedBackground';

function Profile() {
  const { username } = useParams();
  const { user: currentUser, logout } = useAuth();
  const navigate = useNavigate();
  const [profile, setProfile] = useState(null);
  const [myEvents, setMyEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState('info');
  const [isVisible, setIsVisible] = useState(false);

  const isOwnProfile = currentUser?.username === username;

  useEffect(() => {
    fetchProfile();
    if (isOwnProfile) {
      fetchMyEvents();
    }
    setTimeout(() => setIsVisible(true), 100);
  }, [username]);

  const fetchProfile = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`http://localhost:5000/api/auth/profile/${username}`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to load profile');
      }

      setProfile(data.eventOwner);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const fetchMyEvents = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('http://localhost:5000/api/events/my-events', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await response.json();
      if (response.ok) {
        setMyEvents(data.events);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const getInitials = (name) => {
    return name
      .split(' ')
      .map(n => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  const getProfileColor = (name) => {
    const colors = [
      'from-purple-500 to-pink-500',
      'from-blue-500 to-cyan-500',
      'from-green-500 to-teal-500',
      'from-orange-500 to-red-500',
      'from-indigo-500 to-purple-500',
      'from-pink-500 to-rose-500'
    ];
    const index = name.charCodeAt(0) % colors.length;
    return colors[index];
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-orange-50 via-white to-red-50 flex items-center justify-center">
        <div className="text-center">
          <div className="relative w-24 h-24 mx-auto mb-6">
            <div className="absolute inset-0 border-4 border-orange-200 rounded-full"></div>
            <div className="absolute inset-0 border-4 border-orange-500 border-t-transparent rounded-full animate-spin"></div>
          </div>
          <div className="text-2xl font-bold gradient-text mb-2">Loading Profile</div>
          <div className="text-gray-600">Getting user information...</div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-orange-50 via-white to-red-50 flex items-center justify-center">
        <div className="text-center animate-fade-in-up">
          <div className="text-8xl mb-6">😕</div>
          <h2 className="text-4xl font-bold text-gray-900 mb-4">Profile Not Found</h2>
          <p className="text-xl text-gray-600 mb-8">{error}</p>
          <button
            onClick={() => navigate('/events')}
            className="px-8 py-4 bg-gradient-to-r from-orange-500 to-red-500 text-white font-bold rounded-xl hover:shadow-xl transition-all duration-300 hover:scale-105"
          >
            Browse Events
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="relative min-h-screen overflow-hidden">
      <AnimatedBackground />
      
      <div className="relative py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-6xl mx-auto">
          {/* Profile Card */}
          <div className={`bg-white shadow-2xl rounded-3xl overflow-hidden transition-all duration-1000 ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'}`}>
            {/* Cover Image with Gradient */}
            <div className={`relative h-48 md:h-64 bg-gradient-to-r ${getProfileColor(profile.fullName)}`}>
              <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiNmZmZmZmYiIGZpbGwtb3BhY2l0eT0iMC4xIj48cGF0aCBkPSJNMzYgMzRjMC0yLjIxLTEuNzktNC00LTRzLTQgMS43OS00IDQgMS43OSA0IDQgNCA0LTEuNzkgNC00em0wLTEwYzAtMi4yMS0xLjc5LTQtNC00cy00IDEuNzktNCA0IDEuNzkgNCA0IDQgNC0xLjc5IDQtNHptMC0xMGMwLTIuMjEtMS43OS00LTQtNHMtNCAxLjc5LTQgNCAxLjc5IDQgNCA0IDQtMS43OSA0LTR6Ii8+PC9nPjwvZz48L3N2Zz4=')] opacity-20" />
              
              {/* Quick Actions */}
              <div className="absolute top-6 right-6 flex gap-3">
                {isOwnProfile && (
                  <>
                    <Link
                      to="/dashboard"
                      className="px-6 py-3 bg-white/90 backdrop-blur-sm text-gray-900 rounded-xl font-semibold hover:bg-white transition-all duration-300 shadow-lg hover:shadow-xl hover:scale-105"
                    >
                      📊 Dashboard
                    </Link>
                    <button
                      onClick={handleLogout}
                      className="px-6 py-3 bg-red-500/90 backdrop-blur-sm text-white rounded-xl font-semibold hover:bg-red-600 transition-all duration-300 shadow-lg hover:shadow-xl hover:scale-105"
                    >
                      🚪 Sign Out
                    </button>
                  </>
                )}
              </div>
            </div>
            
            {/* Profile Info Section */}
            <div className="px-6 md:px-12 pb-12">
              {/* Avatar */}
              <div className="-mt-20 md:-mt-24 mb-6 animate-fade-in-up" style={{ animationDelay: '0.2s' }}>
                <div className={`w-32 h-32 md:w-40 md:h-40 rounded-3xl bg-gradient-to-br ${getProfileColor(profile.fullName)} border-8 border-white shadow-2xl flex items-center justify-center transform hover:scale-105 transition-transform duration-300`}>
                  <span className="text-5xl md:text-6xl font-black text-white">
                    {getInitials(profile.fullName)}
                  </span>
                </div>
              </div>

              {/* Name and Username */}
              <div className="mb-8 animate-fade-in-up" style={{ animationDelay: '0.3s' }}>
                <h1 className="text-4xl md:text-5xl font-black text-gray-900 mb-2">
                  {profile.fullName}
                </h1>
                <p className="text-xl md:text-2xl text-gray-500 font-medium">@{profile.username}</p>
                
                {/* Verification Badge */}
                {profile.isVerified && (
                  <div className="inline-flex items-center gap-2 mt-4 px-4 py-2 bg-green-100 text-green-700 rounded-full font-semibold">
                    <span className="text-xl">✓</span>
                    <span>Verified Account</span>
                  </div>
                )}
              </div>

              {/* Stats Cards */}
              {isOwnProfile && (
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8 animate-fade-in-up" style={{ animationDelay: '0.4s' }}>
                  <div className="bg-gradient-to-br from-purple-50 to-pink-50 rounded-2xl p-6 border-2 border-purple-100 hover:border-purple-300 transition-all duration-300 hover:scale-105">
                    <div className="text-3xl mb-2">🎉</div>
                    <div className="text-3xl font-black text-gray-900">{myEvents.length}</div>
                    <div className="text-sm text-gray-600 font-medium">Events Created</div>
                  </div>
                  
                  <div className="bg-gradient-to-br from-blue-50 to-cyan-50 rounded-2xl p-6 border-2 border-blue-100 hover:border-blue-300 transition-all duration-300 hover:scale-105">
                    <div className="text-3xl mb-2">🎫</div>
                    <div className="text-3xl font-black text-gray-900">
                      {myEvents.reduce((sum, event) => sum + (event.tickets?.length || 0), 0)}
                    </div>
                    <div className="text-sm text-gray-600 font-medium">Ticket Types</div>
                  </div>
                  
                  <div className="bg-gradient-to-br from-green-50 to-teal-50 rounded-2xl p-6 border-2 border-green-100 hover:border-green-300 transition-all duration-300 hover:scale-105">
                    <div className="text-3xl mb-2">📅</div>
                    <div className="text-3xl font-black text-gray-900">
                      {new Date(profile.createdAt).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}
                    </div>
                    <div className="text-sm text-gray-600 font-medium">Member Since</div>
                  </div>
                  
                  <div className="bg-gradient-to-br from-orange-50 to-red-50 rounded-2xl p-6 border-2 border-orange-100 hover:border-orange-300 transition-all duration-300 hover:scale-105">
                    <div className="text-3xl mb-2">⭐</div>
                    <div className="text-3xl font-black text-gray-900">Pro</div>
                    <div className="text-sm text-gray-600 font-medium">Account Type</div>
                  </div>
                </div>
              )}

              {/* Tabs */}
              {isOwnProfile && (
                <div className="border-b border-gray-200 mb-8 animate-fade-in-up" style={{ animationDelay: '0.5s' }}>
                  <div className="flex gap-2 overflow-x-auto">
                    <button
                      onClick={() => setActiveTab('info')}
                      className={`px-6 py-4 font-bold text-lg transition-all duration-300 border-b-4 whitespace-nowrap ${
                        activeTab === 'info'
                          ? 'border-orange-500 text-orange-500'
                          : 'border-transparent text-gray-500 hover:text-gray-900 hover:border-gray-300'
                      }`}
                    >
                      📋 Profile Info
                    </button>
                    <button
                      onClick={() => setActiveTab('events')}
                      className={`px-6 py-4 font-bold text-lg transition-all duration-300 border-b-4 whitespace-nowrap ${
                        activeTab === 'events'
                          ? 'border-orange-500 text-orange-500'
                          : 'border-transparent text-gray-500 hover:text-gray-900 hover:border-gray-300'
                      }`}
                    >
                      🎉 My Events ({myEvents.length})
                    </button>
                  </div>
                </div>
              )}

              {/* Tab Content */}
              {activeTab === 'info' && (
                <div className="space-y-8 animate-fade-in-up" style={{ animationDelay: '0.6s' }}>
                  {/* Contact Information */}
                  <div className="bg-gradient-to-br from-gray-50 to-white rounded-2xl p-8 border-2 border-gray-100">
                    <h2 className="text-2xl font-black text-gray-900 mb-6 flex items-center gap-3">
                      <span className="text-3xl">📞</span>
                      Contact Information
                    </h2>
                    <div className="space-y-4">
                      <div className="flex items-center gap-4 p-4 bg-white rounded-xl border border-gray-200 hover:border-orange-300 transition-colors">
                        <div className="w-12 h-12 bg-gradient-to-br from-orange-100 to-red-100 rounded-xl flex items-center justify-center text-2xl">
                          📧
                        </div>
                        <div>
                          <div className="text-sm text-gray-500 font-medium">Email Address</div>
                          <div className="text-lg font-semibold text-gray-900">{profile.email}</div>
                        </div>
                      </div>
                      <div className="flex items-center gap-4 p-4 bg-white rounded-xl border border-gray-200 hover:border-orange-300 transition-colors">
                        <div className="w-12 h-12 bg-gradient-to-br from-blue-100 to-cyan-100 rounded-xl flex items-center justify-center text-2xl">
                          📱
                        </div>
                        <div>
                          <div className="text-sm text-gray-500 font-medium">Phone Number</div>
                          <div className="text-lg font-semibold text-gray-900">{profile.phone}</div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Account Details */}
                  <div className="bg-gradient-to-br from-purple-50 to-pink-50 rounded-2xl p-8 border-2 border-purple-100">
                    <h2 className="text-2xl font-black text-gray-900 mb-6 flex items-center gap-3">
                      <span className="text-3xl">🔐</span>
                      Account Details
                    </h2>
                    <div className="grid md:grid-cols-2 gap-4">
                      <div className="p-4 bg-white rounded-xl border border-purple-200">
                        <div className="text-sm text-gray-500 font-medium mb-1">Account ID</div>
                        <div className="text-xl font-bold text-gray-900">#{profile.id}</div>
                      </div>
                      <div className="p-4 bg-white rounded-xl border border-purple-200">
                        <div className="text-sm text-gray-500 font-medium mb-1">Member Since</div>
                        <div className="text-xl font-bold text-gray-900">
                          {new Date(profile.createdAt).toLocaleDateString('en-US', {
                            year: 'numeric',
                            month: 'long',
                            day: 'numeric'
                          })}
                        </div>
                      </div>
                      <div className="p-4 bg-white rounded-xl border border-purple-200">
                        <div className="text-sm text-gray-500 font-medium mb-1">Username</div>
                        <div className="text-xl font-bold text-gray-900">@{profile.username}</div>
                      </div>
                      <div className="p-4 bg-white rounded-xl border border-purple-200">
                        <div className="text-sm text-gray-500 font-medium mb-1">Status</div>
                        <div className="text-xl font-bold text-green-600">Active</div>
                      </div>
                    </div>
                  </div>

                  {/* Quick Links */}
                  {isOwnProfile && (
                    <div className="grid md:grid-cols-3 gap-4">
                      <Link
                        to="/my-tickets"
                        className="group p-6 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-2xl text-white hover:shadow-2xl transition-all duration-300 hover:scale-105"
                      >
                        <div className="text-4xl mb-3">🎫</div>
                        <div className="text-xl font-bold mb-1">My Tickets</div>
                        <div className="text-blue-100">View purchased tickets</div>
                      </Link>
                      <Link
                        to="/events/create"
                        className="group p-6 bg-gradient-to-br from-orange-500 to-red-500 rounded-2xl text-white hover:shadow-2xl transition-all duration-300 hover:scale-105"
                      >
                        <div className="text-4xl mb-3">➕</div>
                        <div className="text-xl font-bold mb-1">Create Event</div>
                        <div className="text-orange-100">Start a new event</div>
                      </Link>
                      <Link
                        to="/dashboard"
                        className="group p-6 bg-gradient-to-br from-purple-500 to-pink-500 rounded-2xl text-white hover:shadow-2xl transition-all duration-300 hover:scale-105"
                      >
                        <div className="text-4xl mb-3">📊</div>
                        <div className="text-xl font-bold mb-1">Dashboard</div>
                        <div className="text-purple-100">Manage your events</div>
                      </Link>
                    </div>
                  )}
                </div>
              )}

              {activeTab === 'events' && isOwnProfile && (
                <div className="animate-fade-in-up" style={{ animationDelay: '0.6s' }}>
                  <div className="flex justify-between items-center mb-8">
                    <h2 className="text-3xl font-black text-gray-900">My Events</h2>
                    <Link
                      to="/events/create"
                      className="px-6 py-3 bg-gradient-to-r from-orange-500 to-red-500 text-white rounded-xl font-bold hover:shadow-xl transition-all duration-300 hover:scale-105"
                    >
                      + Create Event
                    </Link>
                  </div>
                  
                  {myEvents.length > 0 ? (
                    <div className="grid md:grid-cols-2 gap-6">
                      {myEvents.map((event, index) => (
                        <div
                          key={event.id}
                          className="group bg-white rounded-2xl overflow-hidden shadow-lg hover:shadow-2xl transition-all duration-500 hover:-translate-y-2 border-2 border-transparent hover:border-orange-500 animate-fade-in-up"
                          style={{ animationDelay: `${index * 0.1}s` }}
                        >
                          {/* Event Image */}
                          <div className="relative h-48 bg-gradient-to-br from-orange-100 to-red-100 overflow-hidden">
                            {event.image ? (
                              <img 
                                src={event.image} 
                                alt={event.title} 
                                className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" 
                              />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center text-7xl group-hover:scale-110 transition-transform duration-500">
                                🎉
                              </div>
                            )}
                            <div className="absolute top-4 left-4">
                              <span className="px-4 py-2 bg-white/90 backdrop-blur-sm text-gray-900 text-sm font-bold rounded-full">
                                {event.category}
                              </span>
                            </div>
                          </div>

                          <div className="p-6">
                            <h3 className="text-2xl font-bold text-gray-900 mb-3 line-clamp-2 group-hover:text-orange-500 transition-colors">
                              {event.title}
                            </h3>
                            
                            <div className="space-y-2 mb-4 text-gray-600">
                              <div className="flex items-center gap-2 text-sm">
                                <span>📅</span>
                                <span>{new Date(event.startDate).toLocaleDateString('en-US', { 
                                  month: 'short', 
                                  day: 'numeric', 
                                  year: 'numeric' 
                                })}</span>
                              </div>
                              <div className="flex items-center gap-2 text-sm">
                                <span>📍</span>
                                <span className="line-clamp-1">{event.location}</span>
                              </div>
                              <div className="flex items-center gap-2 text-sm">
                                <span>🎫</span>
                                <span>{event.tickets?.length || 0} ticket types</span>
                              </div>
                            </div>

                            <div className="flex gap-2">
                              <Link
                                to={`/events/${event.id}`}
                                className="flex-1 px-4 py-3 bg-gray-100 text-gray-900 rounded-xl font-semibold hover:bg-gray-200 transition-all duration-300 text-center"
                              >
                                View
                              </Link>
                              <Link
                                to={`/events/${event.id}/manage`}
                                className="flex-1 px-4 py-3 bg-gradient-to-r from-orange-500 to-red-500 text-white rounded-xl font-semibold hover:shadow-lg transition-all duration-300 text-center"
                              >
                                Manage
                              </Link>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-20 bg-gradient-to-br from-gray-50 to-white rounded-3xl border-2 border-dashed border-gray-300">
                      <div className="text-8xl mb-6">🎪</div>
                      <h3 className="text-3xl font-bold text-gray-900 mb-4">No Events Yet</h3>
                      <p className="text-xl text-gray-600 mb-8">Start creating amazing events and reach your audience</p>
                      <Link
                        to="/events/create"
                        className="inline-block px-10 py-5 bg-gradient-to-r from-orange-500 to-red-500 text-white rounded-2xl font-bold text-lg hover:shadow-2xl transition-all duration-300 hover:scale-105"
                      >
                        Create Your First Event
                      </Link>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Profile;
