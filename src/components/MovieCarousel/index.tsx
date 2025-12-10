import { useRef } from 'react';
import { Box, Typography, IconButton, Skeleton } from '@mui/material';
import { ChevronLeft, ChevronRight } from '@mui/icons-material';
import MovieCard from '../MovieCard';
import { Movie } from '@/types';

interface MovieCarouselProps {
  title: string;
  movies: Movie[];
  loading?: boolean;
  showRank?: boolean;
}

export default function MovieCarousel({ title, movies, loading = false, showRank = false }: MovieCarouselProps) {
  const scrollRef = useRef<HTMLDivElement>(null);

  const scroll = (direction: 'left' | 'right') => {
    if (scrollRef.current) {
      const scrollAmount = direction === 'left' ? -400 : 400;
      scrollRef.current.scrollBy({ left: scrollAmount, behavior: 'smooth' });
    }
  };

  if (loading) {
    return (
      <Box className="py-6">
        <Typography variant="h5" className="text-white font-semibold mb-4 px-4">
          {title}
        </Typography>
        <Box className="flex gap-4 px-4 overflow-hidden">
          {[...Array(6)].map((_, index) => (
            <Box key={index} className="flex-shrink-0 w-[200px]">
              <Skeleton
                variant="rectangular"
                width={200}
                height={300}
                className="bg-secondary-light rounded-lg"
              />
              <Skeleton width="80%" className="bg-secondary-light mt-2" />
              <Skeleton width="60%" className="bg-secondary-light" />
            </Box>
          ))}
        </Box>
      </Box>
    );
  }

  if (!movies.length) return null;

  return (
    <Box className="py-6 relative group">
      {/* Title */}
      <Typography
        variant="h5"
        className="text-white font-semibold mb-4 px-4 md:px-8"
      >
        {title}
      </Typography>

      {/* Carousel Container */}
      <Box className="relative">
        {/* Left Arrow */}
        <IconButton
          onClick={() => scroll('left')}
          className="absolute left-0 top-1/2 -translate-y-1/2 z-10 bg-black/70 hover:bg-primary text-white w-10 h-20 rounded-none rounded-r opacity-0 group-hover:opacity-100 transition-opacity"
        >
          <ChevronLeft fontSize="large" />
        </IconButton>

        {/* Movies Row */}
        <Box
          ref={scrollRef}
          className="flex gap-4 overflow-x-auto px-4 md:px-8 pb-4 scrollbar-hide"
          sx={{
            scrollbarWidth: 'none',
            '&::-webkit-scrollbar': { display: 'none' }
          }}
        >
          {movies.map((movie, index) => (
            <Box key={movie.maPhim} className="flex-shrink-0 relative">
              {/* Ranking Number */}
              {showRank && (
                <Typography
                  className="absolute -left-4 bottom-0 text-[120px] font-black leading-none opacity-50"
                  sx={{
                    WebkitTextStroke: '2px #fff',
                    color: 'transparent',
                    fontFamily: 'Bebas Neue, sans-serif',
                    zIndex: 0
                  }}
                >
                  {index + 1}
                </Typography>
              )}
              <Box className={showRank ? 'relative z-10 ml-8' : ''}>
                <MovieCard movie={movie} />
              </Box>
            </Box>
          ))}
        </Box>

        {/* Right Arrow */}
        <IconButton
          onClick={() => scroll('right')}
          className="absolute right-0 top-1/2 -translate-y-1/2 z-10 bg-black/70 hover:bg-primary text-white w-10 h-20 rounded-none rounded-l opacity-0 group-hover:opacity-100 transition-opacity"
        >
          <ChevronRight fontSize="large" />
        </IconButton>
      </Box>
    </Box>
  );
}
