import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import api from "@/services/api";
import { User, LoginCredentials } from "@types/index";

interface AuthState {
  loading: boolean;
  data: User | null;
  error: string | null;
}

const userInfoString = localStorage.getItem("USER_ADMIN");
const data: User | null = userInfoString ? JSON.parse(userInfoString) : null;

const initialState: AuthState = {
  loading: false,
  data,
  error: null,
};

export const authService = createAsyncThunk<User, LoginCredentials, { rejectValue: string }>(
  "auth/login",
  async (user: LoginCredentials, { rejectWithValue }) => {
    try {
      const response = await api.post<{ content: User }>("QuanLyNguoiDung/DangNhap", user);

      /**
       * check user role
       * - if "KhachHang" -> prevent login
       * - if "QuanTri" -> allow login
       */
      const roles = response.data.content.maLoaiNguoiDung;
      if (roles === "KhachHang") {
        return rejectWithValue("Bạn không có quyền truy cập vào trang này");
      }

      // loacal storage => storage user info
      const userInfoString = JSON.stringify(response.data.content);
      localStorage.setItem("USER_ADMIN", userInfoString);

      return response.data.content;
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'An error occurred';
      return rejectWithValue(message);
    }
  }
);

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    logout: (state) => {
      state.data = null;
      localStorage.removeItem("USER_ADMIN");
    },
  },
  extraReducers: (builder) => {
    builder.addCase(authService.pending, (state) => {
      state.loading = true;
    });
    builder.addCase(authService.fulfilled, (state, action) => {
      state.loading = false;
      state.data = action.payload;
    });
    builder.addCase(authService.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload;
    });
  },
});

export const { logout } = authSlice.actions;

export default authSlice.reducer;
