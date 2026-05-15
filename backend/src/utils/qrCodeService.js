import QRCode from 'qrcode';
import { v4 as uuidv4 } from 'uuid';
import crypto from 'crypto';

// Generate a unique UUID for the ticket
export const generateTicketUuid = () => {
  return uuidv4();
};

// Hash the UUID for secure storage
export const hashTicketUuid = (uuid) => {
  return crypto.createHash('sha256').update(uuid).digest('hex');
};

// Generate QR code data URL from UUID
export const generateQRCode = async (uuid) => {
  try {
    const qrCodeDataUrl = await QRCode.toDataURL(uuid, {
      errorCorrectionLevel: 'H',
      type: 'image/png',
      width: 300,
      margin: 2,
      color: {
        dark: '#000000',
        light: '#FFFFFF'
      }
    });
    return qrCodeDataUrl;
  } catch (error) {
    throw new Error('Failed to generate QR code');
  }
};

// Verify a ticket UUID against its hash
export const verifyTicketUuid = (uuid, hash) => {
  const computedHash = hashTicketUuid(uuid);
  return computedHash === hash;
};
