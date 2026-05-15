import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

function Dashboard() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalEvents: 0,
    activeEvents: 0,
    totalRevenue: 0,
    totalTicketsSold: 0
  });

  useEffect(() => {
    if (!user) {
      navigate('/signin');
      return;
    }
    fetchDashboardData();
  }, [user]);

  const fetchDashboardData = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('http://localhost:5000/api/events/my-events', {
        headers: { 'Authorization': `Bearer ${token}` }
      });

      const data = await response.json();
      if (response.ok) {
        setEvents(data.events);
        calculateStats(data.events);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const calculateStats = (eventsList) => {
    const totalEvents = eventsList.length;
    const activeEvents = eventsList.filter(e => e.status === 'active').length;
    
    let totalRevenue = 0;
    let totalTicketsSold = 0;

    eventsList.forEach(event => {
      if (event.tickets) {
        event.tickets.forEach(ticket => {
          totalRevenue += ticket.sold * ticket.price;
          totalTicketsSold += ticket.sold;
        });
      }
    });

    setStats({ totalEvents, activeEvents, totalRevenue, totalTicketsSold });
  };

  const handleDeleteEvent = async (eventId) => {
    if (!confirm('Are you sure you want to delete this event? This action cannot be undone.')) {
      return;
    }

    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`http://localhost:5000/api/events/${eventId}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.error);

      alert('Event deleted successfully!');
      fetchDashboardData();
    } catch (err) {
      alert(err.message);
    }
  };

  const handleUpdateStatus = async (eventId, newStatus) => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`http://localhost:5000/api/events/${eventId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ status: newStatus })
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.error);

      alert('Event status updated!');
      fetchDashboardData();
    } catch (err) {
      alert(err.message);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-900 to-purple-900 text-white flex items-center justify-center">
        <div className="text-xl">Loading dashboard...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-900 to-purple-900 text-white py-16 px-4">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <div className="flex justify-between items-center mb-4">
            <h1 className="text-4xl md:text-5xl font-bold">
              <span className="bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
                Event Dashboard
              </span>
            </h1>
            <button
              onClick={() => navigate('/events/create')}
              className="px-6 py-3 bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 rounded-lg font-semibold transition-all"
            >
              + Create Event
            </button>
          </div>
          <p className="text-gray-400">Manage your events and track performance</p>
        </div>

        {/* Stats Cards */}
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl p-6">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-blue-500/20 rounded-lg flex items-center justify-center text-2xl">
                📅
              </div>
              <div>
                <p className="text-gray-400 text-sm">Total Events</p>
                <p className="text-3xl font-bold">{stats.totalEvents}</p>
              </div>
            </div>
          </div>

          <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl p-6">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-green-500/20 rounded-lg flex items-center justify-center text-2xl">
                ✓
              </div>
              <div>
                <p className="text-gray-400 text-sm">Active Events</p>
                <p className="text-3xl font-bold text-green-400">{stats.activeEvents}</p>
              </div>
            </div>
          </div>

          <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl p-6">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-purple-500/20 rounded-lg flex items-center justify-center text-2xl">
                💰
              </div>
              <div>
                <p className="text-gray-400 text-sm">Total Revenue</p>
                <p className="text-3xl font-bold text-purple-400">${stats.totalRevenue.toFixed(2)}</p>
              </div>
            </div>
          </div>

          <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl p-6">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-orange-500/20 rounded-lg flex items-center justify-center text-2xl">
                🎫
              </div>
              <div>
                <p className="text-gray-400 text-sm">Tickets Sold</p>
                <p className="text-3xl font-bold text-orange-400">{stats.totalTicketsSold}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Events List */}
        <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-2xl p-6">
          <h2 className="text-2xl font-bold mb-6">Your Events</h2>

          {events.length > 0 ? (
            <div className="space-y-4">
              {events.map((event) => {
                const totalTickets = event.tickets?.reduce((sum, t) => sum + t.quantity, 0) || 0;
                const soldTickets = event.tickets?.reduce((sum, t) => sum + t.sold, 0) || 0;
                const revenue = event.tickets?.reduce((sum, t) => sum + (t.sold * t.price), 0) || 0;

                return (
                  <div
                    key={event.id}
                    className="bg-white/5 border border-white/10 rounded-xl p-6 hover:bg-white/10 transition-all"
                  >
                    <div className="flex flex-col lg:flex-row gap-6">
                      <div className="lg:w-48 h-32 bg-gradient-to-br from-blue-500/20 to-purple-500/20 rounded-lg flex items-center justify-center flex-shrink-0">
                        {event.image ? (
                          <img
                            src={event.image}
                            alt={event.title}
                            className="w-full h-full object-cover rounded-lg"
                          />
                        ) : (
                          <span className="text-4xl">🎉</span>
                        )}
                      </div>

                      <div className="flex-1">
                        <div className="flex justify-between items-start mb-3">
                          <div>
                            <h3 className="text-xl font-bold mb-1">{event.title}</h3>
                            <div className="flex flex-wrap gap-2 items-center text-sm text-gray-400">
                              <span className="flex items-center gap-1">
                                📅 {new Date(event.startDate).toLocaleDateString()}
                              </span>
                              <span>•</span>
                              <span className="flex items-center gap-1">
                                📍 {event.location}
                              </span>
                              <span>•</span>
                              <span className="flex items-center gap-1">
                                🏷️ {event.category}
                              </span>
                            </div>
                          </div>
                          <span
                            className={`px-3 py-1 rounded-full text-xs font-semibold ${
                              event.status === 'active'
                                ? 'bg-green-500/20 text-green-400'
                                : event.status === 'completed'
                                ? 'bg-blue-500/20 text-blue-400'
                                : 'bg-red-500/20 text-red-400'
                            }`}
                          >
                            {event.status.toUpperCase()}
                          </span>
                        </div>

                        <div className="grid grid-cols-3 gap-4 mb-4">
                          <div className="bg-white/5 rounded-lg p-3">
                            <p className="text-xs text-gray-400 mb-1">Tickets</p>
                            <p className="text-lg font-bold">{soldTickets} / {totalTickets}</p>
                          </div>
                          <div className="bg-white/5 rounded-lg p-3">
                            <p className="text-xs text-gray-400 mb-1">Revenue</p>
                            <p className="text-lg font-bold text-green-400">${revenue.toFixed(2)}</p>
                          </div>
                          <div className="bg-white/5 rounded-lg p-3">
                            <p className="text-xs text-gray-400 mb-1">Ticket Types</p>
                            <p className="text-lg font-bold">{event.tickets?.length || 0}</p>
                          </div>
                        </div>

                        <div className="flex flex-wrap gap-2">
                          <button
                            onClick={() => navigate(`/events/${event.id}`)}
                            className="px-4 py-2 bg-white/10 hover:bg-white/20 border border-white/10 rounded-lg text-sm font-semibold transition-all"
                          >
                            View
                          </button>
                          <button
                            onClick={() => navigate(`/events/${event.id}/manage`)}
                            className="px-4 py-2 bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 rounded-lg text-sm font-semibold transition-all"
                          >
                            Manage
                          </button>
                          <button
                            onClick={() => navigate(`/events/${event.id}/edit`)}
                            className="px-4 py-2 bg-white/10 hover:bg-white/20 border border-white/10 rounded-lg text-sm font-semibold transition-all"
                          >
                            Edit
                          </button>
                          {event.status === 'active' && (
                            <button
                              onClick={() => handleUpdateStatus(event.id, 'completed')}
                              className="px-4 py-2 bg-blue-500/20 hover:bg-blue-500/30 border border-blue-500/50 text-blue-400 rounded-lg text-sm font-semibold transition-all"
                            >
                              Mark Complete
                            </button>
                          )}
                          <button
                            onClick={() => handleDeleteEvent(event.id)}
                            className="px-4 py-2 bg-red-500/20 hover:bg-red-500/30 border border-red-500/50 text-red-400 rounded-lg text-sm font-semibold transition-all"
                          >
                            Delete
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="text-center py-12">
              <div className="text-6xl mb-4">📅</div>
              <h3 className="text-2xl font-bold mb-2">No events yet</h3>
              <p className="text-gray-400 mb-6">Create your first event to get started!</p>
              <button
                onClick={() => navigate('/events/create')}
                className="px-6 py-3 bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 rounded-lg font-semibold"
              >
                Create Event
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default Dashboard;
