import { createSlice, createAsyncThunk, PayloadAction } from "@reduxjs/toolkit";
import quanLyPhimService from "@/services/quanLyPhim.service";
import {
  Movie,
  Banner,
  PaginationParams,
  PaginatedResponse,
  ThemPhimRequest,
  CapNhatPhimRequest,
} from "@/types";

interface QuanLyPhimState {
  movies: Movie[];
  banners: Banner[];
  movieDetail: Movie | null;
  selectedMovie: Movie | null;
  paginatedMovies: PaginatedResponse<Movie> | null;
  loading: boolean;
  error: string | null;
  success: boolean;
}

const initialState: QuanLyPhimState = {
  movies: [],
  banners: [],
  movieDetail: null,
  selectedMovie: null,
  paginatedMovies: null,
  loading: false,
  error: null,
  success: false,
};

// Async Thunks
export const layDanhSachBanner = createAsyncThunk(
  "quanLyPhim/layDanhSachBanner",
  async (_, { rejectWithValue }) => {
    try {
      return await quanLyPhimService.layDanhSachBanner();
    } catch (error: unknown) {
      const message = (error as { response?: { data?: { message?: string } } })?.response?.data?.message || "Lỗi khi tải banner";
      return rejectWithValue(message);
    }
  }
);

export const layDanhSachPhim = createAsyncThunk(
  "quanLyPhim/layDanhSachPhim",
  async (maNhom: string | undefined, { rejectWithValue }) => {
    try {
      return await quanLyPhimService.layDanhSachPhim(maNhom);
    } catch (error: unknown) {
      const message = (error as { response?: { data?: { message?: string } } })?.response?.data?.message || "Lỗi khi tải danh sách phim";
      return rejectWithValue(message);
    }
  }
);

export const layDanhSachPhimPhanTrang = createAsyncThunk(
  "quanLyPhim/layDanhSachPhimPhanTrang",
  async (params: PaginationParams & { maNhom?: string }, { rejectWithValue }) => {
    try {
      return await quanLyPhimService.layDanhSachPhimPhanTrang(params);
    } catch (error: unknown) {
      const message = (error as { response?: { data?: { message?: string } } })?.response?.data?.message || "Lỗi khi tải danh sách phim phân trang";
      return rejectWithValue(message);
    }
  }
);

export const layDanhSachPhimTheoNgay = createAsyncThunk(
  "quanLyPhim/layDanhSachPhimTheoNgay",
  async (
    params: PaginationParams & { maNhom?: string; tuNgay?: string; denNgay?: string },
    { rejectWithValue }
  ) => {
    try {
      return await quanLyPhimService.layDanhSachPhimTheoNgay(params);
    } catch (error: unknown) {
      const message = (error as { response?: { data?: { message?: string } } })?.response?.data?.message || "Lỗi khi tải danh sách phim theo ngày";
      return rejectWithValue(message);
    }
  }
);

export const layThongTinPhim = createAsyncThunk(
  "quanLyPhim/layThongTinPhim",
  async (maPhim: number, { rejectWithValue }) => {
    try {
      return await quanLyPhimService.layThongTinPhim(maPhim);
    } catch (error: unknown) {
      const message = (error as { response?: { data?: { message?: string } } })?.response?.data?.message || "Lỗi khi tải thông tin phim";
      return rejectWithValue(message);
    }
  }
);

export const themPhimUploadHinh = createAsyncThunk(
  "quanLyPhim/themPhimUploadHinh",
  async (data: ThemPhimRequest, { rejectWithValue }) => {
    try {
      return await quanLyPhimService.themPhimUploadHinh(data);
    } catch (error: unknown) {
      const message = (error as { response?: { data?: { message?: string } } })?.response?.data?.message || "Lỗi khi thêm phim";
      return rejectWithValue(message);
    }
  }
);

export const capNhatPhimUpload = createAsyncThunk(
  "quanLyPhim/capNhatPhimUpload",
  async (data: CapNhatPhimRequest, { rejectWithValue }) => {
    try {
      return await quanLyPhimService.capNhatPhimUpload(data);
    } catch (error: unknown) {
      const message = (error as { response?: { data?: { message?: string } } })?.response?.data?.message || "Lỗi khi cập nhật phim";
      return rejectWithValue(message);
    }
  }
);

export const capNhatPhim = createAsyncThunk(
  "quanLyPhim/capNhatPhim",
  async (data: Movie, { rejectWithValue }) => {
    try {
      return await quanLyPhimService.capNhatPhim(data);
    } catch (error: unknown) {
      const message = (error as { response?: { data?: { message?: string } } })?.response?.data?.message || "Lỗi khi cập nhật phim";
      return rejectWithValue(message);
    }
  }
);

export const xoaPhim = createAsyncThunk(
  "quanLyPhim/xoaPhim",
  async (maPhim: number, { rejectWithValue }) => {
    try {
      console.log("🗑️ Slice: Đang gọi API xóa phim", maPhim);
      await quanLyPhimService.xoaPhim(maPhim);
      console.log("✅ Slice: API xóa phim thành công");
      return maPhim;
    } catch (error: unknown) {
      console.error("❌ Slice: Lỗi xóa phim:", error);
      const err = error as { response?: { status?: number; data?: unknown } };
      const status = err?.response?.status;
      const errorData = err?.response?.data;

      let message = "Lỗi khi xóa phim";

      if (status === 401) {
        message = "Token hết hạn. Vui lòng đăng nhập lại!";
      } else if (status === 404) {
        message = "Không tìm thấy phim cần xóa";
      } else if (status === 403) {
        message = "Bạn không có quyền xóa phim này";
      } else {
        message = errorData?.content || errorData?.message || error?.message || message;
      }

      return rejectWithValue({
        message,
        status,
        data: errorData
      });
    }
  }
);

// Slice
const quanLyPhimSlice = createSlice({
  name: "quanLyPhim",
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    clearSuccess: (state) => {
      state.success = false;
    },
    clearSelectedMovie: (state) => {
      state.selectedMovie = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Lấy danh sách banner
      .addCase(layDanhSachBanner.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(layDanhSachBanner.fulfilled, (state, action: PayloadAction<Banner[]>) => {
        state.loading = false;
        state.banners = action.payload;
      })
      .addCase(layDanhSachBanner.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })

      // Lấy danh sách phim
      .addCase(layDanhSachPhim.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(layDanhSachPhim.fulfilled, (state, action: PayloadAction<Movie[]>) => {
        state.loading = false;
        state.movies = action.payload;
      })
      .addCase(layDanhSachPhim.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })

      // Lấy danh sách phim phân trang
      .addCase(layDanhSachPhimPhanTrang.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(layDanhSachPhimPhanTrang.fulfilled, (state, action: PayloadAction<PaginatedResponse<Movie>>) => {
        state.loading = false;
        state.paginatedMovies = action.payload;
      })
      .addCase(layDanhSachPhimPhanTrang.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })

      // Lấy danh sách phim theo ngày
      .addCase(layDanhSachPhimTheoNgay.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(layDanhSachPhimTheoNgay.fulfilled, (state, action: PayloadAction<PaginatedResponse<Movie>>) => {
        state.loading = false;
        state.paginatedMovies = action.payload;
      })
      .addCase(layDanhSachPhimTheoNgay.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })

      // Lấy thông tin phim
      .addCase(layThongTinPhim.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(layThongTinPhim.fulfilled, (state, action: PayloadAction<Movie>) => {
        state.loading = false;
        state.movieDetail = action.payload;
        state.selectedMovie = action.payload;
      })
      .addCase(layThongTinPhim.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })

      // Thêm phim
      .addCase(themPhimUploadHinh.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.success = false;
      })
      .addCase(themPhimUploadHinh.fulfilled, (state, action: PayloadAction<Movie>) => {
        state.loading = false;
        state.success = true;
        state.movies.push(action.payload);
      })
      .addCase(themPhimUploadHinh.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })

      // Cập nhật phim
      .addCase(capNhatPhimUpload.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.success = false;
      })
      .addCase(capNhatPhimUpload.fulfilled, (state, action: PayloadAction<Movie>) => {
        state.loading = false;
        state.success = true;
        const index = state.movies.findIndex((movie) => movie.maPhim === action.payload.maPhim);
        if (index !== -1) {
          state.movies[index] = action.payload;
        }
      })
      .addCase(capNhatPhimUpload.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })

      // Cập nhật phim (không upload)
      .addCase(capNhatPhim.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.success = false;
      })
      .addCase(capNhatPhim.fulfilled, (state, action: PayloadAction<Movie>) => {
        state.loading = false;
        state.success = true;
        const index = state.movies.findIndex((movie) => movie.maPhim === action.payload.maPhim);
        if (index !== -1) {
          state.movies[index] = action.payload;
        }
      })
      .addCase(capNhatPhim.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })

      // Xóa phim
      .addCase(xoaPhim.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(xoaPhim.fulfilled, (state, action: PayloadAction<number>) => {
        state.loading = false;
        state.success = true;
        state.movies = state.movies.filter((movie) => movie.maPhim !== action.payload);
      })
      .addCase(xoaPhim.rejected, (state, action) => {
        state.loading = false;
        const errorPayload = action.payload as { message?: string } | string;
        state.error = typeof errorPayload === 'string'
          ? errorPayload
          : (errorPayload?.message || "Lỗi khi xóa phim");
      });
  },
});

export const { clearError, clearSuccess, clearSelectedMovie } = quanLyPhimSlice.actions;
export default quanLyPhimSlice.reducer;
