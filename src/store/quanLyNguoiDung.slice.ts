import { createSlice, createAsyncThunk, PayloadAction } from "@reduxjs/toolkit";
import quanLyNguoiDungService from "@/services/quanLyNguoiDung.service";
import {
  User,
  LoginCredentials,
  RegisterData,
  ThongTinNguoiDung,
  CapNhatNguoiDungRequest,
  LoaiNguoiDung,
  ThongTinDatVe,
  PaginationParams,
  PaginatedResponse,
} from "@/types";

interface QuanLyNguoiDungState {
  user: User | null;
  userInfo: ThongTinNguoiDung | null;
  danhSachNguoiDung: ThongTinNguoiDung[];
  paginatedUsers: PaginatedResponse<ThongTinNguoiDung> | null;
  loaiNguoiDung: LoaiNguoiDung[];
  thongTinDatVe: ThongTinDatVe | null;
  loading: boolean;
  error: string | null;
  success: boolean;
}

// Load user from localStorage on initialization
const getUserFromLocalStorage = (): User | null => {
  try {
    const userJson = localStorage.getItem("USER_ADMIN");
    return userJson ? JSON.parse(userJson) : null;
  } catch {
    return null;
  }
};

const initialState: QuanLyNguoiDungState = {
  user: getUserFromLocalStorage(),
  userInfo: null,
  danhSachNguoiDung: [],
  paginatedUsers: null,
  loaiNguoiDung: [],
  thongTinDatVe: null,
  loading: false,
  error: null,
  success: false,
};

// Async Thunks
export const dangNhap = createAsyncThunk(
  "quanLyNguoiDung/dangNhap",
  async (credentials: LoginCredentials, { rejectWithValue }) => {
    try {
      const user = await quanLyNguoiDungService.dangNhap(credentials);
      localStorage.setItem("USER_ADMIN", JSON.stringify(user));
      return user;
    } catch (error: unknown) {
      const message = (error as { response?: { data?: { message?: string } } })?.response?.data?.message || "Đăng nhập thất bại";
      return rejectWithValue(message);
    }
  }
);

export const dangKy = createAsyncThunk(
  "quanLyNguoiDung/dangKy",
  async (data: RegisterData, { rejectWithValue }) => {
    try {
      return await quanLyNguoiDungService.dangKy(data);
    } catch (error: unknown) {
      const message = (error as { response?: { data?: { message?: string } } })?.response?.data?.message || "Đăng ký thất bại";
      return rejectWithValue(message);
    }
  }
);

export const layDanhSachLoaiNguoiDung = createAsyncThunk(
  "quanLyNguoiDung/layDanhSachLoaiNguoiDung",
  async (_, { rejectWithValue }) => {
    try {
      return await quanLyNguoiDungService.layDanhSachLoaiNguoiDung();
    } catch (error: unknown) {
      const message = (error as { response?: { data?: { message?: string } } })?.response?.data?.message || "Lỗi khi tải loại người dùng";
      return rejectWithValue(message);
    }
  }
);

export const layDanhSachNguoiDung = createAsyncThunk(
  "quanLyNguoiDung/layDanhSachNguoiDung",
  async (maNhom: string | undefined, { rejectWithValue }) => {
    try {
      return await quanLyNguoiDungService.layDanhSachNguoiDung(maNhom);
    } catch (error: unknown) {
      const message = (error as { response?: { data?: { message?: string } } })?.response?.data?.message || "Lỗi khi tải danh sách người dùng";
      return rejectWithValue(message);
    }
  }
);

export const layDanhSachNguoiDungPhanTrang = createAsyncThunk(
  "quanLyNguoiDung/layDanhSachNguoiDungPhanTrang",
  async (params: PaginationParams & { maNhom?: string }, { rejectWithValue }) => {
    try {
      return await quanLyNguoiDungService.layDanhSachNguoiDungPhanTrang(params);
    } catch (error: unknown) {
      const message = (error as { response?: { data?: { message?: string } } })?.response?.data?.message || "Lỗi khi tải danh sách người dùng phân trang";
      return rejectWithValue(message);
    }
  }
);

export const timKiemNguoiDung = createAsyncThunk(
  "quanLyNguoiDung/timKiemNguoiDung",
  async ({ tuKhoa, maNhom }: { tuKhoa: string; maNhom?: string }, { rejectWithValue }) => {
    try {
      return await quanLyNguoiDungService.timKiemNguoiDung(tuKhoa, maNhom);
    } catch (error: unknown) {
      const message = (error as { response?: { data?: { message?: string } } })?.response?.data?.message || "Lỗi khi tìm kiếm người dùng";
      return rejectWithValue(message);
    }
  }
);

export const timKiemNguoiDungPhanTrang = createAsyncThunk(
  "quanLyNguoiDung/timKiemNguoiDungPhanTrang",
  async (
    { tuKhoa, ...params }: PaginationParams & { tuKhoa: string; maNhom?: string },
    { rejectWithValue }
  ) => {
    try {
      return await quanLyNguoiDungService.timKiemNguoiDungPhanTrang(tuKhoa, params);
    } catch (error: unknown) {
      const message = (error as { response?: { data?: { message?: string } } })?.response?.data?.message || "Lỗi khi tìm kiếm người dùng phân trang";
      return rejectWithValue(message);
    }
  }
);

export const layThongTinTaiKhoan = createAsyncThunk(
  "quanLyNguoiDung/layThongTinTaiKhoan",
  async (_, { rejectWithValue }) => {
    try {
      return await quanLyNguoiDungService.layThongTinTaiKhoan();
    } catch (error: unknown) {
      const message = (error as { response?: { data?: { message?: string } } })?.response?.data?.message || "Lỗi khi tải thông tin tài khoản";
      return rejectWithValue(message);
    }
  }
);

export const layThongTinNguoiDung = createAsyncThunk(
  "quanLyNguoiDung/layThongTinNguoiDung",
  async (taiKhoan: string, { rejectWithValue }) => {
    try {
      return await quanLyNguoiDungService.layThongTinNguoiDung(taiKhoan);
    } catch (error: unknown) {
      const message = (error as { response?: { data?: { message?: string } } })?.response?.data?.message || "Lỗi khi tải thông tin người dùng";
      return rejectWithValue(message);
    }
  }
);

export const themNguoiDung = createAsyncThunk(
  "quanLyNguoiDung/themNguoiDung",
  async (data: Omit<ThongTinNguoiDung, 'accessToken'>, { rejectWithValue }) => {
    try {
      return await quanLyNguoiDungService.themNguoiDung(data);
    } catch (error: unknown) {
      const message = (error as { response?: { data?: { message?: string } } })?.response?.data?.message || "Lỗi khi thêm người dùng";
      return rejectWithValue(message);
    }
  }
);

export const capNhatThongTinNguoiDung = createAsyncThunk(
  "quanLyNguoiDung/capNhatThongTinNguoiDung",
  async (data: CapNhatNguoiDungRequest, { rejectWithValue }) => {
    try {
      return await quanLyNguoiDungService.capNhatThongTinNguoiDung(data);
    } catch (error: unknown) {
      const message = (error as { response?: { data?: { message?: string } } })?.response?.data?.message || "Lỗi khi cập nhật người dùng";
      return rejectWithValue(message);
    }
  }
);

export const xoaNguoiDung = createAsyncThunk(
  "quanLyNguoiDung/xoaNguoiDung",
  async (taiKhoan: string, { rejectWithValue }) => {
    try {
      await quanLyNguoiDungService.xoaNguoiDung(taiKhoan);
      return taiKhoan;
    } catch (error: unknown) {
      const message = (error as { response?: { data?: { message?: string } } })?.response?.data?.message || "Lỗi khi xóa người dùng";
      return rejectWithValue(message);
    }
  }
);

export const layThongTinDatVe = createAsyncThunk(
  "quanLyNguoiDung/layThongTinDatVe",
  async (taiKhoan: string | undefined, { rejectWithValue }) => {
    try {
      return await quanLyNguoiDungService.layThongTinDatVe(taiKhoan);
    } catch (error: unknown) {
      const message = (error as { response?: { data?: { message?: string } } })?.response?.data?.message || "Lỗi khi tải thông tin đặt vé";
      return rejectWithValue(message);
    }
  }
);

// Slice
const quanLyNguoiDungSlice = createSlice({
  name: "quanLyNguoiDung",
  initialState,
  reducers: {
    dangXuat: (state) => {
      state.user = null;
      localStorage.removeItem("USER_ADMIN");
    },
    clearError: (state) => {
      state.error = null;
    },
    clearSuccess: (state) => {
      state.success = false;
    },
  },
  extraReducers: (builder) => {
    builder
      // Đăng nhập
      .addCase(dangNhap.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(dangNhap.fulfilled, (state, action: PayloadAction<User>) => {
        state.loading = false;
        state.user = action.payload;
      })
      .addCase(dangNhap.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })

      // Đăng ký
      .addCase(dangKy.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.success = false;
      })
      .addCase(dangKy.fulfilled, (state) => {
        state.loading = false;
        state.success = true;
      })
      .addCase(dangKy.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })

      // Lấy danh sách loại người dùng
      .addCase(layDanhSachLoaiNguoiDung.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(layDanhSachLoaiNguoiDung.fulfilled, (state, action: PayloadAction<LoaiNguoiDung[]>) => {
        state.loading = false;
        state.loaiNguoiDung = action.payload;
      })
      .addCase(layDanhSachLoaiNguoiDung.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })

      // Lấy danh sách người dùng
      .addCase(layDanhSachNguoiDung.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(layDanhSachNguoiDung.fulfilled, (state, action: PayloadAction<ThongTinNguoiDung[]>) => {
        state.loading = false;
        state.danhSachNguoiDung = action.payload;
      })
      .addCase(layDanhSachNguoiDung.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })

      // Lấy danh sách người dùng phân trang
      .addCase(layDanhSachNguoiDungPhanTrang.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(layDanhSachNguoiDungPhanTrang.fulfilled, (state, action: PayloadAction<PaginatedResponse<ThongTinNguoiDung>>) => {
        state.loading = false;
        state.paginatedUsers = action.payload;
      })
      .addCase(layDanhSachNguoiDungPhanTrang.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })

      // Tìm kiếm người dùng
      .addCase(timKiemNguoiDung.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(timKiemNguoiDung.fulfilled, (state, action: PayloadAction<ThongTinNguoiDung[]>) => {
        state.loading = false;
        state.danhSachNguoiDung = action.payload;
      })
      .addCase(timKiemNguoiDung.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })

      // Tìm kiếm người dùng phân trang
      .addCase(timKiemNguoiDungPhanTrang.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(timKiemNguoiDungPhanTrang.fulfilled, (state, action: PayloadAction<PaginatedResponse<ThongTinNguoiDung>>) => {
        state.loading = false;
        state.paginatedUsers = action.payload;
      })
      .addCase(timKiemNguoiDungPhanTrang.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })

      // Lấy thông tin tài khoản
      .addCase(layThongTinTaiKhoan.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(layThongTinTaiKhoan.fulfilled, (state, action: PayloadAction<User>) => {
        state.loading = false;
        state.user = action.payload;
      })
      .addCase(layThongTinTaiKhoan.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })

      // Lấy thông tin người dùng
      .addCase(layThongTinNguoiDung.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(layThongTinNguoiDung.fulfilled, (state, action: PayloadAction<ThongTinNguoiDung>) => {
        state.loading = false;
        state.userInfo = action.payload;
      })
      .addCase(layThongTinNguoiDung.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })

      // Thêm người dùng
      .addCase(themNguoiDung.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.success = false;
      })
      .addCase(themNguoiDung.fulfilled, (state, action: PayloadAction<ThongTinNguoiDung>) => {
        state.loading = false;
        state.success = true;
        state.danhSachNguoiDung.push(action.payload);
      })
      .addCase(themNguoiDung.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })

      // Cập nhật người dùng
      .addCase(capNhatThongTinNguoiDung.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.success = false;
      })
      .addCase(capNhatThongTinNguoiDung.fulfilled, (state, action: PayloadAction<ThongTinNguoiDung>) => {
        state.loading = false;
        state.success = true;
        const index = state.danhSachNguoiDung.findIndex(
          (user) => user.taiKhoan === action.payload.taiKhoan
        );
        if (index !== -1) {
          state.danhSachNguoiDung[index] = action.payload;
        }
      })
      .addCase(capNhatThongTinNguoiDung.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })

      // Xóa người dùng
      .addCase(xoaNguoiDung.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(xoaNguoiDung.fulfilled, (state, action: PayloadAction<string>) => {
        state.loading = false;
        state.success = true;
        state.danhSachNguoiDung = state.danhSachNguoiDung.filter(
          (user) => user.taiKhoan !== action.payload
        );
      })
      .addCase(xoaNguoiDung.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })

      // Lấy thông tin đặt vé
      .addCase(layThongTinDatVe.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(layThongTinDatVe.fulfilled, (state, action: PayloadAction<ThongTinDatVe>) => {
        state.loading = false;
        state.thongTinDatVe = action.payload;
      })
      .addCase(layThongTinDatVe.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });
  },
});

export const { dangXuat, clearError, clearSuccess } = quanLyNguoiDungSlice.actions;
export default quanLyNguoiDungSlice.reducer;
