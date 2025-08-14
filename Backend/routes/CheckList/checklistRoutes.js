const express = require('express');
const router = express.Router();
const supcop = require('../../middleware/supcop');
const upload = require("../../middleware/upload");
const { getChecklistdataController, getDayChecklistController, addChecklistController } = require('../../controllers/checklistController');

router.get('/getFormDetails', supcop, getChecklistdataController)
router.get('/getDayChecklist', supcop, getDayChecklistController)
router.post('/addChecklist', supcop, upload.any(), addChecklistController)


module.exports = router;