import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import api from "@/services/api";

const initialState = {
    userList: [],
    data: null,
    loading: false,
    error: null,
};

// Async thunk để thêm người dùng
export const fetchAddUser = createAsyncThunk(
    "addUser/fetchAddUser",
    async (userData, { rejectWithValue }) => {
        try {
            const response = await api.post("QuanLyNguoiDung/ThemNguoiDung", userData);
            return response.data;
        } catch (error) {
            return rejectWithValue(error.response?.data || error.message);
        }
    }
);

// Async thunk để lấy danh sách người dùng (nếu cần)
export const fetchUserList = createAsyncThunk(
    "addUser/fetchUserList",
    async (_, { rejectWithValue }) => {
        try {
            const response = await api.get("QuanLyNguoiDung/LayDanhSachNguoiDung");
            return response.data;
        } catch (error) {
            return rejectWithValue(error.response?.data || error.message);
        }
    }
);

const addUserSlice = createSlice({
    name: "addUser",
    initialState,
    reducers: {
        resetAddUserState: (state) => {
            state.data = null;
            state.loading = false;
            state.error = null;
        },
        clearError: (state) => {
            state.error = null;
        },
    },
    extraReducers: (builder) => {
        builder
            // Xử lý fetchAddUser
            .addCase(fetchAddUser.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(fetchAddUser.fulfilled, (state, action) => {
                state.loading = false;
                state.data = action.payload;
                state.error = null;
            })
            .addCase(fetchAddUser.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            })
            // Xử lý fetchUserList
            .addCase(fetchUserList.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(fetchUserList.fulfilled, (state, action) => {
                state.loading = false;
                state.userList = action.payload;
                state.error = null;
            })
            .addCase(fetchUserList.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            });
    },
});

export const { resetAddUserState, clearError } = addUserSlice.actions;
export default addUserSlice.reducer;