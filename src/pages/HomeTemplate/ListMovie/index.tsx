import React, { useEffect, useState } from "react";
import {
  Box,
  Container,
  Typography,
  Tabs,
  Tab,
  TextField,
  InputAdornment,
  Pagination,
  Skeleton,
  Grid
} from "@mui/material";
import { Search, LocalMovies, Movie as MovieIcon, Upcoming } from "@mui/icons-material";
import { useAppDispatch, useAppSelector } from "@/hooks/useRedux";
import { layDanhSachPhim, layDanhSachPhimPhanTrang } from "@/store/quanLyPhim.slice";
import MovieCard from "@/components/MovieCard";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

type FilterType = 'all' | 'dangChieu' | 'sapChieu';

export default function ListMovie() {
  const dispatch = useAppDispatch();
  const { movies, moviesPagination: _moviesPagination, loading } = useAppSelector(state => state.quanLyPhim);

  const [filter, setFilter] = useState<FilterType>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [page, setPage] = useState(1);
  const itemsPerPage = 12;

  useEffect(() => {
    dispatch(layDanhSachPhim('GP01'));
    dispatch(layDanhSachPhimPhanTrang({ maNhom: 'GP01', soTrang: 1, soPhanTuTrenTrang: 100 }));
  }, [dispatch]);

  // Filter movies
  const filteredMovies = movies.filter(movie => {
    const matchesFilter = filter === 'all' ||
      (filter === 'dangChieu' && movie.dangChieu) ||
      (filter === 'sapChieu' && movie.sapChieu);

    const matchesSearch = movie.tenPhim.toLowerCase().includes(searchTerm.toLowerCase());

    return matchesFilter && matchesSearch;
  });

  // Paginate
  const totalPages = Math.ceil(filteredMovies.length / itemsPerPage);
  const paginatedMovies = filteredMovies.slice((page - 1) * itemsPerPage, page * itemsPerPage);

  const handleFilterChange = (_: React.SyntheticEvent, newValue: FilterType) => {
    setFilter(newValue);
    setPage(1);
  };

  return (
    <Box className="min-h-screen bg-background">
      <Navbar />

      {/* Hero Section */}
      <Box
        className="relative h-[30vh] flex items-center justify-center"
        sx={{
          background: 'linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f0f23 100%)'
        }}
      >
        <Box className="text-center">
          <LocalMovies className="text-primary text-5xl mb-2" />
          <Typography variant="h3" className="text-white font-bold">
            Danh Sách Phim
          </Typography>
          <Typography variant="body1" className="text-gray-400 mt-2">
            Khám phá {movies.length}+ bộ phim hấp dẫn
          </Typography>
        </Box>
      </Box>

      <Container maxWidth="xl" className="py-8">
        {/* Filters Section */}
        <Box className="bg-secondary rounded-xl p-4 mb-8 border border-gray-700">
          <Box className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            {/* Filter Tabs */}
            <Tabs
              value={filter}
              onChange={handleFilterChange}
              sx={{
                '& .MuiTab-root': {
                  color: 'gray',
                  minHeight: 48,
                },
                '& .Mui-selected': { color: '#e50914' },
                '& .MuiTabs-indicator': { backgroundColor: '#e50914' },
              }}
            >
              <Tab
                icon={<LocalMovies fontSize="small" />}
                iconPosition="start"
                label="Tất cả"
                value="all"
              />
              <Tab
                icon={<MovieIcon fontSize="small" />}
                iconPosition="start"
                label="Đang chiếu"
                value="dangChieu"
              />
              <Tab
                icon={<Upcoming fontSize="small" />}
                iconPosition="start"
                label="Sắp chiếu"
                value="sapChieu"
              />
            </Tabs>

            {/* Search */}
            <TextField
              placeholder="Tìm kiếm phim..."
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setPage(1);
              }}
              size="small"
              className="w-full md:w-72"
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <Search className="text-gray-400" />
                  </InputAdornment>
                ),
              }}
            />
          </Box>
        </Box>

        {/* Results Count */}
        <Box className="mb-4">
          <Typography variant="body2" className="text-gray-400">
            Hiển thị {paginatedMovies.length} / {filteredMovies.length} phim
          </Typography>
        </Box>

        {/* Movies Grid */}
        {loading ? (
          <Grid container spacing={3}>
            {[...Array(12)].map((_, index) => (
              <Grid key={index} size={{ xs: 6, sm: 4, md: 3, lg: 2.4, xl: 2 }}>
                <Skeleton variant="rectangular" height={300} className="bg-secondary rounded-lg" />
                <Skeleton variant="text" width="80%" className="bg-secondary mt-2" />
                <Skeleton variant="text" width="60%" className="bg-secondary" />
              </Grid>
            ))}
          </Grid>
        ) : paginatedMovies.length > 0 ? (
          <>
            <Grid container spacing={3}>
              {paginatedMovies.map((movie) => (
                <Grid key={movie.maPhim} size={{ xs: 6, sm: 4, md: 3, lg: 2.4, xl: 2 }}>
                  <MovieCard movie={movie} />
                </Grid>
              ))}
            </Grid>

            {/* Pagination */}
            {totalPages > 1 && (
              <Box className="flex justify-center mt-8">
                <Pagination
                  count={totalPages}
                  page={page}
                  onChange={(_, value) => setPage(value)}
                  color="primary"
                  size="large"
                  sx={{
                    '& .MuiPaginationItem-root': {
                      color: 'white',
                    },
                    '& .Mui-selected': {
                      backgroundColor: '#e50914 !important',
                    },
                  }}
                />
              </Box>
            )}
          </>
        ) : (
          <Box className="text-center py-20">
            <LocalMovies className="text-gray-600 text-6xl mb-4" />
            <Typography variant="h6" className="text-gray-400">
              Không tìm thấy phim nào
            </Typography>
            <Typography variant="body2" className="text-gray-500 mt-2">
              Thử thay đổi bộ lọc hoặc từ khóa tìm kiếm
            </Typography>
          </Box>
        )}
      </Container>

      <Footer />
    </Box>
  );
}
