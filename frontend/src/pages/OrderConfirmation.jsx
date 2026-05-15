import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

function OrderConfirmation() {
  const { orderId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!user) {
      navigate('/signin');
      return;
    }

    fetchOrder();
  }, [orderId, user]);

  const fetchOrder = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`http://localhost:5000/api/orders/${orderId}`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to load order');
      }

      setOrder(data.order);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handlePrint = () => {
    window.print();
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
        <div className="text-xl">Loading order details...</div>
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-900 to-purple-900 text-white flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold mb-4">Error</h2>
          <p className="text-gray-400 mb-6">{error || 'Order not found'}</p>
          <button
            onClick={() => navigate('/my-tickets')}
            className="px-6 py-3 bg-gradient-to-r from-blue-500 to-purple-600 rounded-lg"
          >
            Go to My Tickets
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-900 to-purple-900 text-white py-16 px-4">
      <div className="max-w-4xl mx-auto">
        {/* Success Message */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-green-500/20 rounded-full mb-4">
            <span className="text-5xl">✓</span>
          </div>
          <h1 className="text-4xl font-bold mb-2">Order Confirmed!</h1>
          <p className="text-gray-400">Your tickets have been purchased successfully</p>
        </div>

        {/* Order Summary */}
        <div className="bg-white/5 backdrop-blur-sm rounded-2xl p-6 border border-white/10 mb-6">
          <div className="flex justify-between items-start mb-4">
            <div>
              <h2 className="text-2xl font-bold mb-2">Order #{order.id}</h2>
              <p className="text-gray-400">
                {new Date(order.createdAt).toLocaleString('en-US', {
                  dateStyle: 'medium',
                  timeStyle: 'short'
                })}
              </p>
            </div>
            <div className="text-right">
              <p className="text-sm text-gray-400">Total Amount</p>
              <p className="text-3xl font-bold text-green-400">${order.totalAmount.toFixed(2)}</p>
            </div>
          </div>

          <div className="flex gap-4 print:hidden">
            <button
              onClick={handlePrint}
              className="flex-1 py-3 bg-white/10 hover:bg-white/20 border border-white/10 rounded-lg font-semibold transition-all"
            >
              🖨️ Print Tickets
            </button>
            <button
              onClick={() => navigate('/my-tickets')}
              className="flex-1 py-3 bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 rounded-lg font-semibold transition-all"
            >
              View All Tickets
            </button>
          </div>
        </div>

        {/* Tickets with QR Codes */}
        <div className="space-y-6">
          {order.purchases.map((purchase) => (
            <div key={purchase.id} className="bg-white/5 backdrop-blur-sm rounded-2xl p-6 border border-white/10">
              <div className="mb-6">
                <h3 className="text-2xl font-bold mb-2">{purchase.ticket.event.title}</h3>
                <div className="flex flex-wrap gap-4 text-sm text-gray-400">
                  <span>📅 {new Date(purchase.ticket.event.startDate).toLocaleDateString()}</span>
                  <span>📍 {purchase.ticket.event.location}</span>
                  <span>🎫 {purchase.ticket.name}</span>
                </div>
              </div>

              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                {purchase.ticketRecords.map((ticketRecord, index) => (
                  <div
                    key={ticketRecord.id}
                    className="bg-white/5 border border-white/10 rounded-xl p-4 hover:bg-white/10 transition-all print:break-inside-avoid"
                  >
                    <div className="text-center mb-4">
                      <p className="text-sm text-gray-400 mb-2">Ticket #{index + 1}</p>
                      <p className="font-bold text-purple-400">{purchase.ticket.type}</p>
                    </div>

                    {/* QR Code */}
                    <div className="bg-white p-4 rounded-lg mb-4">
                      <img
                        src={ticketRecord.qrCodeData}
                        alt={`QR Code for ticket ${index + 1}`}
                        className="w-full h-auto"
                      />
                    </div>

                    <div className="text-center mb-3">
                      <p className="text-xs text-gray-400 mb-1">Ticket ID</p>
                      <p className="text-xs font-mono bg-white/5 px-2 py-1 rounded break-all">
                        {ticketRecord.ticketUuid.substring(0, 16)}...
                      </p>
                    </div>

                    <button
                      onClick={() => downloadQRCode(ticketRecord.qrCodeData, purchase.ticket.name, index)}
                      className="w-full py-2 bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 rounded-lg text-sm font-semibold transition-all print:hidden"
                    >
                      Download QR Code
                    </button>

                    <div className="mt-3 text-xs text-gray-400 text-center">
                      {ticketRecord.isUsed ? (
                        <span className="text-red-400">✓ Used</span>
                      ) : (
                        <span className="text-green-400">✓ Valid</span>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-4 p-4 bg-white/5 rounded-lg">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-400">Quantity:</span>
                  <span className="font-semibold">{purchase.quantity} ticket(s)</span>
                </div>
                <div className="flex justify-between text-sm mt-2">
                  <span className="text-gray-400">Price per ticket:</span>
                  <span className="font-semibold">${purchase.ticket.price.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-sm mt-2 pt-2 border-t border-white/10">
                  <span className="text-gray-400">Subtotal:</span>
                  <span className="font-bold text-purple-400">${purchase.totalPrice.toFixed(2)}</span>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Important Information */}
        <div className="mt-8 bg-blue-500/10 border border-blue-500/30 rounded-2xl p-6">
          <h3 className="text-lg font-bold mb-3">📋 Important Information</h3>
          <ul className="space-y-2 text-sm text-gray-300">
            <li>• Save or print your QR codes for event entry</li>
            <li>• Each QR code is unique and can only be used once</li>
            <li>• Present your QR code at the event entrance for scanning</li>
            <li>• Keep your tickets secure and do not share QR codes</li>
            <li>• Contact support if you have any issues with your tickets</li>
          </ul>
        </div>
      </div>

      {/* Print Styles */}
      <style>{`
        @media print {
          body {
            background: white !important;
          }
          .print\\:hidden {
            display: none !important;
          }
          .print\\:break-inside-avoid {
            break-inside: avoid;
          }
        }
      `}</style>
    </div>
  );
}

export default OrderConfirmation;
