import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import api from "@/services/api";

const initialState = {
  loading: false,
  data: null,
  error: null,
};

export const fetchDetailMovie = createAsyncThunk(
  "detailMovie/fetchDetailMovie",
  async (id, { rejectWithValue }) => {
    try {
      // const result = await api.get(`QuanLyPhim/LayThongTinPhim?MaPhim=${id}`); //5

      // call api LayThongTinLichChieuPhim?MaPhim=id
      // const schedule = await api.get(
      //   `QuanLyRap/LayThongTinLichChieuPhim?MaPhim=${id}`
      // ); //5s
      // console.log("schedule", schedule.data.content);

      const [resultDetail, resultSchedule] = await Promise.all([
        api.get(`QuanLyPhim/LayThongTinPhim?MaPhim=${id}`),
        api.get(`QuanLyRap/LayThongTinLichChieuPhim?MaPhim=${id}`),
      ]);

      const result = {
        detail: resultDetail.data.content,
        schedule: resultSchedule.data.content,
      };

      return result;
    } catch (error) {
      return rejectWithValue(error);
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
