import { useEffect } from 'react';
import { Box, Container, Typography, Button, Skeleton, Paper } from '@mui/material';
import { ArrowForward, LocalMovies } from '@mui/icons-material';
import { Link } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '@/hooks/useRedux';
import { layDanhSachBanner, layDanhSachPhim } from '@/store/quanLyPhim.slice';
import HeroBanner from '@/components/HeroBanner';
import MovieCarousel from '@/components/MovieCarousel';
import MovieGrid from '@/components/MovieGrid';
import Footer from '@/components/Footer';
import Navbar from '@/components/Navbar';

export default function Home() {
  const dispatch = useAppDispatch();
  const { banners: _banners, movies, loading } = useAppSelector(state => state.quanLyPhim);

  useEffect(() => {
    dispatch(layDanhSachBanner());
    dispatch(layDanhSachPhim('GP01'));
  }, [dispatch]);

  // Separate movies by status
  const nowShowingMovies = movies.filter(movie => movie.dangChieu);
  const comingSoonMovies = movies.filter(movie => movie.sapChieu);
  const topRatedMovies = [...movies].sort((a, b) => (b.danhGia || 0) - (a.danhGia || 0)).slice(0, 10);
  const featuredMovies = movies.slice(0, 5);

  return (
    <Box className="min-h-screen bg-background">
      <Navbar />

      {/* Hero Banner Section */}
      {loading ? (
        <Skeleton variant="rectangular" height="85vh" className="bg-secondary" />
      ) : (
        <HeroBanner movies={featuredMovies} />
      )}

      {/* Top 10 Movies Section */}
      <Box className="relative -mt-16 z-10">
        <MovieCarousel
          title="🔥 Top 10 Phim Được Đánh Giá Cao"
          movies={topRatedMovies}
          loading={loading}
          showRank
        />
      </Box>

      {/* Now Showing Section */}
      <Box className="bg-linear-to-b from-background to-secondary/20">
        <MovieCarousel
          title="🎬 Phim Đang Chiếu"
          movies={nowShowingMovies}
          loading={loading}
        />
      </Box>

      {/* Coming Soon Section */}
      <Box className="py-4">
        <MovieCarousel
          title="⏰ Phim Sắp Chiếu"
          movies={comingSoonMovies}
          loading={loading}
        />
      </Box>

      {/* Promotions Section */}
      <Container maxWidth="xl" className="py-12">
        <Typography variant="h5" className="text-white font-semibold mb-6">
          🎁 Ưu đãi đặc biệt
        </Typography>
        <Box className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[
            {
              title: 'Giảm 50% ngày thứ 2',
              description: 'Đặt vé vào thứ 2 hàng tuần để nhận ưu đãi giảm 50%',
              gradient: 'from-purple-600 to-pink-600',
            },
            {
              title: 'Combo Popcorn',
              description: 'Mua combo bắp nước giảm 30% khi đặt vé online',
              gradient: 'from-orange-500 to-red-600',
            },
            {
              title: 'Thành viên VIP',
              description: 'Tích điểm đổi vé xem phim miễn phí',
              gradient: 'from-blue-500 to-cyan-500',
            },
          ].map((promo, index) => (
            <Paper
              key={index}
              className={`p-6 bg-linear-to-br ${promo.gradient} rounded-xl cursor-pointer transform hover:scale-105 transition-transform`}
            >
              <Typography variant="h6" className="text-white font-bold mb-2">
                {promo.title}
              </Typography>
              <Typography variant="body2" className="text-white/80 mb-4">
                {promo.description}
              </Typography>
              <Button
                variant="contained"
                size="small"
                className="bg-white/20 hover:bg-white/30"
              >
                Xem thêm
              </Button>
            </Paper>
          ))}
        </Box>
      </Container>

      {/* All Movies Section */}
      <Container maxWidth="xl">
        <Box className="flex items-center justify-between mb-4">
          <Box className="flex items-center gap-3">
            <LocalMovies className="text-primary text-3xl" />
            <Typography variant="h5" className="text-white font-semibold">
              Tất Cả Phim
            </Typography>
          </Box>
          <Button
            component={Link}
            to="/movies"
            endIcon={<ArrowForward />}
            className="text-primary hover:text-white"
          >
            Xem tất cả
          </Button>
        </Box>
        <MovieGrid movies={movies} loading={loading} showFilters />
      </Container>

      {/* Cinema Systems Section */}
      <Container maxWidth="xl" className="py-16">
        <Typography variant="h5" className="text-white font-semibold mb-8 text-center">
          Hệ Thống Rạp Đối Tác
        </Typography>
        <Box className="flex flex-wrap justify-center items-center gap-8 opacity-70 hover:opacity-100 transition-opacity">
          {['BHD Star', 'CGV', 'Galaxy', 'Lotte', 'MegaGS', 'CineStar'].map((cinema) => (
            <Box
              key={cinema}
              className="bg-secondary-light px-8 py-4 rounded-lg cursor-pointer hover:bg-primary/20 transition-colors"
            >
              <Typography variant="h6" className="text-white font-bold">
                {cinema}
              </Typography>
            </Box>
          ))}
        </Box>
      </Container>

      {/* Footer */}
      <Footer />
    </Box>
  );
}