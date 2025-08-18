const express = require('express');
const router = express.Router();
const supcop = require('../../middleware/supcop');
const upload = require("../../middleware/upload");
const { getChecklistdataController, getDayChecklistController, addChecklistController, getUserwiseChecklistController, getSiteWiseChecklistDetailsController, getChecklistDetails } = require('../../controllers/checklistController');

router.get('/getFormDetails', supcop, getChecklistdataController)
router.get('/getDayChecklist', supcop, getDayChecklistController)
router.post('/addChecklist', supcop, upload.any(), addChecklistController)
router.get('/userwiseCheklist', supcop, getUserwiseChecklistController)
router.get('/getSiteWisedetails', supcop, getSiteWiseChecklistDetailsController);
router.get('/getChecklistDetails', supcop, getChecklistDetails);


module.exports = router;