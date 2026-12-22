"use client";
import { useEffect } from "react";
import axios from "axios";
import { Provider } from "react-redux";
import store from "../redux/store";
import { setChecked, setUserData } from "../redux/userSlice";

// Wraps every page: Redux store plus the login check that runs once on load.
export default function Providers({ children }) {
  useEffect(() => {
    const getUser = async () => {
      try {
        const result = await axios.get("/api/user/currentUser", {
          withCredentials: true,
        });
        store.dispatch(setUserData(result.data));
      } catch (error) {
        console.log(error);
        store.dispatch(setUserData(null));
      } finally {
        store.dispatch(setChecked(true));
      }
    };
    getUser();
  }, []);

  return <Provider store={store}>{children}</Provider>;
}
