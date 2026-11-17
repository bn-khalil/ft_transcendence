import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { getAuthProfile } from "../../network/lib/auth";
import { getUserProfile } from "../../network/lib/user";
import { getCompanyProfile } from "../../network/lib/company";
import useUserStore from "./userStore";

export default function Gettoken() {
  let navigate = useNavigate();
  const setUserValue = useUserStore((state) => state.setUserValue)
  useEffect(() => {
    const queryString = window.location.search;
    const urlParams = new URLSearchParams(queryString);
    const token = urlParams.get('token');
    if (!token) {
      return;
    }
    localStorage.setItem('token', token);
    getAuthProfile()
      .then((response) => {
        setUserValue('role', response.data.role)
        setUserValue('gAuth', response.data.gAuth)
        if (response.data.role == "USER")
          getUserProfile()
            .then((response) => {
              setUserValue('isComplete', response.data.isComplete)
              setUserValue('id', response.data.id)
              if (response.data.isComplete == false)
                navigate("/form")
              else
                navigate("/home")
            })
            .catch(() => {
            })
        else if (response.data.role == "COMPANY")
          getCompanyProfile()
            .then((response) => {
              setUserValue('isComplete', response.data.isComplete)
              setUserValue('id', response.data.id)
              if (response.data.isComplete == false)
                navigate("/company/onboarding")
              else
                navigate("/company/dashboard")
            })
            .catch(() => {
            })
      })
      .catch(() => {
      })
    navigate("/role");
  }, []);
  return (
    <></>
  )
}
