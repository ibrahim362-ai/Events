# Manage Event Dashboard with Analytics

## Overview
A comprehensive event management dashboard for event owners featuring real-time statistics, interactive charts, and detailed analytics. Built with Recharts for data visualization and includes sales tracking, revenue analysis, and ticket performance metrics.

## Features

### Statistics & Metrics
- Total tickets sold vs. capacity
- Total revenue from completed orders
- Sales percentage and conversion rate
- Average ticket price
- Ticket type breakdown
- Recent purchase history

### Visualizations
- Sales over time (7-day line chart)
- Ticket type performance (bar chart)
- Revenue distribution (pie chart)
- Sales trends and patterns

### Management Tools
- Create new ticket types
- Delete existing tickets
- View detailed sales reports
- Monitor real-time performance

## Backend Implementation

### Stats Endpoint

**Route:** `GET /api/events/:id/stats`

**Authentication:** Required (JWT token)

**Authorization:** Event owner only

**Response Structure:**
```json
{
  "stats": {
    "totalCapacity": 500,
    "totalSold": 342,
    "totalRevenue": 17100.00,
    "averageTicketPrice": 50.00,
    "salesPercentage": 68.4
  },
  "salesByDay": [
    {
      "date": "2024-02-18",
      "tickets": 45,
      "revenue": 2250.00
    },
    // ... 7 days of data
  ],
  "ticketBreakdown": [
    {
      "name": "General Admission",
      "type": "general",
      "sold": 200,
      "capacity": 300,
      "revenue": 10000.00,
      "available": 100
    },
    // ... other ticket types
  ],
  "recentPurchases": [
    {
      "id": 123,
      "quantity": 2,
      "totalPrice": 100.00,
      "purchaseDate": "2024-02-24T10:30:00Z",
      "ticket": {
        "name": "VIP Pass",
        "type": "vip",
        "price": 50.00
      },
      "buyer": {
        "fullName": "John Doe",
        "email": "john@example.com"
      }
    }
    // ... last 10 purchases
  ]
}
```

### Implementation Details

**Statistics Calculation:**

```javascript
// Total capacity and sold
const totalCapacity = event.tickets.reduce((sum, ticket) => sum + ticket.quantity, 0);
const totalSold = event.tickets.reduce((sum, ticket) => sum + ticket.sold, 0);

// Total revenue from completed orders
const completedOrders = await prisma.order.findMany({
  where: {
    status: 'COMPLETED',
    purchases: {
      some: {
        ticket: { eventId: parseInt(id) }
      }
    }
  }
});
const totalRevenue = completedOrders.reduce((sum, order) => sum + order.totalAmount, 0);
```

**Time-Series Data (Last 7 Days):**

```javascript
// Initialize 7-day array
const salesByDay = [];
for (let i = 6; i >= 0; i--) {
  const date = new Date(today);
  date.setDate(today.getDate() - i);
  date.setHours(0, 0, 0, 0);
  
  salesByDay.push({
    date: date.toISOString().split('T')[0],
    tickets: 0,
    revenue: 0
  });
}

// Aggregate purchases by day
purchases.forEach(purchase => {
  const purchaseDate = new Date(purchase.purchaseDate);
  purchaseDate.setHours(0, 0, 0, 0);
  
  if (purchaseDate >= sevenDaysAgo) {
    const dayIndex = salesByDay.findIndex(day => {
      const dayDate = new Date(day.date);
      return dayDate.getTime() === purchaseDate.getTime();
    });

    if (dayIndex !== -1) {
      salesByDay[dayIndex].tickets += purchase.quantity;
      salesByDay[dayIndex].revenue += purchase.totalPrice;
    }
  }
});
```

**Ticket Breakdown:**

```javascript
const ticketBreakdown = event.tickets.map(ticket => ({
  name: ticket.name,
  type: ticket.type,
  sold: ticket.sold,
  capacity: ticket.quantity,
  revenue: ticket.sold * ticket.price,
  available: ticket.quantity - ticket.sold
}));
```

### Security

- JWT authentication required
- Ownership verification (only event owner can access)
- Returns 403 if user is not the owner
- Returns 404 if event not found

## Frontend Implementation

### Dependencies

```bash
npm install recharts
```

### Dashboard Tabs

1. **Overview Tab**
   - Stat cards with key metrics
   - Sales over time line chart
   - Ticket performance bar chart
   - Revenue distribution pie chart
   - Recent purchases table

2. **Tickets Tab**
   - Create new tickets
   - View all ticket types
   - Delete tickets
   - Progress bars for sales

3. **Sales Tab**
   - Detailed sales report
   - Per-ticket breakdown
   - Revenue analysis

### Stat Cards

Four key metric cards:

```jsx
<div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
  {/* Tickets Sold */}
  <StatCard
    icon="🎫"
    label="Tickets Sold"
    value={stats.stats.totalSold}
    subtitle={`of ${stats.stats.totalCapacity}`}
    color="blue"
  />
  
  {/* Total Revenue */}
  <StatCard
    icon="💰"
    label="Total Revenue"
    value={`$${stats.stats.totalRevenue.toFixed(2)}`}
    color="green"
  />
  
  {/* Sales Rate */}
  <StatCard
    icon="📈"
    label="Sales Rate"
    value={`${stats.stats.salesPercentage.toFixed(1)}%`}
    color="purple"
  />
  
  {/* Average Price */}
  <StatCard
    icon="💵"
    label="Avg Ticket Price"
    value={`$${stats.stats.averageTicketPrice.toFixed(2)}`}
    color="orange"
  />
</div>
```

### Charts

**1. Sales Over Time (Line Chart)**

```jsx
<ResponsiveContainer width="100%" height={300}>
  <LineChart data={stats.salesByDay}>
    <CartesianGrid strokeDasharray="3 3" stroke="#ffffff20" />
    <XAxis dataKey="date" stroke="#9ca3af" />
    <YAxis stroke="#9ca3af" />
    <Tooltip />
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
```

**2. Ticket Performance (Bar Chart)**

```jsx
<ResponsiveContainer width="100%" height={300}>
  <BarChart data={stats.ticketBreakdown}>
    <CartesianGrid strokeDasharray="3 3" stroke="#ffffff20" />
    <XAxis dataKey="name" stroke="#9ca3af" />
    <YAxis stroke="#9ca3af" />
    <Tooltip />
    <Legend />
    <Bar dataKey="sold" fill="#3b82f6" name="Sold" />
    <Bar dataKey="available" fill="#6b7280" name="Available" />
  </BarChart>
</ResponsiveContainer>
```

**3. Revenue Distribution (Pie Chart)**

```jsx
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
    <Tooltip />
  </PieChart>
</ResponsiveContainer>
```

### Recent Purchases Table

```jsx
<table className="w-full">
  <thead className="bg-white/5">
    <tr>
      <th>Buyer</th>
      <th>Ticket</th>
      <th>Quantity</th>
      <th>Total</th>
      <th>Date</th>
    </tr>
  </thead>
  <tbody>
    {stats.recentPurchases.map((purchase) => (
      <tr key={purchase.id}>
        <td>{purchase.buyer.fullName}</td>
        <td>{purchase.ticket.name}</td>
        <td>{purchase.quantity}</td>
        <td>${purchase.totalPrice.toFixed(2)}</td>
        <td>{new Date(purchase.purchaseDate).toLocaleDateString()}</td>
      </tr>
    ))}
  </tbody>
</table>
```

## Usage

### Accessing the Dashboard

1. Navigate to event detail page
2. Click "Manage" button (owner only)
3. View comprehensive analytics

### Understanding Metrics

**Tickets Sold:**
- Shows total tickets sold across all types
- Displays capacity for context
- Updates in real-time

**Total Revenue:**
- Sum of all completed orders
- Only includes confirmed purchases
- Excludes pending/failed orders

**Sales Rate:**
- Percentage of capacity sold
- Helps gauge event popularity
- Useful for pricing decisions

**Average Ticket Price:**
- Total revenue / tickets sold
- Indicates pricing effectiveness
- Useful for revenue optimization

### Interpreting Charts

**Sales Over Time:**
- Shows daily ticket sales
- Tracks revenue trends
- Identifies peak sales periods
- Helps with marketing timing

**Ticket Performance:**
- Compares sold vs. available
- Shows which types are popular
- Helps with inventory management

**Revenue Distribution:**
- Shows revenue by ticket type
- Identifies top performers
- Guides pricing strategy

## API Examples

### Get Event Stats

```javascript
const token = localStorage.getItem('token');
const response = await fetch(`http://localhost:5000/api/events/${eventId}/stats`, {
  headers: {
    'Authorization': `Bearer ${token}`
  }
});

const data = await response.json();
console.log(data.stats);
console.log(data.salesByDay);
console.log(data.ticketBreakdown);
```

## Performance Considerations

### Backend Optimization

- Single query for event data
- Efficient aggregations
- Indexed foreign keys
- Minimal data transfer

### Frontend Optimization

- Lazy loading for charts
- Responsive design
- Efficient re-renders
- Cached data where appropriate

## Responsive Design

- Mobile-friendly stat cards
- Scrollable tables on small screens
- Responsive charts
- Touch-friendly controls
- Adaptive layouts

## Color Scheme

```javascript
const COLORS = [
  '#3b82f6', // Blue
  '#8b5cf6', // Purple
  '#ec4899', // Pink
  '#f59e0b', // Orange
  '#10b981', // Green
  '#06b6d4'  // Cyan
];
```

## Future Enhancements

- Export data to CSV/PDF
- Custom date range selection
- Comparison with previous periods
- Predictive analytics
- Email reports
- Real-time updates (WebSocket)
- Advanced filtering
- Custom metrics
- Goal tracking
- Conversion funnel analysis
- Cohort analysis
- A/B testing results
- Marketing attribution
- Refund tracking
- Customer lifetime value

## Troubleshooting

### No Data Showing

- Verify event has tickets
- Check if any purchases exist
- Ensure proper authentication
- Verify ownership

### Charts Not Rendering

- Check recharts installation
- Verify data format
- Check browser console
- Ensure responsive container

### Incorrect Statistics

- Verify order status (COMPLETED)
- Check date ranges
- Ensure proper aggregation
- Review purchase records

## Best Practices

1. **Regular Monitoring**
   - Check dashboard daily
   - Track sales trends
   - Adjust pricing as needed

2. **Data-Driven Decisions**
   - Use metrics for planning
   - Identify popular ticket types
   - Optimize inventory

3. **Customer Insights**
   - Analyze purchase patterns
   - Understand buyer behavior
   - Improve marketing

4. **Performance Tracking**
   - Set sales goals
   - Monitor progress
   - Celebrate milestones

## Conclusion

The Manage Event Dashboard provides event owners with comprehensive analytics and insights to make data-driven decisions, optimize pricing, and maximize revenue. The combination of real-time statistics, interactive charts, and detailed reports creates a powerful tool for event management.
