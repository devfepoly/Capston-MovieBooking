import { useState, useEffect } from 'react';
import { Box, Typography, Button, IconButton, Chip } from '@mui/material';
import { PlayArrow, Add, Info, NavigateBefore, NavigateNext } from '@mui/icons-material';
import { Link } from 'react-router-dom';
import { Movie } from '@/types';

interface HeroBannerProps {
  movies: Movie[];
  autoPlay?: boolean;
  interval?: number;
}

export default function HeroBanner({ movies, autoPlay = true, interval = 5000 }: HeroBannerProps) {
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    if (!autoPlay || movies.length <= 1) return;

    const timer = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % movies.length);
    }, interval);

    return () => clearInterval(timer);
  }, [autoPlay, interval, movies.length]);

  if (!movies.length) return null;

  const currentMovie = movies[currentIndex];

  const handlePrev = () => {
    setCurrentIndex((prev) => (prev - 1 + movies.length) % movies.length);
  };

  const handleNext = () => {
    setCurrentIndex((prev) => (prev + 1) % movies.length);
  };

  return (
    <Box className="relative w-full h-[70vh] md:h-[85vh] overflow-hidden">
      {/* Background Image */}
      <Box
        className="absolute inset-0 bg-cover bg-center transition-all duration-700"
        sx={{
          backgroundImage: `url(${currentMovie.hinhAnh})`,
          transform: 'scale(1.1)',
        }}
      />

      {/* Gradient Overlays */}
      <Box className="absolute inset-0 bg-gradient-to-r from-black via-black/70 to-transparent" />
      <Box className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-transparent" />

      {/* Content */}
      <Box className="relative h-full container mx-auto px-4 flex items-center">
        <Box className="max-w-2xl space-y-4 md:space-y-6">
          {/* Movie Status Badge */}
          {currentMovie.dangChieu && (
            <Chip
              label="Đang chiếu"
              color="primary"
              size="small"
              className="animate-pulse"
            />
          )}
          {currentMovie.sapChieu && (
            <Chip
              label="Sắp chiếu"
              color="warning"
              size="small"
            />
          )}

          {/* Title */}
          <Typography
            variant="h2"
            component="h1"
            className="text-white font-bold text-3xl md:text-5xl lg:text-6xl leading-tight"
            sx={{ textShadow: '2px 2px 8px rgba(0,0,0,0.8)' }}
          >
            {currentMovie.tenPhim}
          </Typography>

          {/* Movie Info */}
          <Box className="flex items-center gap-4 text-gray-300">
            {currentMovie.danhGia && (
              <Box className="flex items-center gap-1">
                <Box
                  className="w-8 h-8 rounded flex items-center justify-center font-bold"
                  sx={{
                    backgroundColor: currentMovie.danhGia >= 8 ? '#46d369' : currentMovie.danhGia >= 6 ? '#f9a825' : '#e50914'
                  }}
                >
                  {currentMovie.danhGia}
                </Box>
                <Typography variant="body2">/10</Typography>
              </Box>
            )}
            {currentMovie.ngayKhoiChieu && (
              <Typography variant="body2">
                {new Date(currentMovie.ngayKhoiChieu).toLocaleDateString('vi-VN')}
              </Typography>
            )}
          </Box>

          {/* Description */}
          <Typography
            variant="body1"
            className="text-gray-300 line-clamp-3 md:line-clamp-4"
            sx={{ textShadow: '1px 1px 4px rgba(0,0,0,0.8)' }}
          >
            {currentMovie.moTa || 'Khám phá bộ phim hấp dẫn này tại rạp chiếu phim gần bạn!'}
          </Typography>

          {/* Action Buttons */}
          <Box className="flex gap-3 pt-2">
            {currentMovie.trailer && (
              <Button
                variant="contained"
                size="large"
                startIcon={<PlayArrow />}
                className="bg-white text-black hover:bg-gray-200 font-semibold px-6"
                onClick={() => window.open(currentMovie.trailer, '_blank')}
              >
                Xem Trailer
              </Button>
            )}
            <Button
              component={Link}
              to={`/movie/${currentMovie.maPhim}`}
              variant="contained"
              size="large"
              startIcon={<Info />}
              className="bg-gray-600/80 hover:bg-gray-500 font-semibold px-6"
            >
              Chi tiết
            </Button>
            <IconButton className="bg-secondary/50 hover:bg-secondary border border-gray-600 text-white">
              <Add />
            </IconButton>
          </Box>
        </Box>
      </Box>

      {/* Navigation Arrows */}
      {movies.length > 1 && (
        <>
          <IconButton
            onClick={handlePrev}
            className="absolute left-4 top-1/2 -translate-y-1/2 bg-black/50 hover:bg-primary text-white w-12 h-12"
          >
            <NavigateBefore fontSize="large" />
          </IconButton>
          <IconButton
            onClick={handleNext}
            className="absolute right-4 top-1/2 -translate-y-1/2 bg-black/50 hover:bg-primary text-white w-12 h-12"
          >
            <NavigateNext fontSize="large" />
          </IconButton>
        </>
      )}

      {/* Dots Indicator */}
      {movies.length > 1 && (
        <Box className="absolute bottom-8 left-1/2 -translate-x-1/2 flex gap-2">
          {movies.map((_, index) => (
            <Box
              key={index}
              onClick={() => setCurrentIndex(index)}
              className={`w-3 h-3 rounded-full cursor-pointer transition-all ${index === currentIndex
                ? 'bg-primary w-8'
                : 'bg-white/50 hover:bg-white/70'
                }`}
            />
          ))}
        </Box>
      )}
    </Box>
  );
}
