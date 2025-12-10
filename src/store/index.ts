import { configureStore } from "@reduxjs/toolkit";
import listMovieReducer from "@/pages/HomeTemplate/ListMovie/slice";
import detailMovieReducer from "@/pages/HomeTemplate/DetailMovie/slice";
import authReducer from "@/pages/AdminTemplate/Auth/slice";
import addUserReducer from "@/pages/AdminTemplate/AddUser/slice";

// New slices for complete API integration
import quanLyPhimReducer from "./quanLyPhim.slice";
import quanLyDatVeReducer from "./quanLyDatVe.slice";
import quanLyRapReducer from "./quanLyRap.slice";
import quanLyNguoiDungReducer from "./quanLyNguoiDung.slice";

const store = configureStore({
  reducer: {
    // Existing reducers
    listMovieReducer,
    detailMovieReducer,
    authReducer,
    addUser: addUserReducer,

    // New reducers
    quanLyPhim: quanLyPhimReducer,
    quanLyDatVe: quanLyDatVeReducer,
    quanLyRap: quanLyRapReducer,
    quanLyNguoiDung: quanLyNguoiDungReducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;

export default store;
