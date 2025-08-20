const express = require('express');
const { getGuestController,  addFeedbackController, postCustomerResponse } = require('../../controllers/feedbackController');
const requestValidator = require('../../middleware/formValidator');
const supcop = require('../../middleware/supcop');
const router = express.Router();

// Route to get all masters
router.get('/guest', requestValidator, getGuestController);
router.post('/submitFeedback', requestValidator, addFeedbackController)
router.post('/postCustomerResponse', supcop, postCustomerResponse)

module.exports = router;