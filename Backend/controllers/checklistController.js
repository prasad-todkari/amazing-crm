const path = require("path");
const fs = require("fs").promises;
const { optimizeImage } = require('../libraries/imageOptimize')
const uploadToDrive = require('../libraries/uploadGoogleDrive')
const { getChecklistDataQuery, getChecklistQuestionQuery, addChecklistQuery, getUserwiseChecklistQuery, getSiteWiseChecklistDetails, getChecklistDetailsQuery } = require("../services/checklistQueryServices")

const getChecklistdataController = async (req, res) => {
    try {
        const questionfor = { form: req.query.formId, site: req.query.siteId }; 
        const checklistData = await getChecklistQuestionQuery(questionfor);
        res.status(200).json({
            success: true,
            data: checklistData
        });
    } catch (error) {
        console.error('Controller Error:', error.message);
        res.status(404).json({
            success: false,
            message: error.message
        });
    }
}

const getUserwiseChecklistController = async (req, res) => {
  const {userId, role} = req.user.data;

  try {
    const userwiseDetails = await getUserwiseChecklistQuery(userId, role);
    res.status(200).json({
      success: true,
      data: userwiseDetails
    })
  } catch (error) {
    console.error('Controller Error:', error.message);
      res.status(404).json({
          success: false,
          message: error.message
      });
  }
}

const getDayChecklistController = async (req, res) => {
    const user_id = req.user.data.userId;

    try {
        const dayChecklist = await getChecklistDataQuery(user_id)
        res.status(200).json({
            success: true,
            message: 'Day Checklist data fetched',
            data: dayChecklist
        })
    } catch (error) {
        console.error('CheckList controller Error', error.message)
        res.status(500).json({
            success: false,
            message: error.message
        })
    }
}

const addChecklistController = async (req, res) => {

  let bodyData;
  try {
    bodyData = JSON.parse(req.body.data || "{}");
  } catch (err) {
    return res.status(400).json({ error: "Invalid JSON in 'data'" });
  }

  const { formId, siteId, totalScore, responses } = bodyData;
  const user_id = req.user?.data?.userId;

  if (!formId || !siteId || !Array.isArray(responses)) {
    return res.status(400).json({ error: "Invalid payload" });
  }

  const fileMap = {};
  (req.files || []).forEach(file => {
    const idMatch = file.fieldname.match(/images_(\d+)$/);
    if (idMatch) {
      fileMap[idMatch[1]] = file.path;
    }
  });

  const updatedResponses = [];
  const cleanupPaths = []; 

  try {
    await Promise.all(responses.map(async (item) => {
      let finalImageUrl = null;

      if (fileMap[item.chkque_id]) {
        const originalPath = fileMap[item.chkque_id];
        const optimizedPath = path.resolve("temp", `opt_${path.basename(originalPath)}`);
        cleanupPaths.push(originalPath, optimizedPath);

        await optimizeImage(originalPath, optimizedPath);
        const uploadResult = await uploadToDrive(optimizedPath, path.basename(optimizedPath));
        finalImageUrl = uploadResult.webContentLink;
      } else if (item.imageUrl && item.imageUrl.trim() !== '') {
        finalImageUrl = item.imageUrl;
      }

      updatedResponses.push({
        ...item,
        imageUrl: finalImageUrl 
      });
    }));

    // Save to DB (uncomment and handle)
    const addChecklistdata = await addChecklistQuery(formId, siteId, totalScore, updatedResponses, user_id);

    res.status(200).json({
      status: "success",
      message: "Submitted successfully",
      responseId: addChecklistdata
    });
  } catch (error) {
    console.error("Error saving checklist:", error);
    res.status(500).json({ error: "Failed to submit checklist" });
  } finally {
    // Always cleanup
    await Promise.all(cleanupPaths.map(p => fs.unlink(p).catch(() => {}))); 
  }
};

const getSiteWiseChecklistDetailsController = async (req, res) => {
  const { role, userId } = req.user.data;
  const { location, to, from } = req.query
  console.log(req.query)
  try {
    const siteWiseChecklist = await getSiteWiseChecklistDetails(role, userId, location, to, from);
    res.status(200).json({
      success: true,
      message: 'Data fetched successfully',
      data: siteWiseChecklist
    });
  } catch (error) {
    console.error("Error in getSiteWiseChecklistDetailsController:", error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch checklist details',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

const getChecklistDetails = async (rec, res) => {
   const { id: chkId } = rec.query; 
  try {
    const checklistDetails = await getChecklistDetailsQuery(chkId)
    res.status(200).json({
      success: true,
      message: 'Checklist data fetched successfully',
      data: checklistDetails.rows,
    });
  } catch (error) {
    console.error("Error while fetching checklist data", error)
    res.status(500).json({
      success: false,
      message: 'Error while fetching checklist Data'
    })
  }
}


module.exports = {
    getChecklistdataController,
    getDayChecklistController,
    getUserwiseChecklistController,
    addChecklistController,
    getChecklistDetails,
    getSiteWiseChecklistDetailsController
}