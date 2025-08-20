const nodemailer = require('nodemailer');
const thankYouTemplate = require('./emailTemplates/ThankYouTemplate.');
const apologyTemplate = require('./emailTemplates/ApologyTemplate');
const cron = require('node-cron');
const { generateEmailContent } = require('./emailTemplates/negativeFeedback');
const { fetchFeedbackData } = require('../services/dashBoardQueryServices');
const { cityWise, siteTrend, userWise } = require('../services/checklistQueryServices');
const { ChecklistAnalyticsEmail } = require('./emailTemplates/ChecklistAnalytics');
const { customerResponseEmail } = require('./emailTemplates/CustomerRespond')

require('dotenv').config();

// Setup transporter
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_ID,
    pass: process.env.EMAIL_PASS 
  }
});

 const sendFeedbackEmail = async (to, name, satisfaction) => {
  const isPositive = satisfaction.toLowerCase() === 'satisfied';

  const html = isPositive ? thankYouTemplate(name) : apologyTemplate(name);
  const subject = isPositive ? 'Thank You for Your Feedback!' : 'We’re Sorry to Hear That';

  const mailOptions = {
    from: 'A Feedback Hub <admin@indusnova.tech>',
    to,
    subject,
    html
  };

  await transporter.sendMail(mailOptions);
};

// Function to send email
const sendDailyFeedbackEmail = async () => {
  try {
    const feedbackList = await fetchFeedbackData();
    console.log(feedbackList);
    const totalFeedback = feedbackList.length;
    const htmlContent = generateEmailContent(feedbackList, totalFeedback);

    const mailOptions = {
      from: 'Feedback - Reporting Tool <admin@indusnova.tech>',
      to: 'feedbackreporting@afoozo.com', 
      subject: `Daily Feedback Report - ${new Date().toLocaleDateString()}`,
      html: htmlContent,
    };

    await transporter.sendMail(mailOptions);
    console.log('Daily feedback email sent successfully');
  } catch (error) {
    console.error('Error sending daily feedback email:', error);
  }
};

const sendEmail = async ({ to, subject, html }) => {
  const mailOptions = {
    from: 'Feedback - Reporting Tool <info@afoozo.com>',
    to,
    subject,
    html,
  };

  await transporter.sendMail(mailOptions);
};


const sendChecklistEmail = async () => {
  try {
    // const data = await fetchChecklistAnalytics();
    const citySummary = await cityWise();
    const trendData = await siteTrend();
    const statusData = await userWise();
    const htmlContent = ChecklistAnalyticsEmail(citySummary, trendData, statusData);

    const mailOptions = {
      from: 'Checklist - Reporting <info@afoozo.com>',
      to: 'checklistreporting@afoozo.com', // Add manager emails here  
      subject: `Daily Checklist Analytics - ${new Date().toLocaleDateString('en-US', { timeZone: 'Asia/Kolkata' })}`,
      html: htmlContent,
    };

    const info = await transporter.sendMail(mailOptions);
    console.log('Email sent:', info.response);
  } catch (error) {
    console.error('Error sending email:', error);
  } 
}

const sendCustomerResponseEmail = async ({
  userName,
  guestEmail,
  guestName,
  responseMethod,
  respondedAt,
  referenceComment,
  updatedStatus,
}) => {
  const mailOptions = {
    from: `"Afoozo - Customer Care" <${process.env.EMAIL_ID}>`,
    to: `feedbackreporting@afoozo.com, ${guestEmail}`,
    subject: "Feedback Response Confirmation",
    html: customerResponseEmail({
      userName,
      guestName,
      responseMethod,
      respondedAt,
      referenceComment,
      updatedStatus,
    }),
  };

  await transporter.sendMail(mailOptions);
}


// Schedule email to run every night at 11 PM
cron.schedule('53 23 * * *', () => {
  console.log('Running daily feedback email task...');
  sendDailyFeedbackEmail();
});

cron.schedule('45 23 * * *', () => {
  console.log('Running daily Checklist email task...');
  sendChecklistEmail();
});

module.exports = { sendFeedbackEmail, sendEmail, sendCustomerResponseEmail };