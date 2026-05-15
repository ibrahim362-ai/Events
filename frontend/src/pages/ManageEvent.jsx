import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

function ManageEvent() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [event, setEvent] = useState(null);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');
  const [showTicketForm, setShowTicketForm] = useState(false);
  const [ticketForm, setTicketForm] = useState({
    name: '',
    description: '',
    price: '',
    quantity: '',
    type: 'general',
    saleDeadline: ''
  });

  useEffect(() => {
    fetchEventData();
  }, [id]);

  const fetchEventData = async () => {
    try {
      const token = localStorage.getItem('token');
      const [eventRes, statsRes] = await Promise.all([
        fetch(`http://localhost:5000/api/events/${id}`),
        fetch(`http://localhost:5000/api/events/${id}/stats`, {
          headers: { 'Authorization': `Bearer ${token}` }
        })
      ]);

      const eventData = await eventRes.json();
      const statsData = await statsRes.json();

      if (!eventRes.ok) throw new Error(eventData.error);
      if (eventData.event.owner.id !== user.id) {
        navigate(`/events/${id}`);
        return;
      }

      setEvent(eventData.event);
      if (statsRes.ok) setStats(statsData);
    } catch (err) {
      alert(err.message);
      navigate('/events');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateTicket = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('http://localhost:5000/api/tickets', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ 
          ...ticketForm, 
          eventId: parseInt(id),
          saleDeadline: ticketForm.saleDeadline || null
        })
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.error);

      alert('Ticket created successfully!');
      setShowTicketForm(false);
      setTicketForm({ name: '', description: '', price: '', quantity: '', type: 'general', saleDeadline: '' });
      fetchEventData();
    } catch (err) {
      alert(err.message);
    }
  };

  const handleDeleteTicket = async (ticketId) => {
    if (!confirm('Are you sure you want to delete this ticket?')) return;

    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`http://localhost:5000/api/tickets/${ticketId}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.error);

      alert('Ticket deleted successfully!');
      fetchEventData();
    } catch (err) {
      alert(err.message);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-900 to-purple-900 text-white flex items-center justify-center">
        <div className="text-xl">Loading...</div>
      </div>
    );
  }

  const COLORS = ['#3b82f6', '#8b5cf6', '#ec4899', '#f59e0b', '#10b981', '#06b6d4'];

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-900 to-purple-900 text-white py-16 px-4">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <button
            onClick={() => navigate(`/events/${id}`)}
            className="mb-4 px-4 py-2 bg-white/5 border border-white/10 hover:bg-white/10 rounded-lg transition-all"
          >
            ← Back to Event
          </button>
          <div className="flex justify-between items-start">
            <div>
              <h1 className="text-4xl font-bold mb-2">
                <span className="bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
                  Manage Event
                </span>
              </h1>
              <p className="text-gray-400">{event.title}</p>
            </div>
            <button
              onClick={() => navigate(`/events/${id}/edit`)}
              className="px-6 py-3 bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 rounded-lg font-semibold transition-all"
            >
              Edit Event
            </button>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-4 mb-8 overflow-x-auto">
          <button
            onClick={() => setActiveTab('overview')}
            className={`px-6 py-3 rounded-lg font-semibold transition-all whitespace-nowrap ${
              activeTab === 'overview'
                ? 'bg-gradient-to-r from-blue-500 to-purple-600'
                : 'bg-white/5 border border-white/10 hover:bg-white/10'
            }`}
          >
            📊 Overview
          </button>
          <button
            onClick={() => setActiveTab('tickets')}
            className={`px-6 py-3 rounded-lg font-semibold transition-all whitespace-nowrap ${
              activeTab === 'tickets'
                ? 'bg-gradient-to-r from-blue-500 to-purple-600'
                : 'bg-white/5 border border-white/10 hover:bg-white/10'
            }`}
          >
            🎫 Tickets
          </button>
          <button
            onClick={() => setActiveTab('sales')}
            className={`px-6 py-3 rounded-lg font-semibold transition-all whitespace-nowrap ${
              activeTab === 'sales'
                ? 'bg-gradient-to-r from-blue-500 to-purple-600'
                : 'bg-white/5 border border-white/10 hover:bg-white/10'
            }`}
          >
            💰 Sales
          </button>
        </div>

        {/* Overview Tab */}
        {activeTab === 'overview' && stats && (
          <div className="space-y-6">
            {/* Stat Cards */}
            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
              <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl p-6">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-blue-500/20 rounded-lg flex items-center justify-center text-2xl">
                    🎫
                  </div>
                  <div>
                    <p className="text-gray-400 text-sm">Tickets Sold</p>
                    <p className="text-3xl font-bold">{stats.stats.totalSold}</p>
                    <p className="text-xs text-gray-500">of {stats.stats.totalCapacity}</p>
                  </div>
                </div>
              </div>

              <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl p-6">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-green-500/20 rounded-lg flex items-center justify-center text-2xl">
                    💰
                  </div>
                  <div>
                    <p className="text-gray-400 text-sm">Total Revenue</p>
                    <p className="text-3xl font-bold text-green-400">${stats.stats.totalRevenue.toFixed(2)}</p>
                  </div>
                </div>
              </div>

              <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl p-6">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-purple-500/20 rounded-lg flex items-center justify-center text-2xl">
                    📈
                  </div>
                  <div>
                    <p className="text-gray-400 text-sm">Sales Rate</p>
                    <p className="text-3xl font-bold text-purple-400">{stats.stats.salesPercentage.toFixed(1)}%</p>
                  </div>
                </div>
              </div>

              <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl p-6">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-orange-500/20 rounded-lg flex items-center justify-center text-2xl">
                    💵
                  </div>
                  <div>
                    <p className="text-gray-400 text-sm">Avg Ticket Price</p>
                    <p className="text-3xl font-bold text-orange-400">${stats.stats.averageTicketPrice.toFixed(2)}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Sales Over Time Chart */}
            <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl p-6">
              <h2 className="text-2xl font-bold mb-6">Sales Over Time (Last 7 Days)</h2>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={stats.salesByDay}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#ffffff20" />
                  <XAxis 
                    dataKey="date" 
                    stroke="#9ca3af"
                    tick={{ fill: '#9ca3af' }}
                  />
                  <YAxis 
                    stroke="#9ca3af"
                    tick={{ fill: '#9ca3af' }}
                  />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: '#1f2937', 
                      border: '1px solid #374151',
                      borderRadius: '8px'
                    }}
                  />
                  <Legend />
                  <Line 
                    type="monotone" 
                    dataKey="tickets" 
                    stroke="#3b82f6" 
                    strokeWidth={2}
                    name="Tickets Sold"
                  />
                  <Line 
                    type="monotone" 
                    dataKey="revenue" 
                    stroke="#10b981" 
                    strokeWidth={2}
                    name="Revenue ($)"
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>

            {/* Ticket Breakdown */}
            <div className="grid lg:grid-cols-2 gap-6">
              <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl p-6">
                <h2 className="text-2xl font-bold mb-6">Ticket Type Performance</h2>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={stats.ticketBreakdown}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#ffffff20" />
                    <XAxis 
                      dataKey="name" 
                      stroke="#9ca3af"
                      tick={{ fill: '#9ca3af' }}
                    />
                    <YAxis 
                      stroke="#9ca3af"
                      tick={{ fill: '#9ca3af' }}
                    />
                    <Tooltip 
                      contentStyle={{ 
                        backgroundColor: '#1f2937', 
                        border: '1px solid #374151',
                        borderRadius: '8px'
                      }}
                    />
                    <Legend />
                    <Bar dataKey="sold" fill="#3b82f6" name="Sold" />
                    <Bar dataKey="available" fill="#6b7280" name="Available" />
                  </BarChart>
                </ResponsiveContainer>
              </div>

              <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl p-6">
                <h2 className="text-2xl font-bold mb-6">Revenue by Ticket Type</h2>
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={stats.ticketBreakdown}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="revenue"
                    >
                      {stats.ticketBreakdown.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip 
                      contentStyle={{ 
                        backgroundColor: '#1f2937', 
                        border: '1px solid #374151',
                        borderRadius: '8px'
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Recent Purchases */}
            <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl p-6">
              <h2 className="text-2xl font-bold mb-6">Recent Purchases</h2>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-white/5">
                    <tr>
                      <th className="px-6 py-4 text-left text-sm font-semibold">Buyer</th>
                      <th className="px-6 py-4 text-left text-sm font-semibold">Ticket</th>
                      <th className="px-6 py-4 text-left text-sm font-semibold">Quantity</th>
                      <th className="px-6 py-4 text-left text-sm font-semibold">Total</th>
                      <th className="px-6 py-4 text-left text-sm font-semibold">Date</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/10">
                    {stats.recentPurchases.length > 0 ? (
                      stats.recentPurchases.map((purchase) => (
                        <tr key={purchase.id} className="hover:bg-white/5">
                          <td className="px-6 py-4">{purchase.buyer.fullName}</td>
                          <td className="px-6 py-4">{purchase.ticket.name}</td>
                          <td className="px-6 py-4">{purchase.quantity}</td>
                          <td className="px-6 py-4 font-semibold text-green-400">${purchase.totalPrice.toFixed(2)}</td>
                          <td className="px-6 py-4 text-sm text-gray-400">
                            {new Date(purchase.purchaseDate).toLocaleDateString()}
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan="5" className="px-6 py-8 text-center text-gray-400">
                          No purchases yet
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* Tickets Tab */}
        {activeTab === 'tickets' && (
          <div>
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold">Ticket Management</h2>
              <button
                onClick={() => setShowTicketForm(!showTicketForm)}
                className="px-6 py-3 bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 rounded-lg font-semibold"
              >
                {showTicketForm ? 'Cancel' : '+ Create Ticket'}
              </button>
            </div>

            {showTicketForm && (
              <form onSubmit={handleCreateTicket} className="bg-white/5 backdrop-blur-sm rounded-2xl p-6 border border-white/10 mb-6">
                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-2">Ticket Name</label>
                    <input
                      type="text"
                      value={ticketForm.name}
                      onChange={(e) => setTicketForm({ ...ticketForm, name: e.target.value })}
                      required
                      className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 text-white"
                      placeholder="e.g., General Admission"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">Type</label>
                    <select
                      value={ticketForm.type}
                      onChange={(e) => setTicketForm({ ...ticketForm, type: e.target.value })}
                      className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 text-white"
                    >
                      <option value="general" className="bg-gray-900">General</option>
                      <option value="vip" className="bg-gray-900">VIP</option>
                      <option value="early-bird" className="bg-gray-900">Early Bird</option>
                      <option value="student" className="bg-gray-900">Student</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">Price ($)</label>
                    <input
                      type="number"
                      step="0.01"
                      value={ticketForm.price}
                      onChange={(e) => setTicketForm({ ...ticketForm, price: e.target.value })}
                      required
                      className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 text-white"
                      placeholder="0.00"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">Quantity</label>
                    <input
                      type="number"
                      value={ticketForm.quantity}
                      onChange={(e) => setTicketForm({ ...ticketForm, quantity: e.target.value })}
                      required
                      className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 text-white"
                      placeholder="100"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">Sale Deadline (Optional)</label>
                    <input
                      type="datetime-local"
                      value={ticketForm.saleDeadline}
                      onChange={(e) => setTicketForm({ ...ticketForm, saleDeadline: e.target.value })}
                      className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 text-white"
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium mb-2">Description (Optional)</label>
                    <textarea
                      value={ticketForm.description}
                      onChange={(e) => setTicketForm({ ...ticketForm, description: e.target.value })}
                      rows="2"
                      className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 text-white resize-none"
                      placeholder="Ticket description"
                    />
                  </div>
                </div>
                <button
                  type="submit"
                  className="mt-4 px-6 py-3 bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 rounded-lg font-semibold"
                >
                  Create Ticket
                </button>
              </form>
            )}

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
              {event.tickets && event.tickets.length > 0 ? (
                event.tickets.map((ticket) => (
                  <div key={ticket.id} className="bg-white/5 border border-white/10 rounded-xl p-6">
                    <div className="flex justify-between items-start mb-4">
                      <div>
                        <h3 className="text-xl font-bold">{ticket.name}</h3>
                        <p className="text-sm text-gray-400">{ticket.type}</p>
                      </div>
                      <button
                        onClick={() => handleDeleteTicket(ticket.id)}
                        className="text-red-400 hover:text-red-300"
                      >
                        🗑️
                      </button>
                    </div>
                    <div className="space-y-2 mb-4">
                      <p className="text-2xl font-bold text-purple-400">${ticket.price}</p>
                      <p className="text-sm text-gray-400">
                        Sold: {ticket.sold} / {ticket.quantity}
                      </p>
                      <div className="w-full bg-white/10 rounded-full h-2">
                        <div
                          className="bg-gradient-to-r from-blue-500 to-purple-600 h-2 rounded-full"
                          style={{ width: `${(ticket.sold / ticket.quantity) * 100}%` }}
                        />
                      </div>
                      {ticket.saleDeadline && (
                        <p className="text-xs text-gray-500">
                          Sales end: {new Date(ticket.saleDeadline).toLocaleDateString()}
                        </p>
                      )}
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-gray-400 col-span-full">No tickets created yet</p>
              )}
            </div>
          </div>
        )}

        {/* Sales Tab */}
        {activeTab === 'sales' && stats && (
          <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl p-6">
            <h2 className="text-2xl font-bold mb-6">Detailed Sales Report</h2>
            
            <div className="grid md:grid-cols-3 gap-6 mb-8">
              {stats.ticketBreakdown.map((ticket, index) => (
                <div key={index} className="bg-white/5 border border-white/10 rounded-xl p-6">
                  <h3 className="font-bold text-lg mb-2">{ticket.name}</h3>
                  <p className="text-sm text-gray-400 mb-4">{ticket.type}</p>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-gray-400">Sold:</span>
                      <span className="font-semibold">{ticket.sold}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-400">Available:</span>
                      <span className="font-semibold">{ticket.available}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-400">Revenue:</span>
                      <span className="font-semibold text-green-400">${ticket.revenue.toFixed(2)}</span>
                    </div>
                    <div className="w-full bg-white/10 rounded-full h-2 mt-4">
                      <div
                        className="bg-gradient-to-r from-blue-500 to-purple-600 h-2 rounded-full"
                        style={{ width: `${(ticket.sold / ticket.capacity) * 100}%` }}
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default ManageEvent;
