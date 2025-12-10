import { Box, Grid, Typography, Tabs, Tab, Skeleton } from '@mui/material';
import { useState } from 'react';
import MovieCard from '../MovieCard';
import { Movie } from '@/types';

interface MovieGridProps {
  title?: string;
  movies: Movie[];
  loading?: boolean;
  showFilters?: boolean;
  columns?: { xs: number; sm: number; md: number; lg: number; xl: number };
}

type FilterType = 'all' | 'dangChieu' | 'sapChieu';

export default function MovieGrid({
  title,
  movies,
  loading = false,
  showFilters = true,
  columns = { xs: 2, sm: 3, md: 4, lg: 5, xl: 6 }
}: MovieGridProps) {
  const [filter, setFilter] = useState<FilterType>('all');

  const filteredMovies = movies.filter(movie => {
    if (filter === 'dangChieu') return movie.dangChieu;
    if (filter === 'sapChieu') return movie.sapChieu;
    return true;
  });

  if (loading) {
    return (
      <Box className="py-6">
        {title && (
          <Typography variant="h5" className="text-white font-semibold mb-4">
            {title}
          </Typography>
        )}
        <Grid container spacing={3}>
          {[...Array(12)].map((_, index) => (
            <Grid size={{ xs: 6, sm: 4, md: 3, lg: 2.4, xl: 2 }} key={index}>
              <Skeleton
                variant="rectangular"
                height={300}
                className="bg-secondary-light rounded-lg"
              />
              <Skeleton width="80%" className="bg-secondary-light mt-2" />
              <Skeleton width="60%" className="bg-secondary-light" />
            </Grid>
          ))}
        </Grid>
      </Box>
    );
  }

  return (
    <Box className="py-6">
      {/* Header with title and filters */}
      <Box className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
        {title && (
          <Typography variant="h5" className="text-white font-semibold">
            {title}
          </Typography>
        )}

        {showFilters && (
          <Tabs
            value={filter}
            onChange={(_, value) => setFilter(value)}
            className="bg-secondary rounded-lg"
            sx={{
              minHeight: 40,
              '& .MuiTab-root': {
                minHeight: 40,
                textTransform: 'none',
              }
            }}
          >
            <Tab label="Tất cả" value="all" />
            <Tab label="Đang chiếu" value="dangChieu" />
            <Tab label="Sắp chiếu" value="sapChieu" />
          </Tabs>
        )}
      </Box>

      {/* Movies Grid */}
      {filteredMovies.length > 0 ? (
        <Grid container spacing={3}>
          {filteredMovies.map((movie) => (
            <Grid
              key={movie.maPhim}
              size={{
                xs: 12 / columns.xs,
                sm: 12 / columns.sm,
                md: 12 / columns.md,
                lg: 12 / columns.lg,
                xl: 12 / columns.xl
              }}
            >
              <MovieCard movie={movie} />
            </Grid>
          ))}
        </Grid>
      ) : (
        <Box className="text-center py-16">
          <Typography variant="h6" className="text-gray-400">
            Không có phim nào
          </Typography>
        </Box>
      )}
    </Box>
  );
}
