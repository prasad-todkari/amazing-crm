//const { logMessage } = require("../libraries/logger");

const { getGuestQuery, addFeedbackQuery, postCustomerResponseQuery } = require("../services/feedbackQueryServices");

const getGuestController = async (rec, res) => {
    const phone = rec.query.phone;
    try {
        const guestData = await getGuestQuery(phone);

        res.status(200).json({
            status: 'success',
            message: 'guest Data received',
            data: guestData.rows[0]
        })
    } catch (error) {
        console.error(error.message)
        res.status(500).json({
            status: 'Error',
            message: 'Error while getting Guest Data'
        })
    }
}

const addFeedbackController = async (req, res) => {
    const feedbackData = req.body;

    if (!feedbackData) {
        return res.status(400).json({
            status: 'error',
            message: 'No feedback data received',
        });
    }
    try {
        const result = await addFeedbackQuery(feedbackData);
        res.status(200).json({
            status: 'success',
            message: 'Feedback Added Successfully',
            data: result
        });
    } catch (error) {
        console.error(`Error adding feedback:`, error.message);
        res.status(500).json({
            status: 'Error',
            message: 'Error while adding Feedback'
        });
    }
};

const postCustomerResponse = async (req, res) => {
    const user_id = req.user.data.userId
    const {feedbackId, guestid, comment, responseMethod, updatedStatus } = req.body
    try {
        const response = await postCustomerResponseQuery(feedbackId, guestid, comment, responseMethod, updatedStatus, user_id )
        res.status(200).json({
            status: 'success',
            message: 'Feedback Response saved Successfully',
            data: response.rows
        })
        
    } catch (error) {
        console.error(`Error while posting customer feedback response in database`, error.message)
        res.status(500).json({
            status: 'error',
            message: 'Error while posting customer feedback response'
        })
    }
}

module.exports = {
    getGuestController,
    addFeedbackController,
    postCustomerResponse
}