import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import AnimatedBackground from '../components/AnimatedBackground';

function Events() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [isVisible, setIsVisible] = useState(false);

  const categories = [
    { name: 'All', icon: '🎯', color: 'from-purple-500 to-pink-500' },
    { name: 'Music', icon: '🎵', color: 'from-blue-500 to-cyan-500' },
    { name: 'Technology', icon: '💻', color: 'from-green-500 to-teal-500' },
    { name: 'Food', icon: '🍕', color: 'from-yellow-500 to-orange-500' },
    { name: 'Sports', icon: '⚽', color: 'from-red-500 to-pink-500' },
    { name: 'Art', icon: '🎨', color: 'from-indigo-500 to-purple-500' },
    { name: 'Business', icon: '💼', color: 'from-gray-600 to-gray-800' },
    { name: 'Education', icon: '📚', color: 'from-blue-600 to-indigo-600' },
    { name: 'Other', icon: '✨', color: 'from-pink-500 to-rose-500' }
  ];

  useEffect(() => {
    fetchEvents();
    setIsVisible(true);
  }, [selectedCategory]);

  const fetchEvents = async () => {
    try {
      const url = selectedCategory === 'All' 
        ? 'http://localhost:5000/api/events'
        : `http://localhost:5000/api/events?category=${selectedCategory}`;
      
      const response = await fetch(url);
      const data = await response.json();
      
      if (response.ok) {
        setEvents(data.events);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const filteredEvents = events.filter(event =>
    event.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    event.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
    event.location.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-orange-50 via-white to-red-50 flex items-center justify-center">
        <div className="text-center">
          <div className="relative w-24 h-24 mx-auto mb-6">
            <div className="absolute inset-0 border-4 border-orange-200 rounded-full"></div>
            <div className="absolute inset-0 border-4 border-orange-500 border-t-transparent rounded-full animate-spin"></div>
          </div>
          <div className="text-2xl font-bold gradient-text mb-2">Loading Events</div>
          <div className="text-gray-600">Discovering amazing experiences...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="relative min-h-screen overflow-hidden">
      <AnimatedBackground />
      
      <div className="relative py-20 px-4">
        <div className="max-w-7xl mx-auto">
          {/* Header Section */}
          <div className={`mb-16 text-center transition-all duration-1000 ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'}`}>
            <div className="inline-block mb-6">
              <span className="px-6 py-2 bg-gradient-to-r from-orange-500 to-red-500 text-white rounded-full text-sm font-semibold shadow-lg">
                🎉 {events.length} Amazing Events
              </span>
            </div>
            
            <h1 className="text-5xl md:text-7xl font-black mb-6 leading-tight">
              Discover Your Next
              <br />
              <span className="gradient-text">Unforgettable Experience</span>
            </h1>
            
            <p className="text-xl text-gray-600 mb-8 max-w-2xl mx-auto">
              From concerts to conferences, find events that inspire and excite you
            </p>

            {/* Search Bar */}
            <div className="max-w-2xl mx-auto mb-8">
              <div className="relative">
                <input
                  type="text"
                  placeholder="Search events by name, location, or description..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full px-6 py-5 pl-14 rounded-2xl border-2 border-gray-200 focus:border-orange-500 focus:outline-none text-lg shadow-lg transition-all duration-300"
                />
                <span className="absolute left-5 top-1/2 -translate-y-1/2 text-2xl">🔍</span>
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery('')}
                    className="absolute right-5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  >
                    ✕
                  </button>
                )}
              </div>
            </div>

            {user && (
              <button
                onClick={() => navigate('/events/create')}
                className="group relative px-10 py-5 bg-gradient-to-r from-orange-500 to-red-500 text-white rounded-2xl font-bold text-lg shadow-2xl hover:shadow-orange-500/50 transition-all duration-300 hover:scale-105 overflow-hidden"
              >
                <span className="relative z-10 flex items-center gap-2">
                  <span className="text-2xl">+</span>
                  Create Your Event
                </span>
                <div className="absolute inset-0 bg-gradient-to-r from-red-500 to-orange-500 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
              </button>
            )}
          </div>

          {/* Category Filter */}
          <div className="mb-16 animate-fade-in-up" style={{ animationDelay: '0.2s' }}>
            <h3 className="text-2xl font-bold text-gray-900 mb-6 text-center">Browse by Category</h3>
            <div className="flex flex-wrap justify-center gap-4">
              {categories.map((category, index) => (
                <button
                  key={category.name}
                  onClick={() => setSelectedCategory(category.name)}
                  className={`group relative px-6 py-4 rounded-2xl font-semibold transition-all duration-300 overflow-hidden ${
                    selectedCategory === category.name
                      ? 'bg-gradient-to-r from-orange-500 to-red-500 text-white shadow-xl scale-110'
                      : 'bg-white text-gray-700 hover:text-gray-900 shadow-lg hover:shadow-xl hover:scale-105'
                  }`}
                  style={{ animationDelay: `${index * 0.05}s` }}
                >
                  <span className="relative z-10 flex items-center gap-2">
                    <span className="text-xl">{category.icon}</span>
                    <span>{category.name}</span>
                  </span>
                  {selectedCategory !== category.name && (
                    <div className={`absolute inset-0 bg-gradient-to-r ${category.color} opacity-0 group-hover:opacity-10 transition-opacity duration-300`} />
                  )}
                </button>
              ))}
            </div>
          </div>

          {/* Results Count */}
          {searchQuery && (
            <div className="mb-8 text-center">
              <p className="text-lg text-gray-600">
                Found <span className="font-bold text-orange-500">{filteredEvents.length}</span> event{filteredEvents.length !== 1 ? 's' : ''} matching "{searchQuery}"
              </p>
            </div>
          )}

          {/* Events Grid */}
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredEvents.map((event, index) => (
              <div 
                key={event.id} 
                className="group bg-white rounded-3xl overflow-hidden shadow-xl hover:shadow-2xl transition-all duration-500 hover:-translate-y-3 border-2 border-transparent hover:border-orange-500 animate-fade-in-up"
                style={{ animationDelay: `${index * 0.1}s` }}
              >
                {/* Event Image */}
                <div className="relative w-full h-56 bg-gradient-to-br from-orange-100 to-red-100 overflow-hidden">
                  {event.image ? (
                    <img 
                      src={event.image} 
                      alt={event.title} 
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" 
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-8xl group-hover:scale-110 transition-transform duration-500">
                      🎉
                    </div>
                  )}
                  
                  {/* Category Badge Overlay */}
                  <div className="absolute top-4 left-4">
                    <span className="inline-flex items-center gap-2 bg-white/90 backdrop-blur-sm text-gray-900 text-xs font-bold px-4 py-2 rounded-full shadow-lg">
                      {categories.find(c => c.name === event.category)?.icon || '✨'}
                      {event.category}
                    </span>
                  </div>

                  {/* Gradient Overlay */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                </div>

                <div className="p-6">
                  {/* Event Title */}
                  <h2 className="text-2xl font-bold mb-4 text-gray-900 group-hover:text-orange-500 transition-colors line-clamp-2">
                    {event.title}
                  </h2>

                  {/* Event Details */}
                  <div className="space-y-3 mb-5">
                    <div className="flex items-center gap-3 text-gray-600">
                      <span className="text-xl">📅</span>
                      <span className="text-sm font-medium">
                        {new Date(event.startDate).toLocaleDateString('en-US', { 
                          weekday: 'short',
                          month: 'short', 
                          day: 'numeric', 
                          year: 'numeric' 
                        })}
                      </span>
                    </div>
                    <div className="flex items-center gap-3 text-gray-600">
                      <span className="text-xl">📍</span>
                      <span className="text-sm font-medium line-clamp-1">{event.location}</span>
                    </div>
                    <div className="flex items-center gap-3 text-gray-600">
                      <span className="text-xl">👤</span>
                      <span className="text-sm font-medium">By {event.owner.fullName}</span>
                    </div>
                  </div>

                  {/* Description */}
                  <p className="text-gray-600 mb-6 leading-relaxed line-clamp-2 text-sm">
                    {event.description}
                  </p>

                  {/* Ticket Info */}
                  {event.tickets && event.tickets.length > 0 && (
                    <div className="mb-6 p-3 bg-orange-50 rounded-xl">
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-gray-600">Starting from</span>
                        <span className="text-xl font-bold text-orange-500">
                          ${Math.min(...event.tickets.map(t => t.price)).toFixed(2)}
                        </span>
                      </div>
                    </div>
                  )}

                  {/* Action Button */}
                  <button 
                    onClick={() => navigate(`/events/${event.id}`)}
                    className="w-full bg-gradient-to-r from-orange-500 to-red-500 text-white font-bold py-4 px-6 rounded-xl hover:from-orange-600 hover:to-red-600 transition-all duration-300 shadow-lg hover:shadow-xl transform group-hover:scale-105"
                  >
                    View Details & Get Tickets
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Empty State */}
          {filteredEvents.length === 0 && (
            <div className="text-center py-20 animate-fade-in-up">
              <div className="text-8xl mb-6">🔍</div>
              <h3 className="text-3xl font-bold text-gray-900 mb-4">
                {searchQuery ? 'No matching events found' : 'No events found'}
              </h3>
              <p className="text-xl text-gray-600 mb-8">
                {searchQuery 
                  ? 'Try adjusting your search or browse all categories' 
                  : 'Try selecting a different category or check back later'}
              </p>
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="px-8 py-4 bg-gradient-to-r from-orange-500 to-red-500 text-white font-bold rounded-xl hover:shadow-xl transition-all duration-300 hover:scale-105"
                >
                  Clear Search
                </button>
              )}
            </div>
          )}

          {/* Call to Action */}
          {!user && filteredEvents.length > 0 && (
            <div className="mt-20 text-center animate-fade-in-up">
              <div className="bg-gradient-to-r from-orange-500 to-red-500 rounded-3xl p-12 shadow-2xl">
                <h3 className="text-4xl font-black text-white mb-4">
                  Ready to Create Your Own Event?
                </h3>
                <p className="text-xl text-orange-100 mb-8">
                  Join thousands of organizers and start selling tickets today
                </p>
                <button
                  onClick={() => navigate('/signup')}
                  className="px-10 py-5 bg-white text-orange-500 rounded-2xl font-bold text-lg shadow-xl hover:shadow-2xl transition-all duration-300 hover:scale-105"
                >
                  Sign Up Free
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default Events;
