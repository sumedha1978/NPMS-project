// @flex_bp.route("/data/user/<int:user_id>/today", methods=["GET"])
// def api_get_by_user_id_for_today(user_id):
//     return jsonify(get_by_user_id_for_today(user_id)), 200

import axios from "axios";
import authHeader from "./authHeader";
import { Component } from "react";
import config from "./config";

const API_URL = config.serverURL ; 
class DataService extends Component {

    getFlexDataForToday= (id) => {
        return axios.get(API_URL + `flex/data/user/${id}/today`, { headers: authHeader() });
      };

    getSeverityCountByDate = (userId, dateStr) => {
    return axios.get(API_URL+ `alert/user/severity-count-by-date/${userId}?date=${dateStr}`,{ headers: authHeader() });
    };

   
    markAlertAsReadForDoctor = (alertId) => {
    return axios.put(API_URL + `alert/read/doctor/${alertId}`, {}, { headers: authHeader() });
;
    };


    latestalert = (userId) => {
    return axios.get(API_URL+ `alert/user/latest-alert/${userId}`,{ headers: authHeader() });
    };
    
}
    
    export default new DataService();