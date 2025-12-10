import { createSlice, createAsyncThunk, PayloadAction } from "@reduxjs/toolkit";
import quanLyDatVeService from "@/services/quanLyDatVe.service";
import { ThongTinPhongVe, DatVeRequest, TaoLichChieuRequest } from "@/types";

interface QuanLyDatVeState {
  thongTinPhongVe: ThongTinPhongVe | null;
  danhSachGheDangChon: number[];
  loading: boolean;
  error: string | null;
  success: boolean;
  bookingSuccess: boolean;
}

const initialState: QuanLyDatVeState = {
  thongTinPhongVe: null,
  danhSachGheDangChon: [],
  loading: false,
  error: null,
  success: false,
  bookingSuccess: false,
};

// Async Thunks
export const layDanhSachPhongVe = createAsyncThunk(
  "quanLyDatVe/layDanhSachPhongVe",
  async (maLichChieu: number, { rejectWithValue }) => {
    try {
      return await quanLyDatVeService.layDanhSachPhongVe(maLichChieu);
    } catch (error: unknown) {
      const message = (error as { response?: { data?: { message?: string } } })?.response?.data?.message || "Lỗi khi tải thông tin phòng vé";
      return rejectWithValue(message);
    }
  }
);

export const datVe = createAsyncThunk(
  "quanLyDatVe/datVe",
  async (data: DatVeRequest, { rejectWithValue }) => {
    try {
      return await quanLyDatVeService.datVe(data);
    } catch (error: unknown) {
      const message = (error as { response?: { data?: { message?: string } } })?.response?.data?.message || "Lỗi khi đặt vé";
      return rejectWithValue(message);
    }
  }
);

export const taoLichChieu = createAsyncThunk(
  "quanLyDatVe/taoLichChieu",
  async (data: TaoLichChieuRequest, { rejectWithValue }) => {
    try {
      return await quanLyDatVeService.taoLichChieu(data);
    } catch (error: unknown) {
      const message = (error as { response?: { data?: { message?: string } } })?.response?.data?.message || "Lỗi khi tạo lịch chiếu";
      return rejectWithValue(message);
    }
  }
);

// Slice
const quanLyDatVeSlice = createSlice({
  name: "quanLyDatVe",
  initialState,
  reducers: {
    chonGhe: (state, action: PayloadAction<number>) => {
      const maGhe = action.payload;
      if (state.danhSachGheDangChon.includes(maGhe)) {
        state.danhSachGheDangChon = state.danhSachGheDangChon.filter(
          (ghe) => ghe !== maGhe
        );
      } else {
        state.danhSachGheDangChon.push(maGhe);
      }
    },
    huyChonGhe: (state, action: PayloadAction<number>) => {
      state.danhSachGheDangChon = state.danhSachGheDangChon.filter(
        (ghe) => ghe !== action.payload
      );
    },
    resetDanhSachGheDangChon: (state) => {
      state.danhSachGheDangChon = [];
    },
    clearError: (state) => {
      state.error = null;
    },
    clearSuccess: (state) => {
      state.success = false;
      state.bookingSuccess = false;
    },
    resetBooking: (state) => {
      state.thongTinPhongVe = null;
      state.danhSachGheDangChon = [];
      state.bookingSuccess = false;
    },
  },
  extraReducers: (builder) => {
    builder
      // Lấy danh sách phòng vé
      .addCase(layDanhSachPhongVe.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(layDanhSachPhongVe.fulfilled, (state, action: PayloadAction<ThongTinPhongVe>) => {
        state.loading = false;
        state.thongTinPhongVe = action.payload;
      })
      .addCase(layDanhSachPhongVe.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })

      // Đặt vé
      .addCase(datVe.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.bookingSuccess = false;
      })
      .addCase(datVe.fulfilled, (state) => {
        state.loading = false;
        state.bookingSuccess = true;
        state.danhSachGheDangChon = [];
      })
      .addCase(datVe.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })

      // Tạo lịch chiếu
      .addCase(taoLichChieu.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.success = false;
      })
      .addCase(taoLichChieu.fulfilled, (state) => {
        state.loading = false;
        state.success = true;
      })
      .addCase(taoLichChieu.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });
  },
});

export const {
  chonGhe,
  huyChonGhe,
  resetDanhSachGheDangChon,
  clearError,
  clearSuccess,
  resetBooking,
} = quanLyDatVeSlice.actions;

export default quanLyDatVeSlice.reducer;
