import axios from "axios";
import authHeader from "./authHeader";
import { Component } from "react";
import config from "./config";

const API_URL = config.serverURL ; 
class DoctorService extends Component {

  // ------------------------------------------------------------------------------------
      // Doctor profile
      // ------------------------------------------------------------------------------------
       getDoctorDetailsbyUserId = (user_id) => {
        return axios.get(
            `${API_URL}doctor/doctors_details_by_id/${user_id}`,
            { headers: authHeader() }
        );
        };
    // ------------------------------------------------------------------------------------
      // Alerts
      // ------------------------------------------------------------------------------------
        getDoctorAlertsforUser = (user_id) => {
        const doctor_User_id = sessionStorage.getItem("UserId");

        return axios.get(
            `${API_URL}alert/doctor/unreadbydoctoranduserid?doctor_id=${doctor_User_id}&user_id=${user_id}`,
            { headers: authHeader() }
        );
        };



       getDoctorAlertsByDoctor(date) {
        const doctor_User_id = sessionStorage.getItem("UserId");
        let url = `${API_URL}alert/doctorAll/${doctor_User_id}`;
        
        if (date && date.trim() !== '') {
          url += `?date=${date}`;
        }
  return axios.get(url, { headers: authHeader() });
}

      getAlertsByUserId(patientUserId, date) {
        let url = `${API_URL}alert/user/alerts/${patientUserId}`;
        
        if (date && date.trim() !== '') {
          url += `?date=${date}`;
        }

        return axios.get(url, { headers: authHeader() });
      }
            


 // ------------------------------------------------------------------------------------
      // doctor 
      // ------------------------------------------------------------------------------------


     getDoctorbyUserId = (user_id) => {
        return axios.get(
            `${API_URL}doctor/getbyuserid/${user_id}`,
            { headers: authHeader() }
        );
        };



      // 1. Get all consultations for a patient  by patient id
  getConsultationsByPatient = (patient_id) => {
    return axios.get(API_URL + `remark/patient/${patient_id}`, {
      headers: authHeader(),
    });
  };

  // 2. Add a new consultation
  addConsultation= (data) => {
    return axios.post(API_URL + 'remark/add', data, {
      headers: authHeader(),
    });
  };

  // 3. Update a consultation entry
  updateConsultation= (id, data) => {
    return axios.put(API_URL + `remark/update/${id}`, data, {
      headers: authHeader(),
    });
  };

  deleteConsultation=(id) =>{
    return axios.delete(API_URL + `remark/delete/${id}`, {
      headers: authHeader(),
    });


  }




    }
    
    export default new DoctorService();
    