import axiosInstance from "./axiosInstance";
import AxiosMultiInstance from "./AxiosMultiInstance"

export const getFormData = async ({formId, siteId}) => {
 try {
    const resp = await axiosInstance.get('/api/checklist/getFormDetails',  {
            params: {formId, siteId}
        });
    return resp.data    
 } catch (error) {
    throw new Error('No Data Found')
 }
};

export const submitChecklist = async (payload) => {
   try {
      const result = await AxiosMultiInstance.post('/api/checklist/addChecklist', payload)
      return result
   } catch (error) {
      throw new Error('Error while adding cheklist', error)
   }
}

export const getDayChecklist = async () => {
   try {
      const result = await axiosInstance.get('api/checklist/getDayChecklist')
      return result.data
   } catch (error) {
      throw new Error('no data found', error.message)
   }
}

export const getUserwiseChecklistController = async () => {
   try {
      const result = await axiosInstance.get('api/checklist/userwiseCheklist')
      return result.data
   } catch (error) {
      throw new Error('no data found', error.message)
   }
}

export const getSiteWisedetails = async (params) => {
   try {
      const result = await axiosInstance.get('api/checklist/getSiteWisedetails', { params })
      return result.data
   } catch (error) {
      throw new Error('no data found', error.message)
   }
}

export const getChecklistResponseDetails = async (chkId) => {
   try {
      const response = await axiosInstance.get(`api/checklist/getChecklistDetails?id=${chkId}`)
      return response.data
   } catch (error) {
      throw new Error(`No data found for checklist: ${error.message}`)
   }
}


