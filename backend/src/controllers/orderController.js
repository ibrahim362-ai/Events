import prisma from '../utils/prisma.js';
import { generateTicketUuid, hashTicketUuid, generateQRCode } from '../utils/qrCodeService.js';

// Create Order (Multi-step ticket purchase)
export const createOrder = async (req, res, next) => {
  try {
    const { items } = req.body; // items: [{ ticketId, quantity }]
    const userId = req.user.id;

    if (!items || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ error: 'Order items are required' });
    }

    // Validate all tickets and check availability
    const ticketIds = items.map(item => parseInt(item.ticketId));
    const tickets = await prisma.ticket.findMany({
      where: { id: { in: ticketIds } },
      include: {
        event: {
          select: { id: true, title: true, status: true }
        }
      }
    });

    if (tickets.length !== items.length) {
      return res.status(404).json({ error: 'One or more tickets not found' });
    }

    // Check availability and calculate total
    let totalAmount = 0;
    const orderItems = [];

    for (const item of items) {
      const ticket = tickets.find(t => t.id === parseInt(item.ticketId));
      
      if (!ticket) {
        return res.status(404).json({ error: `Ticket ${item.ticketId} not found` });
      }

      if (ticket.event.status !== 'active') {
        return res.status(400).json({ 
          error: `Event "${ticket.event.title}" is not active` 
        });
      }

      // Check if sale deadline has passed
      if (ticket.saleDeadline && new Date(ticket.saleDeadline) < new Date()) {
        return res.status(400).json({ 
          error: `Ticket sales have ended for "${ticket.name}"`,
          ticketId: ticket.id
        });
      }

      const available = ticket.quantity - ticket.sold;
      if (available < item.quantity) {
        return res.status(400).json({ 
          error: `Not enough tickets available for "${ticket.name}". Available: ${available}`,
          ticketId: ticket.id,
          available
        });
      }

      const itemTotal = ticket.price * item.quantity;
      totalAmount += itemTotal;

      orderItems.push({
        ticket,
        quantity: parseInt(item.quantity),
        price: ticket.price,
        subtotal: itemTotal
      });
    }

    // Create order and purchases in a transaction
    const result = await prisma.$transaction(async (tx) => {
      // Create order
      const order = await tx.order.create({
        data: {
          userId,
          totalAmount,
          status: 'PENDING'
        }
      });

      // Mock payment processing
      const paymentSuccess = await mockPaymentProcessing(totalAmount);

      if (!paymentSuccess) {
        throw new Error('Payment processing failed');
      }

      // Create purchases and update ticket quantities
      const purchases = [];
      for (const item of orderItems) {
        const purchase = await tx.purchase.create({
          data: {
            ticketId: item.ticket.id,
            buyerId: userId,
            quantity: item.quantity,
            totalPrice: item.subtotal,
            orderId: order.id,
            status: 'confirmed'
          },
          include: {
            ticket: {
              include: {
                event: {
                  select: { 
                    id: true, 
                    title: true, 
                    location: true, 
                    startDate: true 
                  }
                }
              }
            }
          }
        });

        await tx.ticket.update({
          where: { id: item.ticket.id },
          data: { sold: { increment: item.quantity } }
        });

        // Generate individual ticket records with QR codes
        const ticketRecords = [];
        for (let i = 0; i < item.quantity; i++) {
          const ticketUuid = generateTicketUuid();
          const hashedUuid = hashTicketUuid(ticketUuid);
          const qrCodeData = await generateQRCode(ticketUuid);

          const ticketRecord = await tx.ticketRecord.create({
            data: {
              purchaseId: purchase.id,
              ticketUuid: hashedUuid,
              qrCodeData: qrCodeData
            }
          });

          ticketRecords.push({
            ...ticketRecord,
            originalUuid: ticketUuid // Include original UUID for response only
          });
        }

        purchases.push({
          ...purchase,
          ticketRecords
        });
      }

      // Update order status to COMPLETED
      const completedOrder = await tx.order.update({
        where: { id: order.id },
        data: { status: 'COMPLETED' }
      });

      return { order: completedOrder, purchases };
    });

    res.status(201).json({ 
      message: 'Order completed successfully',
      order: result.order,
      purchases: result.purchases
    });
  } catch (error) {
    next(error);
  }
};

// Mock payment processing function
const mockPaymentProcessing = async (amount) => {
  // Simulate payment processing delay
  await new Promise(resolve => setTimeout(resolve, 1000));
  
  // Mock success (in real app, integrate with payment gateway)
  return true;
};

// Get User Orders
export const getUserOrders = async (req, res, next) => {
  try {
    const userId = req.user.id;

    const orders = await prisma.order.findMany({
      where: { userId },
      include: {
        purchases: {
          include: {
            ticket: {
              include: {
                event: {
                  select: { 
                    id: true, 
                    title: true, 
                    location: true, 
                    startDate: true,
                    image: true
                  }
                }
              }
            },
            ticketRecords: true
          }
        }
      },
      orderBy: { createdAt: 'desc' }
    });

    res.json({ orders });
  } catch (error) {
    next(error);
  }
};

// Get Order by ID
export const getOrderById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    const order = await prisma.order.findUnique({
      where: { id: parseInt(id) },
      include: {
        purchases: {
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
                    image: true
                  }
                }
              }
            },
            ticketRecords: true
          }
        },
        user: {
          select: { id: true, fullName: true, email: true }
        }
      }
    });

    if (!order) {
      return res.status(404).json({ error: 'Order not found' });
    }

    if (order.userId !== userId) {
      return res.status(403).json({ error: 'Not authorized to view this order' });
    }

    res.json({ order });
  } catch (error) {
    next(error);
  }
};
