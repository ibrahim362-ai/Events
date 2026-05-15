import prisma from '../utils/prisma.js';

// Create Ticket
export const createTicket = async (req, res, next) => {
  try {
    const { eventId, name, description, price, quantity, type, saleDeadline } = req.body;
    const ownerId = req.user.id;

    if (!eventId || !name || price === undefined || !quantity || !type) {
      return res.status(400).json({ error: 'All required fields must be provided' });
    }

    // Verify event ownership
    const event = await prisma.event.findUnique({
      where: { id: parseInt(eventId) }
    });

    if (!event) {
      return res.status(404).json({ error: 'Event not found' });
    }

    if (event.ownerId !== ownerId) {
      return res.status(403).json({ error: 'Not authorized to create tickets for this event' });
    }

    const ticket = await prisma.ticket.create({
      data: {
        eventId: parseInt(eventId),
        name,
        description: description || null,
        price: parseFloat(price),
        quantity: parseInt(quantity),
        type,
        saleDeadline: saleDeadline ? new Date(saleDeadline) : null
      },
      include: {
        event: {
          select: { id: true, title: true }
        }
      }
    });

    res.status(201).json({ message: 'Ticket created successfully', ticket });
  } catch (error) {
    next(error);
  }
};

// Get Tickets for Event
export const getEventTickets = async (req, res, next) => {
  try {
    const { eventId } = req.params;

    const tickets = await prisma.ticket.findMany({
      where: { eventId: parseInt(eventId) },
      orderBy: { price: 'asc' }
    });

    res.json({ tickets });
  } catch (error) {
    next(error);
  }
};

// Update Ticket
export const updateTicket = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { name, description, price, quantity, type, saleDeadline } = req.body;
    const ownerId = req.user.id;

    const ticket = await prisma.ticket.findUnique({
      where: { id: parseInt(id) },
      include: { event: true }
    });

    if (!ticket) {
      return res.status(404).json({ error: 'Ticket not found' });
    }

    if (ticket.event.ownerId !== ownerId) {
      return res.status(403).json({ error: 'Not authorized to update this ticket' });
    }

    const updatedTicket = await prisma.ticket.update({
      where: { id: parseInt(id) },
      data: {
        ...(name && { name }),
        ...(description !== undefined && { description }),
        ...(price !== undefined && { price: parseFloat(price) }),
        ...(quantity !== undefined && { quantity: parseInt(quantity) }),
        ...(type && { type }),
        ...(saleDeadline !== undefined && { 
          saleDeadline: saleDeadline ? new Date(saleDeadline) : null 
        })
      }
    });

    res.json({ message: 'Ticket updated successfully', ticket: updatedTicket });
  } catch (error) {
    next(error);
  }
};

// Delete Ticket
export const deleteTicket = async (req, res, next) => {
  try {
    const { id } = req.params;
    const ownerId = req.user.id;

    const ticket = await prisma.ticket.findUnique({
      where: { id: parseInt(id) },
      include: { event: true }
    });

    if (!ticket) {
      return res.status(404).json({ error: 'Ticket not found' });
    }

    if (ticket.event.ownerId !== ownerId) {
      return res.status(403).json({ error: 'Not authorized to delete this ticket' });
    }

    await prisma.ticket.delete({
      where: { id: parseInt(id) }
    });

    res.json({ message: 'Ticket deleted successfully' });
  } catch (error) {
    next(error);
  }
};
