import axios from "axios";
import authHeader from "./authHeader";
import { Component } from "react";
import config from "./config";

const API_URL = config.serverURL;
class AdminService extends Component {
  // -------------------------------------------------------------
  // User Management
  // ----------------------------------------------------------------
  getAllUsers = () => {
    return axios.get(API_URL + "user_managment/users", {
      headers: authHeader(),
    });
  };

  addUser = (userObj) => {
    return axios.post(API_URL + "user_managment/user/add", userObj, {
      headers: authHeader(),
    });
  };

  getUserById = (userId) => {
    return axios.get(API_URL + "user_managment/getuserbyid", {
      params: { id: userId },
      headers: authHeader(),
    });
  };

  getAllPatients = () => {
    return axios.get(API_URL + "user_managment/user/role/patient", {
      headers: authHeader(),
    });
  };

  getAllDoctor = () => {
    return axios.get(API_URL + "user_managment/user/role/doctor", {
      headers: authHeader(),
    });
  };

  getUsersByRole = (role) => {
    return axios.get(`${API_URL}user/role/${role}`, {
      headers: authHeader(),
    });
  };

  editUser = (userId, userObj) => {
    return axios.put(API_URL + `user_managment/edituser/${userId}`, userObj, {
      headers: authHeader(),
    });
  };

  deleteUser = (userId) => {
    return axios.delete(API_URL + `user_managment/deleteuser/${userId}`, {
      headers: authHeader(),
    });
  };

  // -------------------------------------------------------------
  // Device Management
  // ----------------------------------------------------------------

  getAllDevices = () => {
    return axios.get(API_URL + "device_managment/devices", {
      headers: authHeader(),
    });
  };

  addDevice = (userObj) => {
    return axios.post(API_URL + "device_managment/add_device", userObj, {
      headers: authHeader(),
    });
  };

  editDevice = (deviceId, deviceObj) => {
    return axios.put(
      API_URL + `device_managment/edit_device/${deviceId}`,
      deviceObj,
      { headers: authHeader() },
    );
  };

  deleteDevice = (deviceId) => {
    return axios.delete(
      API_URL + `device_managment/delete_device/${deviceId}`,
      { headers: authHeader() },
    );
  };

  // ------------------------------------------------------------------------------------
  // Patients
  // ------------------------------------------------------------------------------------

  getPatients = () => {
    return axios.get(API_URL + "patients/getpatients", {
      headers: authHeader(),
    });
  };

  patients_details_by_id = (id) => {
    return axios.get(API_URL + `patients/patients_details_by_id/${id}`, {
      headers: authHeader(),
    });
  };

  patients_by_doctor = (doctor_identifier) => {
    return axios.get(
      API_URL + `patients/patients_by_doctor/${doctor_identifier}`,
      { headers: authHeader() },
    );
  };

  editPatient = (patientId, patientObj) => {
    return axios.put(
      API_URL + `patients/editpatient/${patientId}`,
      patientObj,
      { headers: authHeader() },
    );
  };

  // ------------------------------------------------------------------------------------
  // Doctors
  // ------------------------------------------------------------------------------------

  getDoctorsAndDetails = () => {
    return axios.get(API_URL + "doctor/getdoctors", { headers: authHeader() });
  };
}

export default new AdminService();
