import { createSlice, createAsyncThunk, PayloadAction } from "@reduxjs/toolkit";
import quanLyRapService from "@/services/quanLyRap.service";
import {
  HeThongRap,
  HeThongRapWithCumRap,
  HeThongRapWithSchedule,
  MovieDetailWithSchedule,
} from "@/types";

interface QuanLyRapState {
  heThongRap: HeThongRap[];
  cumRapTheoHeThong: HeThongRapWithCumRap[];
  lichChieuHeThongRap: HeThongRapWithSchedule[];
  lichChieuPhim: MovieDetailWithSchedule | null;
  loading: boolean;
  error: string | null;
}

const initialState: QuanLyRapState = {
  heThongRap: [],
  cumRapTheoHeThong: [],
  lichChieuHeThongRap: [],
  lichChieuPhim: null,
  loading: false,
  error: null,
};

// Async Thunks
export const layThongTinHeThongRap = createAsyncThunk(
  "quanLyRap/layThongTinHeThongRap",
  async (_, { rejectWithValue }) => {
    try {
      return await quanLyRapService.layThongTinHeThongRap();
    } catch (error: unknown) {
      const message = (error as { response?: { data?: { message?: string } } })?.response?.data?.message || "Lỗi khi tải hệ thống rạp";
      return rejectWithValue(message);
    }
  }
);

export const layThongTinCumRapTheoHeThong = createAsyncThunk(
  "quanLyRap/layThongTinCumRapTheoHeThong",
  async (maHeThongRap: string | undefined, { rejectWithValue }) => {
    try {
      return await quanLyRapService.layThongTinCumRapTheoHeThong(maHeThongRap);
    } catch (error: unknown) {
      const message = (error as { response?: { data?: { message?: string } } })?.response?.data?.message || "Lỗi khi tải cụm rạp";
      return rejectWithValue(message);
    }
  }
);

export const layThongTinLichChieuHeThongRap = createAsyncThunk(
  "quanLyRap/layThongTinLichChieuHeThongRap",
  async (maNhom: string | undefined, { rejectWithValue }) => {
    try {
      return await quanLyRapService.layThongTinLichChieuHeThongRap(maNhom);
    } catch (error: unknown) {
      const message = (error as { response?: { data?: { message?: string } } })?.response?.data?.message || "Lỗi khi tải lịch chiếu hệ thống rạp";
      return rejectWithValue(message);
    }
  }
);

export const layThongTinLichChieuPhim = createAsyncThunk(
  "quanLyRap/layThongTinLichChieuPhim",
  async (maPhim: number, { rejectWithValue }) => {
    try {
      return await quanLyRapService.layThongTinLichChieuPhim(maPhim);
    } catch (error: unknown) {
      const message = (error as { response?: { data?: { message?: string } } })?.response?.data?.message || "Lỗi khi tải lịch chiếu phim";
      return rejectWithValue(message);
    }
  }
);

// Slice
const quanLyRapSlice = createSlice({
  name: "quanLyRap",
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    clearLichChieuPhim: (state) => {
      state.lichChieuPhim = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Lấy thông tin hệ thống rạp
      .addCase(layThongTinHeThongRap.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(layThongTinHeThongRap.fulfilled, (state, action: PayloadAction<HeThongRap[]>) => {
        state.loading = false;
        state.heThongRap = action.payload;
      })
      .addCase(layThongTinHeThongRap.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })

      // Lấy thông tin cụm rạp theo hệ thống
      .addCase(layThongTinCumRapTheoHeThong.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(layThongTinCumRapTheoHeThong.fulfilled, (state, action: PayloadAction<HeThongRapWithCumRap[]>) => {
        state.loading = false;
        state.cumRapTheoHeThong = action.payload;
      })
      .addCase(layThongTinCumRapTheoHeThong.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })

      // Lấy thông tin lịch chiếu hệ thống rạp
      .addCase(layThongTinLichChieuHeThongRap.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(layThongTinLichChieuHeThongRap.fulfilled, (state, action: PayloadAction<HeThongRapWithSchedule[]>) => {
        state.loading = false;
        state.lichChieuHeThongRap = action.payload;
      })
      .addCase(layThongTinLichChieuHeThongRap.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })

      // Lấy thông tin lịch chiếu phim
      .addCase(layThongTinLichChieuPhim.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(layThongTinLichChieuPhim.fulfilled, (state, action: PayloadAction<MovieDetailWithSchedule>) => {
        state.loading = false;
        state.lichChieuPhim = action.payload;
      })
      .addCase(layThongTinLichChieuPhim.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });
  },
});

export const { clearError, clearLichChieuPhim } = quanLyRapSlice.actions;
export default quanLyRapSlice.reducer;
