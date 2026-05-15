import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

function MyTickets() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedTicket, setSelectedTicket] = useState(null);

  useEffect(() => {
    if (!user) {
      navigate('/signin');
      return;
    }
    fetchOrders();
  }, [user]);

  const fetchOrders = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('http://localhost:5000/api/orders/my-orders', {
        headers: { 'Authorization': `Bearer ${token}` }
      });

      const data = await response.json();
      if (response.ok) {
        setOrders(data.orders);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleCancelPurchase = async (purchaseId) => {
    if (!confirm('Are you sure you want to cancel this purchase?')) return;

    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`http://localhost:5000/api/purchases/${purchaseId}/cancel`, {
        method: 'PUT',
        headers: { 'Authorization': `Bearer ${token}` }
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.error);

      alert('Purchase cancelled successfully!');
      fetchOrders();
    } catch (err) {
      alert(err.message);
    }
  };

  const downloadQRCode = (qrCodeData, ticketName, index) => {
    const link = document.createElement('a');
    link.href = qrCodeData;
    link.download = `ticket-${ticketName}-${index + 1}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-900 to-purple-900 text-white flex items-center justify-center">
        <div className="text-xl">Loading your tickets...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-900 to-purple-900 text-white py-16 px-4">
      <div className="max-w-6xl mx-auto">
        <div className="mb-8">
          <h1 className="text-4xl md:text-5xl font-bold mb-4">
            <span className="bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
              My Tickets
            </span>
          </h1>
          <p className="text-gray-400">View and manage your purchased tickets</p>
        </div>

        {orders.length > 0 ? (
          <div className="space-y-6">
            {orders.map((order) => (
              <div key={order.id} className="space-y-4">
                <div className="bg-white/5 backdrop-blur-sm rounded-xl p-4 border border-white/10">
                  <div className="flex justify-between items-center">
                    <div>
                      <h3 className="text-lg font-bold">Order #{order.id}</h3>
                      <p className="text-sm text-gray-400">
                        {new Date(order.createdAt).toLocaleDateString('en-US', {
                          month: 'long',
                          day: 'numeric',
                          year: 'numeric'
                        })}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm text-gray-400">Total</p>
                      <p className="text-xl font-bold text-purple-400">${order.totalAmount.toFixed(2)}</p>
                    </div>
                  </div>
                </div>

                {order.purchases.map((purchase) => (
                  <div
                    key={purchase.id}
                    className="bg-white/5 backdrop-blur-sm rounded-2xl overflow-hidden border border-white/10 hover:bg-white/10 transition-all"
                  >
                    <div className="md:flex">
                      <div className="md:w-1/3 h-48 md:h-auto bg-gradient-to-br from-blue-500/20 to-purple-500/20 flex items-center justify-center">
                        {purchase.ticket.event.image ? (
                          <img
                            src={purchase.ticket.event.image}
                            alt={purchase.ticket.event.title}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <span className="text-6xl">🎫</span>
                        )}
                      </div>

                      <div className="flex-1 p-6">
                        <div className="flex justify-between items-start mb-4">
                          <div>
                            <h2 className="text-2xl font-bold mb-2">{purchase.ticket.event.title}</h2>
                            <span
                              className={`inline-block px-3 py-1 rounded-full text-xs font-semibold ${
                                purchase.status === 'confirmed'
                                  ? 'bg-green-500/20 text-green-400'
                                  : 'bg-red-500/20 text-red-400'
                              }`}
                            >
                              {purchase.status.toUpperCase()}
                            </span>
                          </div>
                        </div>

                        <div className="grid md:grid-cols-2 gap-4 mb-4">
                          <div className="space-y-2">
                            <div className="flex items-center gap-2 text-gray-300">
                              <span>🎟️</span>
                              <span>{purchase.ticket.name} ({purchase.ticket.type})</span>
                            </div>
                            <div className="flex items-center gap-2 text-gray-300">
                              <span>📅</span>
                              <span>
                                {new Date(purchase.ticket.event.startDate).toLocaleDateString('en-US', {
                                  month: 'long',
                                  day: 'numeric',
                                  year: 'numeric'
                                })}
                              </span>
                            </div>
                            <div className="flex items-center gap-2 text-gray-300">
                              <span>📍</span>
                              <span>{purchase.ticket.event.location}</span>
                            </div>
                          </div>

                          <div className="space-y-2">
                            <div className="flex items-center gap-2 text-gray-300">
                              <span>🔢</span>
                              <span>Quantity: {purchase.quantity}</span>
                            </div>
                            <div className="flex items-center gap-2 text-gray-300">
                              <span>💰</span>
                              <span className="font-semibold text-purple-400">
                                Subtotal: ${purchase.totalPrice.toFixed(2)}
                              </span>
                            </div>
                          </div>
                        </div>

                        {purchase.ticketRecords && purchase.ticketRecords.length > 0 && (
                          <div className="mb-4">
                            <button
                              onClick={() => setSelectedTicket(selectedTicket === purchase.id ? null : purchase.id)}
                              className="w-full py-2 bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 rounded-lg font-semibold transition-all"
                            >
                              {selectedTicket === purchase.id ? 'Hide QR Codes' : 'Show QR Codes'}
                            </button>

                            {selectedTicket === purchase.id && (
                              <div className="mt-4 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                                {purchase.ticketRecords.map((ticketRecord, index) => (
                                  <div
                                    key={ticketRecord.id}
                                    className="bg-white/5 border border-white/10 rounded-lg p-3"
                                  >
                                    <p className="text-xs text-center text-gray-400 mb-2">
                                      Ticket #{index + 1}
                                    </p>
                                    <div className="bg-white p-2 rounded mb-2">
                                      <img
                                        src={ticketRecord.qrCodeData}
                                        alt={`QR Code ${index + 1}`}
                                        className="w-full h-auto"
                                      />
                                    </div>
                                    <button
                                      onClick={() => downloadQRCode(ticketRecord.qrCodeData, purchase.ticket.name, index)}
                                      className="w-full py-1 bg-white/10 hover:bg-white/20 rounded text-xs transition-all"
                                    >
                                      Download
                                    </button>
                                    <p className="text-xs text-center mt-2">
                                      {ticketRecord.isUsed ? (
                                        <span className="text-red-400">Used</span>
                                      ) : (
                                        <span className="text-green-400">Valid</span>
                                      )}
                                    </p>
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>
                        )}

                        <div className="flex gap-4 pt-4 border-t border-white/10">
                          <button
                            onClick={() => navigate(`/events/${purchase.ticket.event.id}`)}
                            className="px-6 py-2 bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 rounded-lg font-semibold transition-all"
                          >
                            View Event
                          </button>
                          {purchase.status === 'confirmed' && (
                            <button
                              onClick={() => handleCancelPurchase(purchase.id)}
                              className="px-6 py-2 bg-red-500/20 border border-red-500/50 hover:bg-red-500/30 text-red-400 rounded-lg font-semibold transition-all"
                            >
                              Cancel
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-20">
            <div className="text-6xl mb-4">🎫</div>
            <h3 className="text-2xl font-bold mb-2">No tickets yet</h3>
            <p className="text-gray-400 mb-6">Start exploring events and purchase your first ticket!</p>
            <button
              onClick={() => navigate('/events')}
              className="px-6 py-3 bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 rounded-lg font-semibold"
            >
              Browse Events
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export default MyTickets;
