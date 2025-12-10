import { Card, CardMedia, CardContent, Typography, Chip, Box, Rating, IconButton } from '@mui/material';
import { PlayArrow, Add, ThumbUp, ExpandMore } from '@mui/icons-material';
import { Link } from 'react-router-dom';
import { Movie } from '@/types';

interface MovieCardProps {
  movie: Movie;
  variant?: 'default' | 'horizontal' | 'featured';
}

export default function MovieCard({ movie, variant = 'default' }: MovieCardProps) {
  if (variant === 'horizontal') {
    return (
      <Card className="flex flex-row bg-secondary-light hover:bg-secondary transition-all duration-300 cursor-pointer group">
        <CardMedia
          component="img"
          sx={{ width: 150, height: 200, objectFit: 'cover' }}
          image={movie.hinhAnh}
          alt={movie.tenPhim}
        />
        <Box className="flex flex-col flex-1 p-4">
          <Typography variant="h6" className="text-white font-bold line-clamp-1">
            {movie.tenPhim}
          </Typography>
          <Box className="flex items-center gap-2 my-2">
            {movie.hot && (
              <Chip label="HOT" size="small" color="error" />
            )}
            {movie.dangChieu && (
              <Chip label="Đang chiếu" size="small" color="success" />
            )}
            {movie.sapChieu && (
              <Chip label="Sắp chiếu" size="small" color="warning" />
            )}
          </Box>
          <Typography variant="body2" className="text-gray-400 line-clamp-2">
            {movie.moTa}
          </Typography>
          {movie.danhGia && (
            <Box className="flex items-center gap-2 mt-auto">
              <Rating value={movie.danhGia / 2} precision={0.5} readOnly size="small" />
              <Typography variant="body2" className="text-yellow-500">
                {movie.danhGia}/10
              </Typography>
            </Box>
          )}
        </Box>
      </Card>
    );
  }

  if (variant === 'featured') {
    return (
      <Card className="relative overflow-hidden group cursor-pointer" sx={{ height: 500 }}>
        <CardMedia
          component="img"
          sx={{ height: '100%', objectFit: 'cover' }}
          image={movie.hinhAnh}
          alt={movie.tenPhim}
        />
        <Box className="absolute inset-0 bg-linear-to-t from-black via-transparent to-transparent" />
        <Box className="absolute bottom-0 left-0 right-0 p-6">
          <Typography variant="h3" className="text-white font-bold mb-2">
            {movie.tenPhim}
          </Typography>
          <Box className="flex items-center gap-3 mb-4">
            {movie.danhGia && (
              <Chip
                label={`⭐ ${movie.danhGia}/10`}
                color="warning"
                size="small"
              />
            )}
            {movie.hot && <Chip label="🔥 HOT" color="error" size="small" />}
          </Box>
          <Typography variant="body1" className="text-gray-300 line-clamp-3 mb-4">
            {movie.moTa}
          </Typography>
          <Box className="flex gap-3">
            <Link to={`/movie/${movie.maPhim}`}>
              <IconButton
                className="bg-white hover:bg-gray-200 text-black"
                size="large"
              >
                <PlayArrow />
              </IconButton>
            </Link>
            <IconButton className="bg-gray-600/50 hover:bg-gray-600 text-white border border-gray-500">
              <Add />
            </IconButton>
            <IconButton className="bg-gray-600/50 hover:bg-gray-600 text-white border border-gray-500">
              <ThumbUp />
            </IconButton>
          </Box>
        </Box>
      </Card>
    );
  }

  // Default variant
  return (
    <Link to={`/movie/${movie.maPhim}`} className="block h-full">
      <Card className="relative overflow-hidden group cursor-pointer h-full flex flex-col">
        <Box className="relative aspect-2/3 overflow-hidden shrink-0">
          <CardMedia
            component="img"
            sx={{ height: '100%', objectFit: 'cover' }}
            image={movie.hinhAnh}
            alt={movie.tenPhim}
            className="transition-transform duration-500 group-hover:scale-110"
          />
          {/* Overlay on hover */}
          <Box className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-4">
            <Box className="flex gap-2 mb-3">
              <IconButton size="small" className="bg-white text-black hover:bg-gray-200">
                <PlayArrow />
              </IconButton>
              <IconButton size="small" className="border border-white text-white hover:bg-white/20">
                <Add />
              </IconButton>
              <IconButton size="small" className="border border-white text-white hover:bg-white/20">
                <ThumbUp />
              </IconButton>
              <IconButton size="small" className="border border-white text-white hover:bg-white/20 ml-auto">
                <ExpandMore />
              </IconButton>
            </Box>
            <Typography variant="body2" className="text-gray-300 line-clamp-3">
              {movie.moTa}
            </Typography>
          </Box>

          {/* Badges */}
          <Box className="absolute top-2 left-2 flex flex-col gap-1">
            {movie.hot && (
              <Chip label="HOT" size="small" color="error" className="font-bold" />
            )}
            {movie.dangChieu && (
              <Chip label="Đang chiếu" size="small" color="success" />
            )}
          </Box>

          {/* Rating badge */}
          {movie.danhGia && (
            <Box className="absolute top-2 right-2 bg-black/70 rounded px-2 py-1">
              <Typography variant="body2" className="text-yellow-500 font-bold">
                ⭐ {movie.danhGia}
              </Typography>
            </Box>
          )}
        </Box>

        <CardContent className="bg-secondary-light p-3 flex-1 flex flex-col">
          <Typography variant="subtitle1" className="text-white font-semibold line-clamp-2 flex-1">
            {movie.tenPhim}
          </Typography>
          {movie.ngayKhoiChieu && (
            <Typography variant="caption" className="text-gray-400 mt-1">
              {new Date(movie.ngayKhoiChieu).toLocaleDateString('vi-VN')}
            </Typography>
          )}
        </CardContent>
      </Card>
    </Link>
  );
}
