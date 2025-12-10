import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import api from "@/services/api";
import { Movie } from "@types/index";

interface ListMovieState {
  loading: boolean;
  data: Movie[] | null;
  error: string | null;
}

const initialState: ListMovieState = {
  loading: false,
  data: null,
  error: null,
};

export const fetchListMovie = createAsyncThunk<Movie[], void, { rejectValue: string }>(
  "listMovie/fetchListMovie",
  async (_, { rejectWithValue }) => {
    try {
      const result = await api.get<{ content: Movie[] }>("QuanLyPhim/LayDanhSachPhim?maNhom=GP01");
      return result.data.content;
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'An error occurred';
      return rejectWithValue(message);
    }
  }
);

const listMovieSlice = createSlice({
  name: "listMovieSlice",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder.addCase(fetchListMovie.pending, (state) => {
      state.loading = true;
    });
    builder.addCase(fetchListMovie.fulfilled, (state, action) => {
      state.loading = false;
      state.data = action.payload;
    });
    builder.addCase(fetchListMovie.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload;
    });
  },
});

export default listMovieSlice.reducer;
