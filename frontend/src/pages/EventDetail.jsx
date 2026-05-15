import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

function EventDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [purchaseLoading, setPurchaseLoading] = useState(false);
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    fetchEvent();
  }, [id]);

  const fetchEvent = async () => {
    try {
      const response = await fetch(`http://localhost:5000/api/events/${id}`);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to load event');
      }

      setEvent(data.event);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handlePurchase = async (ticketId) => {
    if (!user) {
      navigate('/signin');
      return;
    }

    setPurchaseLoading(true);
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('http://localhost:5000/api/purchases', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ ticketId, quantity })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to purchase ticket');
      }

      alert('Ticket purchased successfully!');
      setSelectedTicket(null);
      setQuantity(1);
      fetchEvent();
    } catch (err) {
      alert(err.message);
    } finally {
      setPurchaseLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-900 to-purple-900 text-white flex items-center justify-center">
        <div className="text-xl">Loading event...</div>
      </div>
    );
  }

  if (error || !event) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-900 to-purple-900 text-white flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold mb-4">Error</h2>
          <p className="text-gray-400 mb-6">{error || 'Event not found'}</p>
          <button
            onClick={() => navigate('/events')}
            className="px-6 py-3 bg-gradient-to-r from-blue-500 to-purple-600 rounded-lg"
          >
            Back to Events
          </button>
        </div>
      </div>
    );
  }

  const isOwner = user?.id === event.owner.id;

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-900 to-purple-900 text-white py-16 px-4">
      <div className="max-w-6xl mx-auto">
        <button
          onClick={() => navigate('/events')}
          className="mb-6 px-4 py-2 bg-white/5 border border-white/10 hover:bg-white/10 rounded-lg transition-all"
        >
          ← Back to Events
        </button>

        <div className="bg-white/5 backdrop-blur-sm rounded-3xl overflow-hidden border border-white/10">
          {event.image && (
            <div className="h-64 bg-gradient-to-br from-blue-500/20 to-purple-500/20 flex items-center justify-center">
              <img src={event.image} alt={event.title} className="w-full h-full object-cover" />
            </div>
          )}

          <div className="p-8">
            <div className="flex justify-between items-start mb-6">
              <div>
                <span className="inline-block bg-gradient-to-r from-blue-500 to-purple-600 text-xs font-semibold px-4 py-2 rounded-full mb-4">
                  {event.category}
                </span>
                <h1 className="text-4xl font-bold mb-2">{event.title}</h1>
                <p className="text-gray-400">
                  Organized by{' '}
                  <span
                    onClick={() => navigate(`/profile/${event.owner.username}`)}
                    className="text-purple-400 hover:text-purple-300 cursor-pointer"
                  >
                    {event.owner.fullName}
                  </span>
                </p>
              </div>
              {isOwner && (
                <button
                  onClick={() => navigate(`/events/${id}/manage`)}
                  className="px-6 py-3 bg-gradient-to-r from-blue-500 to-purple-600 rounded-lg hover:from-blue-600 hover:to-purple-700"
                >
                  Manage Event
                </button>
              )}
            </div>

            <div className="grid md:grid-cols-2 gap-8 mb-8">
              <div className="space-y-4">
                <div className="flex items-center gap-3 text-gray-300">
                  <span className="text-2xl">📅</span>
                  <div>
                    <p className="text-sm text-gray-400">Start Date</p>
                    <p className="font-semibold">
                      {new Date(event.startDate).toLocaleString('en-US', {
                        dateStyle: 'full',
                        timeStyle: 'short'
                      })}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3 text-gray-300">
                  <span className="text-2xl">📍</span>
                  <div>
                    <p className="text-sm text-gray-400">Location</p>
                    <p className="font-semibold">{event.location}</p>
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <div className="flex items-center gap-3 text-gray-300">
                  <span className="text-2xl">🏁</span>
                  <div>
                    <p className="text-sm text-gray-400">End Date</p>
                    <p className="font-semibold">
                      {new Date(event.endDate).toLocaleString('en-US', {
                        dateStyle: 'full',
                        timeStyle: 'short'
                      })}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3 text-gray-300">
                  <span className="text-2xl">📧</span>
                  <div>
                    <p className="text-sm text-gray-400">Contact</p>
                    <p className="font-semibold">{event.owner.email}</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="mb-8">
              <h2 className="text-2xl font-bold mb-4">About This Event</h2>
              <p className="text-gray-300 leading-relaxed">{event.description}</p>
            </div>

            <div>
              <h2 className="text-2xl font-bold mb-6">Available Tickets</h2>
              {event.tickets && event.tickets.length > 0 ? (
                <>
                  <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {event.tickets.map((ticket) => {
                      const available = ticket.quantity - ticket.sold;
                      return (
                        <div
                          key={ticket.id}
                          className="bg-white/5 border border-white/10 rounded-xl p-6 hover:bg-white/10 transition-all"
                        >
                          <div className="flex justify-between items-start mb-4">
                            <div>
                              <h3 className="text-xl font-bold">{ticket.name}</h3>
                              <p className="text-sm text-gray-400">{ticket.type}</p>
                            </div>
                            <div className="text-right">
                              <p className="text-2xl font-bold text-purple-400">${ticket.price}</p>
                            </div>
                          </div>
                          {ticket.description && (
                            <p className="text-sm text-gray-400 mb-4">{ticket.description}</p>
                          )}
                          <div className="mb-4">
                            <p className="text-sm text-gray-400">
                              {available > 0 ? (
                                <span className="text-green-400">{available} available</span>
                              ) : (
                                <span className="text-red-400">Sold out</span>
                              )}
                            </p>
                          </div>
                          {!isOwner && available > 0 && (
                            <button
                              onClick={() => setSelectedTicket(ticket)}
                              className="w-full py-2 bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 rounded-lg font-semibold transition-all"
                            >
                              Buy Now
                            </button>
                          )}
                        </div>
                      );
                    })}
                  </div>
                  {!isOwner && event.tickets.some(t => (t.quantity - t.sold) > 0) && (
                    <div className="mt-6 text-center">
                      <button
                        onClick={() => navigate(`/events/${id}/checkout`, { state: { eventId: id } })}
                        className="px-8 py-3 bg-gradient-to-r from-green-500 to-blue-600 hover:from-green-600 hover:to-blue-700 rounded-lg font-semibold text-lg transition-all"
                      >
                        Go to Checkout
                      </button>
                    </div>
                  )}
                </>
              ) : (
                <p className="text-gray-400">No tickets available yet</p>
              )}
            </div>
          </div>
        </div>
      </div>

      {selectedTicket && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-gray-900 border border-white/10 rounded-2xl p-8 max-w-md w-full">
            <h3 className="text-2xl font-bold mb-4">Purchase Ticket</h3>
            <div className="mb-6">
              <p className="text-gray-400 mb-2">{selectedTicket.name}</p>
              <p className="text-3xl font-bold text-purple-400">${selectedTicket.price}</p>
            </div>
            <div className="mb-6">
              <label className="block text-sm font-medium mb-2">Quantity</label>
              <input
                type="number"
                min="1"
                max={selectedTicket.quantity - selectedTicket.sold}
                value={quantity}
                onChange={(e) => setQuantity(parseInt(e.target.value))}
                className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 text-white"
              />
            </div>
            <div className="mb-6 p-4 bg-white/5 rounded-lg">
              <div className="flex justify-between text-lg font-bold">
                <span>Total:</span>
                <span className="text-purple-400">${(selectedTicket.price * quantity).toFixed(2)}</span>
              </div>
            </div>
            <div className="flex gap-4">
              <button
                onClick={() => handlePurchase(selectedTicket.id)}
                disabled={purchaseLoading}
                className="flex-1 py-3 bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 rounded-lg font-semibold transition-all disabled:opacity-50"
              >
                {purchaseLoading ? 'Processing...' : 'Confirm Purchase'}
              </button>
              <button
                onClick={() => {
                  setSelectedTicket(null);
                  setQuantity(1);
                }}
                className="px-6 py-3 bg-white/5 border border-white/10 hover:bg-white/10 rounded-lg font-semibold transition-all"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default EventDetail;
