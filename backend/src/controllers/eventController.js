import prisma from '../utils/prisma.js';
import { uploadToCloudinary, bufferToDataURL } from '../utils/imageUpload.js';

// Create Event
export const createEvent = async (req, res, next) => {
  try {
    const { title, description, category, location, startDate, endDate, image, tickets } = req.body;
    const ownerId = req.user.id;

    if (!title || !description || !category || !location || !startDate || !endDate) {
      return res.status(400).json({ error: 'All fields are required' });
    }

    // Prepare event data with optional nested tickets
    const eventData = {
      title,
      description,
      category,
      location,
      startDate: new Date(startDate),
      endDate: new Date(endDate),
      image: image || null,
      ownerId
    };

    // Add tickets if provided
    if (tickets && Array.isArray(tickets) && tickets.length > 0) {
      eventData.tickets = {
        create: tickets.map(ticket => ({
          name: ticket.name,
          description: ticket.description || null,
          price: parseFloat(ticket.price),
          quantity: parseInt(ticket.quantity),
          type: ticket.type || 'general',
          saleDeadline: ticket.saleDeadline ? new Date(ticket.saleDeadline) : null
        }))
      };
    }

    const event = await prisma.event.create({
      data: eventData,
      include: {
        owner: {
          select: { id: true, fullName: true, username: true }
        },
        tickets: true
      }
    });

    res.status(201).json({ message: 'Event created successfully', event });
  } catch (error) {
    next(error);
  }
};

// Get All Events
export const getAllEvents = async (req, res, next) => {
  try {
    const { category, status = 'active' } = req.query;

    const where = { status };
    if (category && category !== 'All') {
      where.category = category;
    }

    const events = await prisma.event.findMany({
      where,
      include: {
        owner: {
          select: { id: true, fullName: true, username: true }
        },
        tickets: {
          select: {
            id: true,
            name: true,
            price: true,
            quantity: true,
            sold: true,
            type: true
          }
        }
      },
      orderBy: { startDate: 'asc' }
    });

    res.json({ events });
  } catch (error) {
    next(error);
  }
};

// Get Event by ID
export const getEventById = async (req, res, next) => {
  try {
    const { id } = req.params;

    const event = await prisma.event.findUnique({
      where: { id: parseInt(id) },
      include: {
        owner: {
          select: { id: true, fullName: true, username: true, email: true, phone: true }
        },
        tickets: {
          select: {
            id: true,
            name: true,
            description: true,
            price: true,
            quantity: true,
            sold: true,
            type: true
          }
        }
      }
    });

    if (!event) {
      return res.status(404).json({ error: 'Event not found' });
    }

    res.json({ event });
  } catch (error) {
    next(error);
  }
};

// Get User's Events
export const getUserEvents = async (req, res, next) => {
  try {
    const ownerId = req.user.id;

    const events = await prisma.event.findMany({
      where: { ownerId },
      include: {
        tickets: {
          select: {
            id: true,
            name: true,
            price: true,
            quantity: true,
            sold: true,
            type: true
          }
        }
      },
      orderBy: { createdAt: 'desc' }
    });

    res.json({ events });
  } catch (error) {
    next(error);
  }
};

// Update Event
export const updateEvent = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { title, description, category, location, startDate, endDate, image, status } = req.body;
    const ownerId = req.user.id;

    const event = await prisma.event.findUnique({
      where: { id: parseInt(id) }
    });

    if (!event) {
      return res.status(404).json({ error: 'Event not found' });
    }

    if (event.ownerId !== ownerId) {
      return res.status(403).json({ error: 'Not authorized to update this event' });
    }

    const updatedEvent = await prisma.event.update({
      where: { id: parseInt(id) },
      data: {
        ...(title && { title }),
        ...(description && { description }),
        ...(category && { category }),
        ...(location && { location }),
        ...(startDate && { startDate: new Date(startDate) }),
        ...(endDate && { endDate: new Date(endDate) }),
        ...(image !== undefined && { image }),
        ...(status && { status })
      },
      include: {
        owner: {
          select: { id: true, fullName: true, username: true }
        },
        tickets: true
      }
    });

    res.json({ message: 'Event updated successfully', event: updatedEvent });
  } catch (error) {
    next(error);
  }
};

// Delete Event
export const deleteEvent = async (req, res, next) => {
  try {
    const { id } = req.params;
    const ownerId = req.user.id;

    const event = await prisma.event.findUnique({
      where: { id: parseInt(id) }
    });

    if (!event) {
      return res.status(404).json({ error: 'Event not found' });
    }

    if (event.ownerId !== ownerId) {
      return res.status(403).json({ error: 'Not authorized to delete this event' });
    }

    await prisma.event.delete({
      where: { id: parseInt(id) }
    });

    res.json({ message: 'Event deleted successfully' });
  } catch (error) {
    next(error);
  }
};

// Upload Event Image
export const uploadEventImage = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No image file provided' });
    }

    let imageUrl;

    // Try Cloudinary first, fallback to base64
    if (process.env.CLOUDINARY_CLOUD_NAME) {
      try {
        imageUrl = await uploadToCloudinary(req.file.buffer, 'events');
      } catch (cloudinaryError) {
        console.log('Cloudinary upload failed, using base64:', cloudinaryError.message);
        imageUrl = bufferToDataURL(req.file.buffer, req.file.mimetype);
      }
    } else {
      // Use base64 data URL if Cloudinary is not configured
      imageUrl = bufferToDataURL(req.file.buffer, req.file.mimetype);
    }

    res.json({ 
      message: 'Image uploaded successfully', 
      imageUrl 
    });
  } catch (error) {
    next(error);
  }
};

// Get Event Statistics
export const getEventStats = async (req, res, next) => {
  try {
    const { id } = req.params;
    const ownerId = req.user.id;

    // Verify event exists and ownership
    const event = await prisma.event.findUnique({
      where: { id: parseInt(id) },
      include: {
        tickets: true
      }
    });

    if (!event) {
      return res.status(404).json({ error: 'Event not found' });
    }

    if (event.ownerId !== ownerId) {
      return res.status(403).json({ error: 'Not authorized to view stats for this event' });
    }

    // Calculate total capacity and tickets sold
    const totalCapacity = event.tickets.reduce((sum, ticket) => sum + ticket.quantity, 0);
    const totalSold = event.tickets.reduce((sum, ticket) => sum + ticket.sold, 0);

    // Get all purchases for this event
    const purchases = await prisma.purchase.findMany({
      where: {
        ticket: {
          eventId: parseInt(id)
        },
        status: 'confirmed'
      },
      include: {
        ticket: true,
        order: true
      },
      orderBy: {
        purchaseDate: 'asc'
      }
    });

    // Calculate total revenue from completed orders
    const completedOrders = await prisma.order.findMany({
      where: {
        status: 'COMPLETED',
        purchases: {
          some: {
            ticket: {
              eventId: parseInt(id)
            }
          }
        }
      }
    });

    const totalRevenue = completedOrders.reduce((sum, order) => sum + order.totalAmount, 0);

    // Calculate sales per day for the last 7 days
    const today = new Date();
    const sevenDaysAgo = new Date(today);
    sevenDaysAgo.setDate(today.getDate() - 7);

    // Initialize sales data for last 7 days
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

    // Get ticket type breakdown
    const ticketBreakdown = event.tickets.map(ticket => ({
      name: ticket.name,
      type: ticket.type,
      sold: ticket.sold,
      capacity: ticket.quantity,
      revenue: ticket.sold * ticket.price,
      available: ticket.quantity - ticket.sold
    }));

    // Calculate average ticket price
    const averageTicketPrice = totalSold > 0 ? totalRevenue / totalSold : 0;

    // Get recent purchases (last 10)
    const recentPurchases = await prisma.purchase.findMany({
      where: {
        ticket: {
          eventId: parseInt(id)
        }
      },
      include: {
        ticket: {
          select: { name: true, type: true, price: true }
        },
        buyer: {
          select: { fullName: true, email: true }
        }
      },
      orderBy: {
        purchaseDate: 'desc'
      },
      take: 10
    });

    res.json({
      stats: {
        totalCapacity,
        totalSold,
        totalRevenue,
        averageTicketPrice,
        salesPercentage: totalCapacity > 0 ? (totalSold / totalCapacity) * 100 : 0
      },
      salesByDay,
      ticketBreakdown,
      recentPurchases
    });
  } catch (error) {
    next(error);
  }
};
