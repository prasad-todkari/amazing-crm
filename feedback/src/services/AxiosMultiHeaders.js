const AxiosHeaders = () => {    
    const token = localStorage.getItem('token'); 
    return {
        'Authorization': token ? `Bearer ${token}` : '',
        'Content-Type': 'multipart/form-data',   
        'Accept': 'multipart/form-data'
    };
};

export default AxiosHeaders;