import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

function Checkout() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();
  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState('');
  const [cart, setCart] = useState([]);

  useEffect(() => {
    if (!user) {
      navigate('/signin');
      return;
    }

    const eventId = location.state?.eventId;
    if (!eventId) {
      navigate('/events');
      return;
    }

    fetchEvent(eventId);
  }, [user, location.state]);

  const fetchEvent = async (eventId) => {
    try {
      const response = await fetch(`http://localhost:5000/api/events/${eventId}`);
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

  const addToCart = (ticket) => {
    const existingItem = cart.find(item => item.ticket.id === ticket.id);
    if (existingItem) {
      updateQuantity(ticket.id, existingItem.quantity + 1);
    } else {
      setCart([...cart, { ticket, quantity: 1 }]);
    }
  };

  const updateQuantity = (ticketId, newQuantity) => {
    const ticket = event.tickets.find(t => t.id === ticketId);
    const available = ticket.quantity - ticket.sold;

    if (newQuantity < 1) {
      removeFromCart(ticketId);
      return;
    }

    if (newQuantity > available) {
      alert(`Only ${available} tickets available`);
      return;
    }

    setCart(cart.map(item => 
      item.ticket.id === ticketId 
        ? { ...item, quantity: newQuantity }
        : item
    ));
  };

  const removeFromCart = (ticketId) => {
    setCart(cart.filter(item => item.ticket.id !== ticketId));
  };

  const calculateTotal = () => {
    return cart.reduce((sum, item) => sum + (item.ticket.price * item.quantity), 0);
  };

  const handleCheckout = async () => {
    if (cart.length === 0) {
      alert('Please add tickets to your cart');
      return;
    }

    setProcessing(true);
    setError('');

    try {
      const token = localStorage.getItem('token');
      const items = cart.map(item => ({
        ticketId: item.ticket.id,
        quantity: item.quantity
      }));

      const response = await fetch('http://localhost:5000/api/orders', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ items })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to complete order');
      }

      // Redirect to order confirmation page
      navigate(`/orders/${data.order.id}/confirmation`);
    } catch (err) {
      setError(err.message);
    } finally {
      setProcessing(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-900 to-purple-900 text-white flex items-center justify-center">
        <div className="text-xl">Loading...</div>
      </div>
    );
  }

  if (error && !event) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-900 to-purple-900 text-white flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold mb-4">Error</h2>
          <p className="text-gray-400 mb-6">{error}</p>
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

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-900 to-purple-900 text-white py-16 px-4">
      <div className="max-w-7xl mx-auto">
        <button
          onClick={() => navigate(`/events/${event.id}`)}
          className="mb-6 px-4 py-2 bg-white/5 border border-white/10 hover:bg-white/10 rounded-lg transition-all"
        >
          ← Back to Event
        </button>

        <h1 className="text-4xl font-bold mb-8">Checkout</h1>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Ticket Selection */}
          <div className="lg:col-span-2">
            <div className="bg-white/5 backdrop-blur-sm rounded-2xl p-6 border border-white/10 mb-6">
              <h2 className="text-2xl font-bold mb-4">{event.title}</h2>
              <div className="flex items-center gap-4 text-gray-400 text-sm">
                <span>📅 {new Date(event.startDate).toLocaleDateString()}</span>
                <span>📍 {event.location}</span>
              </div>
            </div>

            <div className="bg-white/5 backdrop-blur-sm rounded-2xl p-6 border border-white/10">
              <h3 className="text-xl font-bold mb-4">Select Tickets</h3>
              
              {event.tickets && event.tickets.length > 0 ? (
                <div className="space-y-4">
                  {event.tickets.map((ticket) => {
                    const available = ticket.quantity - ticket.sold;
                    const inCart = cart.find(item => item.ticket.id === ticket.id);

                    return (
                      <div
                        key={ticket.id}
                        className="bg-white/5 border border-white/10 rounded-xl p-4 hover:bg-white/10 transition-all"
                      >
                        <div className="flex justify-between items-start mb-2">
                          <div>
                            <h4 className="text-lg font-bold">{ticket.name}</h4>
                            <p className="text-sm text-gray-400">{ticket.type}</p>
                            {ticket.description && (
                              <p className="text-sm text-gray-400 mt-1">{ticket.description}</p>
                            )}
                          </div>
                          <div className="text-right">
                            <p className="text-xl font-bold text-purple-400">${ticket.price}</p>
                            <p className="text-xs text-gray-400">{available} available</p>
                          </div>
                        </div>

                        {available > 0 ? (
                          inCart ? (
                            <div className="flex items-center gap-3 mt-4">
                              <button
                                onClick={() => updateQuantity(ticket.id, inCart.quantity - 1)}
                                className="w-10 h-10 bg-white/10 hover:bg-white/20 rounded-lg font-bold"
                              >
                                -
                              </button>
                              <span className="w-12 text-center font-bold">{inCart.quantity}</span>
                              <button
                                onClick={() => updateQuantity(ticket.id, inCart.quantity + 1)}
                                className="w-10 h-10 bg-white/10 hover:bg-white/20 rounded-lg font-bold"
                              >
                                +
                              </button>
                              <button
                                onClick={() => removeFromCart(ticket.id)}
                                className="ml-auto px-4 py-2 bg-red-500/20 text-red-400 hover:bg-red-500/30 rounded-lg text-sm"
                              >
                                Remove
                              </button>
                            </div>
                          ) : (
                            <button
                              onClick={() => addToCart(ticket)}
                              className="w-full mt-4 py-2 bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 rounded-lg font-semibold transition-all"
                            >
                              Add to Cart
                            </button>
                          )
                        ) : (
                          <p className="text-red-400 text-sm mt-4">Sold Out</p>
                        )}
                      </div>
                    );
                  })}
                </div>
              ) : (
                <p className="text-gray-400">No tickets available</p>
              )}
            </div>
          </div>

          {/* Order Summary */}
          <div className="lg:col-span-1">
            <div className="bg-white/5 backdrop-blur-sm rounded-2xl p-6 border border-white/10 sticky top-4">
              <h3 className="text-xl font-bold mb-4">Order Summary</h3>

              {cart.length > 0 ? (
                <>
                  <div className="space-y-3 mb-6">
                    {cart.map((item) => (
                      <div key={item.ticket.id} className="flex justify-between text-sm">
                        <div>
                          <p className="font-medium">{item.ticket.name}</p>
                          <p className="text-gray-400">Qty: {item.quantity} × ${item.ticket.price}</p>
                        </div>
                        <p className="font-bold">${(item.ticket.price * item.quantity).toFixed(2)}</p>
                      </div>
                    ))}
                  </div>

                  <div className="border-t border-white/10 pt-4 mb-6">
                    <div className="flex justify-between text-lg font-bold">
                      <span>Total</span>
                      <span className="text-purple-400">${calculateTotal().toFixed(2)}</span>
                    </div>
                  </div>

                  {error && (
                    <div className="mb-4 p-3 bg-red-500/20 border border-red-500/50 rounded-lg text-red-400 text-sm">
                      {error}
                    </div>
                  )}

                  <button
                    onClick={handleCheckout}
                    disabled={processing}
                    className="w-full py-3 bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 rounded-lg font-semibold transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {processing ? 'Processing...' : 'Complete Purchase'}
                  </button>

                  <p className="text-xs text-gray-400 text-center mt-4">
                    By completing this purchase, you agree to our terms and conditions
                  </p>
                </>
              ) : (
                <p className="text-gray-400 text-center py-8">Your cart is empty</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Checkout;
