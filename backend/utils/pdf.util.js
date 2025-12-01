import PDFDocument from 'pdfkit';
import fs from 'fs';
import path from 'path';

export const generateNOCPDF = async (nocRequest, student, approvals) => {
  return new Promise((resolve, reject) => {
    try {
      // Create uploads directory if it doesn't exist
      const uploadsDir = path.join(process.cwd(), 'uploads', 'noc-certificates');
      if (!fs.existsSync(uploadsDir)) {
        fs.mkdirSync(uploadsDir, { recursive: true });
      }

      const fileName = `NOC_${student.usn}_${Date.now()}.pdf`;
      const filePath = path.join(uploadsDir, fileName);
      const writeStream = fs.createWriteStream(filePath);

      const doc = new PDFDocument({ margin: 50, size: 'A4' });
      doc.pipe(writeStream);

      // Header
      doc.fontSize(20)
         .font('Helvetica-Bold')
         .text('CAMBRIDGE INSTITUTE OF TECHNOLOGY', { align: 'center' })
         .fontSize(16)
         .text('NORTH CAMPUS', { align: 'center' })
         .moveDown(0.5);

      doc.fontSize(10)
         .font('Helvetica')
         .text('Bangalore - 560063, Karnataka, India', { align: 'center' })
         .moveDown(2);

      // Title
      doc.fontSize(16)
         .font('Helvetica-Bold')
         .text('NO OBJECTION CERTIFICATE', { align: 'center', underline: true })
         .moveDown(2);

      // NOC Type
      const nocTypeMap = {
        'TRANSFER_CERTIFICATE': 'Transfer Certificate',
        'COURSE_COMPLETION': 'Course Completion',
        'INTERNSHIP': 'Internship',
        'SCHOLARSHIP': 'Scholarship',
        'EXAM_HALL_TICKET': 'Exam Hall Ticket',
        'LIBRARY_CLEARANCE': 'Library Clearance',
        'FEE_CLEARANCE': 'Fee Clearance',
        'OTHER': 'General Purpose'
      };

      doc.fontSize(12)
         .font('Helvetica')
         .text(`NOC Type: ${nocTypeMap[nocRequest.nocType] || nocRequest.nocType}`)
         .moveDown(1);

      // Student Details
      doc.fontSize(11)
         .font('Helvetica-Bold')
         .text('Student Details:', { underline: true })
         .moveDown(0.5);

      doc.font('Helvetica')
         .text(`Name: ${student.name}`)
         .text(`USN: ${student.usn}`)
         .text(`Department: ${student.department}`)
         .text(`Semester: ${student.semester?.replace('SEM_', 'Semester ')}`)
         .text(`Email: ${student.collegeEmail}`)
         .moveDown(1.5);

      // NOC Content
      doc.fontSize(11)
         .text('This is to certify that the college has NO OBJECTION to the above-mentioned student for:')
         .moveDown(0.5);

      doc.fontSize(10)
         .text(`Reason: ${nocRequest.reason}`, { align: 'justify' })
         .moveDown(1);

      if (nocRequest.additionalDetails) {
        doc.text(`Additional Details: ${nocRequest.additionalDetails}`, { align: 'justify' })
           .moveDown(1);
      }

      // Approval Details
      doc.fontSize(11)
         .font('Helvetica-Bold')
         .text('Approval Details:', { underline: true })
         .moveDown(0.5);

      const roleNames = {
        'LIBRARY_STAFF': 'Library Staff',
        'HOD': 'Head of Department',
        'ACCOUNTS_SECTION': 'Accounts Section',
        'EXAM_SECTION': 'Exam Section'
      };

      approvals.forEach(approval => {
        if (approval.status === 'APPROVED') {
          doc.font('Helvetica')
             .fontSize(10)
             .text(`✓ ${roleNames[approval.approverRole]}: Approved on ${new Date(approval.approvedAt).toLocaleDateString()}`)
             .moveDown(0.3);
        }
      });

      doc.moveDown(2);

      // Issue Date
      doc.fontSize(10)
         .text(`Issue Date: ${new Date().toLocaleDateString('en-IN', { 
           day: '2-digit', 
           month: 'long', 
           year: 'numeric' 
         })}`)
         .moveDown(3);

      // Signature Section
      const signatureY = doc.y;
      doc.fontSize(10)
         .font('Helvetica-Bold')
         .text('Authorized Signatory', 50, signatureY + 60, { align: 'left' })
         .text('Principal Seal', 400, signatureY + 60, { align: 'left' });

      // Footer
      doc.fontSize(8)
         .font('Helvetica-Oblique')
         .text(
           'This is a computer-generated document and does not require a physical signature.',
           50,
           doc.page.height - 80,
           { align: 'center', width: doc.page.width - 100 }
         )
         .text(
           `Document ID: ${nocRequest.id}`,
           50,
           doc.page.height - 60,
           { align: 'center', width: doc.page.width - 100 }
         );

      doc.end();

      writeStream.on('finish', () => {
        resolve(`/uploads/noc-certificates/${fileName}`);
      });

      writeStream.on('error', (error) => {
        reject(error);
      });

    } catch (error) {
      reject(error);
    }
  });
};

/**
 * Generate Fee Receipt PDF
 */
export const generateFeeReceipt = async (transaction) => {
  return new Promise((resolve, reject) => {
    try {
      const doc = new PDFDocument({ margin: 50, size: 'A4' });
      const chunks = [];

      doc.on('data', (chunk) => chunks.push(chunk));
      doc.on('end', () => resolve(Buffer.concat(chunks)));
      doc.on('error', reject);

      // Header
      doc.fontSize(20)
         .font('Helvetica-Bold')
         .text('CAMBRIDGE INSTITUTE OF TECHNOLOGY', { align: 'center' })
         .fontSize(16)
         .text('NORTH CAMPUS', { align: 'center' })
         .moveDown(0.5);

      doc.fontSize(10)
         .font('Helvetica')
         .text('Bangalore - 560063, Karnataka, India', { align: 'center' })
         .text('Phone: +91 80 1234 5678 | Email: accounts@cambridge.edu.in', { align: 'center' })
         .moveDown(2);

      // Title
      doc.fontSize(18)
         .font('Helvetica-Bold')
         .text('FEE PAYMENT RECEIPT', { align: 'center', underline: true })
         .moveDown(2);

      // Receipt Number and Date
      doc.fontSize(11)
         .font('Helvetica')
         .text(`Receipt No: ${transaction.receiptNumber}`, 50)
         .text(`Date: ${new Date(transaction.paidAt).toLocaleDateString('en-IN', {
           day: '2-digit',
           month: 'long',
           year: 'numeric'
         })}`, 400);
      
      doc.moveDown(1.5);

      // Draw a line
      doc.moveTo(50, doc.y).lineTo(550, doc.y).stroke();
      doc.moveDown(1);

      // Student Details Section
      doc.fontSize(12)
         .font('Helvetica-Bold')
         .text('Student Details:', { underline: true })
         .moveDown(0.5);

      doc.fontSize(11)
         .font('Helvetica')
         .text(`Name: ${transaction.user.name}`)
         .text(`USN: ${transaction.user.usn}`)
         .text(`Department: ${transaction.user.department}`)
         .text(`Semester: ${transaction.user.semester?.replace('SEM_', 'Semester ')}`)
         .text(`Email: ${transaction.user.email}`)
         .moveDown(1.5);

      // Payment Details Section
      doc.fontSize(12)
         .font('Helvetica-Bold')
         .text('Payment Details:', { underline: true })
         .moveDown(0.5);

      const feeCategoryMap = {
        'TUITION': 'Tuition Fee',
        'EXAM': 'Examination Fee',
        'LIBRARY': 'Library Fee',
        'OTHER': 'Other Fees'
      };

      const paymentModeMap = {
        'CASH': 'Cash',
        'CARD': 'Debit/Credit Card',
        'UPI': 'UPI',
        'NET_BANKING': 'Net Banking',
        'CHEQUE': 'Cheque',
        'DEMAND_DRAFT': 'Demand Draft'
      };

      doc.fontSize(11)
         .font('Helvetica')
         .text(`Fee Category: ${feeCategoryMap[transaction.feeCategory]}`)
         .text(`Payment Mode: ${paymentModeMap[transaction.paymentMode]}`)
         .text(`Academic Year: ${transaction.academicYear}`)
         .text(`Semester: ${transaction.semester?.replace('SEM_', 'Semester ')}`);

      if (transaction.transactionId) {
        doc.text(`Transaction ID: ${transaction.transactionId}`);
      }

      doc.moveDown(1);

      // Amount Section (highlighted box)
      const boxY = doc.y;
      doc.rect(50, boxY, 500, 60)
         .fillAndStroke('#f3f4f6', '#000000');

      doc.fillColor('#000000')
         .fontSize(14)
         .font('Helvetica-Bold')
         .text('AMOUNT PAID:', 70, boxY + 15)
         .fontSize(20)
         .text(`₹ ${parseFloat(transaction.amountPaid).toLocaleString('en-IN', {
           minimumFractionDigits: 2,
           maximumFractionDigits: 2
         })}`, 70, boxY + 35);

      doc.moveDown(5);

      // Remarks (if any)
      if (transaction.remarks) {
        doc.fontSize(10)
           .font('Helvetica')
           .text(`Remarks: ${transaction.remarks}`)
           .moveDown(1);
      }

      // Verified By Section
      doc.fontSize(11)
         .font('Helvetica')
         .text(`Verified By: ${transaction.verifiedBy.name} (${transaction.verifiedBy.designation})`)
         .moveDown(3);

      // Signature Section
      const signatureY = doc.y;
      doc.fontSize(10)
         .font('Helvetica-Bold')
         .text('_____________________', 50, signatureY)
         .text('Student Signature', 50, signatureY + 20)
         .text('_____________________', 400, signatureY)
         .text('Accounts Officer', 400, signatureY + 20);

      // Footer
      doc.fontSize(8)
         .font('Helvetica-Oblique')
         .fillColor('#666666')
         .text(
           'This is a computer-generated receipt and does not require a physical signature.',
           50,
           doc.page.height - 100,
           { align: 'center', width: doc.page.width - 100 }
         )
         .text(
           'Please preserve this receipt for future reference.',
           50,
           doc.page.height - 85,
           { align: 'center', width: doc.page.width - 100 }
         )
         .text(
           `Transaction ID: ${transaction.id}`,
           50,
           doc.page.height - 60,
           { align: 'center', width: doc.page.width - 100 }
         );

      doc.end();

    } catch (error) {
      reject(error);
    }
  });
};
