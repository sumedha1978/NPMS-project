import axios from "axios";
import config from "./config";
import { jwtDecode } from 'jwt-decode';
import EncryptionManager from "./encrypt";

const URL = config.serverURL + "auth/";

class AuthService {

  login(normalusername, normalpassword) {

    // sessionStorage.setItem('testKey', 'testValue');
    // console.log(sessionStorage.getItem('testKey')); // Should log 'testValue'

    const username = EncryptionManager.encryptData(normalusername);
    const password = EncryptionManager.encryptData(normalpassword);

    return axios
      .post(URL + "login", {
        username: username,
        password: password,
    })
      .then((response) => {
        if (response.data.access_token) {
          const decoded = jwtDecode(response.data.access_token);
          const userId = decoded.sub;
          const role = decoded.role;

          sessionStorage.setItem("UserId", userId);
          sessionStorage.setItem("Role", role);
          sessionStorage.setItem("access_token", response.data.access_token);
          sessionStorage.setItem("isLoggedIn", true);
        }
        return response;
      });
  }

  logout() {
    sessionStorage.clear();
    
    return Promise.resolve();
  }

 
  
}

export default new AuthService();
