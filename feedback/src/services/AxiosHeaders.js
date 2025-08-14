const AxiosHeaders = () => {    
    const token = localStorage.getItem('token'); 
    return {
        'Authorization': token ? `Bearer ${token}` : '',
        'Content-Type': 'application/json',   
        'Accept': 'application/json'
    };
};

export default AxiosHeaders;