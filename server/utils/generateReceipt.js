const PDFDocument = require('pdfkit');
const fs = require('fs-extra');
const path = require('path');

const generatePaymentReceipt = async (data) => {
  return new Promise((resolve, reject) => {
    try {
      const receiptsDir = path.join(__dirname, '../receipts');
      fs.ensureDirSync(receiptsDir);

      const fileName = `receipt_${data.booking.id}_${data.user.id}_${Date.now()}.pdf`;
      const filePath = path.join(receiptsDir, fileName);

      const doc = new PDFDocument({ margin: 50 });
      const stream = fs.createWriteStream(filePath);
      doc.pipe(stream);

      // Header
      doc.fontSize(20).text('🏨 HOTEL ROOM BOOKING SYSTEM', { align: 'center' });
      doc.fontSize(16).text('PAYMENT RECEIPT', { align: 'center' });
      doc.moveDown();

      // Top Details
      doc.fontSize(12).text(`Receipt No : ${data.receiptNumber}`);
      doc.text(`Date       : ${new Date(data.paidAt).toLocaleString()}`);
      doc.text(`Trans. ID  : ${data.transactionId}`);
      doc.moveDown();

      // Guest Details
      doc.fontSize(14).text('GUEST DETAILS', { underline: true });
      doc.fontSize(12).text(`Name  : ${data.user.name}`);
      doc.text(`Email : ${data.user.email}`);
      doc.moveDown();

      // Room Details
      doc.fontSize(14).text('ROOM DETAILS', { underline: true });
      doc.fontSize(12).text(`Room Number : ${data.room.room_number}`);
      doc.text(`Building    : ${data.room.building_name}`);
      doc.text(`Room Type   : ${data.room.type}`);
      doc.text(`Floor       : ${data.room.floor || 'N/A'}`);
      doc.moveDown();

      // Booking Details
      doc.fontSize(14).text('BOOKING DETAILS', { underline: true });
      doc.fontSize(12).text(`Booking ID  : #${data.booking.id}`);
      doc.text(`Check-In    : ${new Date(data.booking.check_in).toDateString()}`);
      doc.text(`Check-Out   : ${new Date(data.booking.check_out).toDateString()}`);
      doc.text(`Duration    : ${data.booking.nights} Nights`);
      doc.moveDown();

      // Payment Summary
      const subtotal = data.payment.amount;
      const gst = subtotal * 0.18;
      const total = subtotal + gst;

      doc.fontSize(14).text('PAYMENT SUMMARY', { underline: true });
      doc.fontSize(12).text(`Room Charges  : Rs. ${subtotal / data.booking.nights} x ${data.booking.nights} nights`);
      doc.text(`Subtotal      : Rs. ${subtotal}`);
      doc.text(`Tax (18% GST) : Rs. ${gst}`);
      doc.moveDown();
      doc.fontSize(14).text(`TOTAL PAID    : Rs. ${total}   [PAID ✓]`, { bold: true });
      doc.moveDown();

      // Footer
      doc.fontSize(12).text('Payment Method : Card (Stripe)');
      doc.text(`Payment Status : ${data.payment.status.toUpperCase()}`);
      doc.moveDown(2);
      doc.text('Thank you for your booking!', { align: 'center' });
      doc.text('For support: support@hotel.com', { align: 'center' });
      doc.text('This is a computer generated receipt.', { align: 'center', size: 10 });

      doc.end();

      stream.on('finish', () => {
        resolve({
          filePath,
          fileName: fileName,
          receiptNumber: data.receiptNumber
        });
      });
      stream.on('error', (err) => reject(err));
    } catch (error) {
      reject(error);
    }
  });
};

module.exports = { generatePaymentReceipt };
