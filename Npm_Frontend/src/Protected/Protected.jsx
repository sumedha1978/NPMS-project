import { useEffect,useState } from "react";
import { useNavigate } from "react-router-dom";

import { jwtDecode } from "jwt-decode";
import { toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";


const Protected = ({ cmp: Cmp, role }) => {
  const navigate = useNavigate();
  const [authorized, setAuthorized] = useState(false);

  useEffect(() => {
    const accessToken = sessionStorage.getItem("access_token");
    const userRole = sessionStorage.getItem("Role");

    if (!sessionStorage.getItem("isLoggedIn")) {
      toast.error("Please log in first!", { autoClose: 3000 });
      navigate("/");
      return;
    }

    try {
      const decodedToken = jwtDecode(accessToken);
      const expirationTime = decodedToken.exp * 1000;

      if (Date.now() >= expirationTime) {
        toast.error("Session expired. Please log in again.", { autoClose: 3000 });
        navigate("/");
        return;
      }

      if (Array.isArray(role)) {
        if (!role.includes(userRole?.toLowerCase())) {
          toast.error("Unauthorized access", { autoClose: 3000 });
          navigate("/");
          return;
        }
      } else {
        if (role !== userRole?.toLowerCase()) {
          toast.error("Unauthorized access", { autoClose: 3000 });
          navigate("/");
          return;
        }
      }

      setAuthorized(true);
    } catch (error) {
      console.error("Invalid token", error);
      navigate("/");
    }
  }, [navigate, role]);

  return authorized ? <Cmp /> : null;
};

export default Protected;


