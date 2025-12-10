import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import api from "@/services/api";
import { Movie, MovieDetailWithSchedule } from "@types/index";

interface MovieDetail {
  detail: Movie;
  schedule: MovieDetailWithSchedule | null;
}

interface DetailMovieState {
  loading: boolean;
  data: MovieDetail | null;
  error: string | null;
}

const initialState: DetailMovieState = {
  loading: false,
  data: null,
  error: null,
};

export const fetchDetailMovie = createAsyncThunk<MovieDetail, string, { rejectValue: string }>(
  "detailMovie/fetchDetailMovie",
  async (id: string, { rejectWithValue }) => {
    try {
      const [resultDetail, resultSchedule] = await Promise.all([
        api.get<{ content: Movie }>(`QuanLyPhim/LayThongTinPhim?MaPhim=${id}`),
        api.get<{ content: MovieDetailWithSchedule }>(`QuanLyRap/LayThongTinLichChieuPhim?MaPhim=${id}`),
      ]);

      const result: MovieDetail = {
        detail: resultDetail.data.content,
        schedule: resultSchedule.data.content,
      };

      return result;
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'An error occurred';
      return rejectWithValue(message);
    }
  }
);

const detailMovieSlice = createSlice({
  name: "detailMovieSlice",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder.addCase(fetchDetailMovie.pending, (state) => {
      state.loading = true;
    });
    builder.addCase(fetchDetailMovie.fulfilled, (state, action) => {
      state.loading = false;
      state.data = action.payload;
    });
    builder.addCase(fetchDetailMovie.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload;
    });
  },
});

export default detailMovieSlice.reducer;
