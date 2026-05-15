import prisma from '../utils/prisma.js';

// Purchase Ticket
export const purchaseTicket = async (req, res, next) => {
  try {
    const { ticketId, quantity } = req.body;
    const buyerId = req.user.id;

    if (!ticketId || !quantity || quantity < 1) {
      return res.status(400).json({ error: 'Valid ticket ID and quantity are required' });
    }

    const ticket = await prisma.ticket.findUnique({
      where: { id: parseInt(ticketId) },
      include: {
        event: {
          select: { id: true, title: true, startDate: true, status: true }
        }
      }
    });

    if (!ticket) {
      return res.status(404).json({ error: 'Ticket not found' });
    }

    if (ticket.event.status !== 'active') {
      return res.status(400).json({ error: 'Event is not active' });
    }

    // Check if sale deadline has passed
    if (ticket.saleDeadline && new Date(ticket.saleDeadline) < new Date()) {
      return res.status(400).json({ error: 'Ticket sales have ended for this ticket type' });
    }

    const availableTickets = ticket.quantity - ticket.sold;
    if (availableTickets < quantity) {
      return res.status(400).json({ 
        error: 'Not enough tickets available',
        available: availableTickets
      });
    }

    // Create purchase and update ticket sold count in a transaction
    const result = await prisma.$transaction(async (tx) => {
      const purchase = await tx.purchase.create({
        data: {
          ticketId: parseInt(ticketId),
          buyerId,
          quantity: parseInt(quantity),
          totalPrice: ticket.price * quantity
        },
        include: {
          ticket: {
            include: {
              event: {
                select: { id: true, title: true, location: true, startDate: true }
              }
            }
          }
        }
      });

      await tx.ticket.update({
        where: { id: parseInt(ticketId) },
        data: { sold: { increment: parseInt(quantity) } }
      });

      return purchase;
    });

    res.status(201).json({ 
      message: 'Ticket purchased successfully', 
      purchase: result 
    });
  } catch (error) {
    next(error);
  }
};

// Get User Purchases
export const getUserPurchases = async (req, res, next) => {
  try {
    const buyerId = req.user.id;

    const purchases = await prisma.purchase.findMany({
      where: { buyerId },
      include: {
        ticket: {
          include: {
            event: {
              select: { 
                id: true, 
                title: true, 
                location: true, 
                startDate: true,
                endDate: true,
                image: true,
                status: true
              }
            }
          }
        }
      },
      orderBy: { purchaseDate: 'desc' }
    });

    res.json({ purchases });
  } catch (error) {
    next(error);
  }
};

// Get Purchase by ID
export const getPurchaseById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const buyerId = req.user.id;

    const purchase = await prisma.purchase.findUnique({
      where: { id: parseInt(id) },
      include: {
        ticket: {
          include: {
            event: {
              select: { 
                id: true, 
                title: true, 
                description: true,
                location: true, 
                startDate: true,
                endDate: true,
                image: true,
                status: true
              }
            }
          }
        },
        buyer: {
          select: { id: true, fullName: true, email: true }
        }
      }
    });

    if (!purchase) {
      return res.status(404).json({ error: 'Purchase not found' });
    }

    if (purchase.buyerId !== buyerId) {
      return res.status(403).json({ error: 'Not authorized to view this purchase' });
    }

    res.json({ purchase });
  } catch (error) {
    next(error);
  }
};

// Get Event Sales (for event owners)
export const getEventSales = async (req, res, next) => {
  try {
    const { eventId } = req.params;
    const ownerId = req.user.id;

    const event = await prisma.event.findUnique({
      where: { id: parseInt(eventId) }
    });

    if (!event) {
      return res.status(404).json({ error: 'Event not found' });
    }

    if (event.ownerId !== ownerId) {
      return res.status(403).json({ error: 'Not authorized to view sales for this event' });
    }

    const sales = await prisma.purchase.findMany({
      where: {
        ticket: {
          eventId: parseInt(eventId)
        }
      },
      include: {
        ticket: {
          select: { id: true, name: true, type: true, price: true }
        },
        buyer: {
          select: { id: true, fullName: true, email: true }
        }
      },
      orderBy: { purchaseDate: 'desc' }
    });

    const totalRevenue = sales.reduce((sum, sale) => sum + sale.totalPrice, 0);
    const totalTicketsSold = sales.reduce((sum, sale) => sum + sale.quantity, 0);

    res.json({ 
      sales,
      summary: {
        totalRevenue,
        totalTicketsSold,
        totalTransactions: sales.length
      }
    });
  } catch (error) {
    next(error);
  }
};

// Cancel Purchase
export const cancelPurchase = async (req, res, next) => {
  try {
    const { id } = req.params;
    const buyerId = req.user.id;

    const purchase = await prisma.purchase.findUnique({
      where: { id: parseInt(id) },
      include: { ticket: true }
    });

    if (!purchase) {
      return res.status(404).json({ error: 'Purchase not found' });
    }

    if (purchase.buyerId !== buyerId) {
      return res.status(403).json({ error: 'Not authorized to cancel this purchase' });
    }

    if (purchase.status === 'cancelled') {
      return res.status(400).json({ error: 'Purchase already cancelled' });
    }

    // Update purchase status and restore ticket quantity
    await prisma.$transaction(async (tx) => {
      await tx.purchase.update({
        where: { id: parseInt(id) },
        data: { status: 'cancelled' }
      });

      await tx.ticket.update({
        where: { id: purchase.ticketId },
        data: { sold: { decrement: purchase.quantity } }
      });
    });

    res.json({ message: 'Purchase cancelled successfully' });
  } catch (error) {
    next(error);
  }
};
