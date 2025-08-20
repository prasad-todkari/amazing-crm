const { crmPool } = require('../libraries/database');
const { logMessage } = require('../libraries/logger');
const { sendFeedbackEmail, sendCustomerResponseEmail } = require('../libraries/mailTransporter')

const getGuestQuery = async (phone) => {
    try {
        const result = await crmPool.query('SELECT * FROM guest_master WHERE guestphone = $1', [phone])
        return result    
    } catch (error) {
       logMessage('error while getting Guest Data', 'ERROR')
       throw new Error 
    }
}

// const addFeedbackQuery = async (feedbackData) => {
//   if (!feedbackData) {
//     throw new Error('No feedback data received');
//   }

//   const { name, phone, email, id, satisfaction, comment, siteId, ratings, submittedAt } = feedbackData;

//   const client = await crmPool.connect();

//   try {
//     await client.query('BEGIN');

//     // Check guest
//     const guestResult = await client.query(
//       `SELECT guestid FROM guest_master WHERE guestphone = $1 OR guestcard = $2 LIMIT 1`,
//       [phone, id]
//     );

//     let guestId;
//     if (guestResult.rows.length > 0) {
//       guestId = guestResult.rows[0].guestid;
//     } else {
//       const insertGuestResult = await client.query(
//         `INSERT INTO guest_master (guestname, guestphone, guestemail, guestcard)
//          VALUES ($1, $2, $3, $4)
//          RETURNING guestid`,
//         [name, phone, email, id]
//       );
//       guestId = insertGuestResult.rows[0].guestid;
//     }

//     // Insert feedback
//     const insertFeedbackResult = await client.query(
//       `INSERT INTO feedback_master (site_id, guest_id, suggestions, satisfaction, submitted_at)
//        VALUES ($1, $2, $3, $4, $5)
//        RETURNING feedback_id`,
//       [siteId, guestId, comment, satisfaction, submittedAt]
//     );

//     const feedbackId = insertFeedbackResult.rows[0].feedback_id;

//     // Insert ratings
//     const ratingInsertPromises = ratings.map(({ question_id, rating }) => {
//       return client.query(
//         `INSERT INTO feedback_ratings (feedback_id, question_id, rating)
//          VALUES ($1, $2, $3)`,
//         [feedbackId, question_id, rating]
//       );
//     });

//     await Promise.all(ratingInsertPromises);

//     await client.query('COMMIT');

//     if (email) {
//         try {
//             await sendFeedbackEmail(email, name, satisfaction);
//             console.log('Confirmation email sent to:', email);
//         } catch (mailErr) {
//             console.error('Email sending failed:', mailErr.message);
//             // You might log but not block the transaction if mail fails
//         }
//     }

//     return { success: true, feedbackId };
//   } catch (err) {
//     await client.query('ROLLBACK');
//     throw err;
//   } finally {
//     client.release();
//   }
// };

const addFeedbackQuery = async (feedbackData) => {
  if (!feedbackData) {
    throw new Error('No feedback data received');
  }

  const { name, phone, email, id, satisfaction, comment, siteId, ratings, submittedAt } = feedbackData;

  const client = await crmPool.connect();

  try {
    await client.query('BEGIN');

    let guestId;

    if (phone) {
      // Check guest if phone is available
      const guestResult = await client.query(
        `SELECT guestid FROM guest_master WHERE guestphone = $1 OR guestcard = $2 LIMIT 1`,
        [phone, id]
      );

      if (guestResult.rows.length > 0) {
        guestId = guestResult.rows[0].guestid;
      } else {
        const insertGuestResult = await client.query(
          `INSERT INTO guest_master (guestname, guestphone, guestemail, guestcard)
           VALUES ($1, $2, $3, $4)
           RETURNING guestid`,
          [name, phone, email, id]
        );
        guestId = insertGuestResult.rows[0].guestid;
      }
    } else {
      // Insert guest with only name if phone is not available
      const insertGuestResult = await client.query(
        `INSERT INTO guest_master (guestname)
         VALUES ($1)
         RETURNING guestid`,
        [name]
      );
      guestId = insertGuestResult.rows[0].guestid;
    }

    // Insert feedback
    const insertFeedbackResult = await client.query(
      `INSERT INTO feedback_master (site_id, guest_id, suggestions, satisfaction, submitted_at)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING feedback_id`,
      [siteId, guestId, comment, satisfaction, submittedAt]
    );

    const feedbackId = insertFeedbackResult.rows[0].feedback_id;

    // Insert ratings
    const ratingInsertPromises = ratings.map(({ question_id, rating }) => {
      return client.query(
        `INSERT INTO feedback_ratings (feedback_id, question_id, rating)
         VALUES ($1, $2, $3)`,
        [feedbackId, question_id, rating]
      );
    });

    await Promise.all(ratingInsertPromises);

    await client.query('COMMIT');

    // Send email if email exists
    if (email) {
      try {
        await sendFeedbackEmail(email, name, satisfaction);
        console.log('Confirmation email sent to:', email);
      } catch (mailErr) {
        console.error('Email sending failed:', mailErr.message);
        // Do not rollback if email fails
      }
    }

    return { success: true, feedbackId };
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
};

const postCustomerResponseQuery = async (feedbackId, guestId, comment, responseMethod, updatedStatus, user_id) => {
  try {
    const query = `
      INSERT INTO public.fb_response_to_customer 
        (feedback_id, guest_id, reference_comment, response_method, updatedstatus, updated_by) 
      VALUES ($1, $2, $3, $4, $5, $6) 
      RETURNING fb_response_id, respondedat;
    `;
    const values = [feedbackId, guestId, comment, responseMethod, updatedStatus, user_id];

    const result = await crmPool.query(query, values);
    const user = await crmPool.query(
        `SELECT name FROM users WHERE users_id = $1`,
        [user_id]
      );
      const guest = await crmPool.query(
        `SELECT guestname, guestemail FROM guest_master WHERE guestid = $1`,
        [guestId]
      );

      await sendCustomerResponseEmail({
        userName: user.rows[0].name,
        guestEmail: guest.rows[0].guestemail,
        guestName: guest.rows[0].guestname,
        responseMethod,
        respondedAt: result.rows[0].respondedat,
        referenceComment: comment,
        updatedStatus,
      });

    return result.rows[0]; 
  } catch (error) {
    console.error("Error inserting customer response:", error);
    throw error;
  }
};


module.exports = {
    getGuestQuery,
    addFeedbackQuery,
    postCustomerResponseQuery
}