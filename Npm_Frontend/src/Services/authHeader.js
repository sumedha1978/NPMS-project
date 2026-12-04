export default function authHeader() {
    const userId = sessionStorage.getItem('UserId');
    const accessToken = sessionStorage.getItem('access_token');
  
    if (userId && accessToken) {
      return { Authorization: 'Bearer ' + accessToken };
    } else {
      return {};
    }
  }