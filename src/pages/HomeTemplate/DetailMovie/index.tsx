import { useParams, Link } from "react-router-dom";
import { useEffect, useMemo, useState, ReactNode } from "react";
import {
  Box,
  Container,
  Typography,
  Button,
  Chip,
  Rating,
  Tabs,
  Tab,
  Card,
  CardContent,
  Avatar,
  IconButton,
  Dialog,
  Skeleton,
  Breadcrumbs,
  Stack
} from "@mui/material";
import {
  PlayArrow,
  Star,
  CalendarMonth,
  AccessTime,
  Favorite,
  FavoriteBorder,
  Share,
  Close,
  LocalMovies,
  Theaters,
  Language,
  MovieCreation
} from "@mui/icons-material";
import { useAppDispatch, useAppSelector } from "@/hooks/useRedux";
import { layThongTinPhim } from "@/store/quanLyPhim.slice";
import { layThongTinLichChieuPhim } from "@/store/quanLyRap.slice";
import { LichChieuPhim } from "@/types";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

type TabPanelProps = {
  children?: ReactNode;
  index: number;
  value: number;
};

type CumRapChieu = {
  maCumRap: string;
  tenCumRap: string;
  diaChi: string;
  hinhAnh?: string;
  danhSachPhim?: Array<{
    maPhim: number;
    tenPhim: string;
    lstLichChieuTheoPhim?: LichChieuPhim[];
  }>;
};

type HeThongRapChieu = {
  maHeThongRap: string;
  tenHeThongRap: string;
  biDanh?: string;
  logo: string;
  lstCumRap?: CumRapChieu[];
};

function TabPanel(props: TabPanelProps) {
  const { children, value, index, ...other } = props;
  return (
    <div role="tabpanel" hidden={value !== index} {...other}>
      {value === index && <Box className="py-6">{children}</Box>}
    </div>
  );
}

export default function DetailMovie() {
  const { id } = useParams();
  const dispatch = useAppDispatch();
  const { movieDetail, loading: movieLoading } = useAppSelector(state => state.quanLyPhim);
  const { lichChieuPhim: movieSchedule, loading: scheduleLoading } = useAppSelector(state => state.quanLyRap);
  const loading = movieLoading || scheduleLoading;

  const [tabValue, setTabValue] = useState(0);
  const [trailerOpen, setTrailerOpen] = useState(false);
  const [isFavorite, setIsFavorite] = useState(false);
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [selectedSystem, setSelectedSystem] = useState<string>("all");

  const scheduleSystems = useMemo<HeThongRapChieu[]>(() => {
    if (!movieSchedule) return [];

    // Check if heThongRapChieu exists and is an array
    if (Array.isArray(movieSchedule.heThongRapChieu)) {
      return movieSchedule.heThongRapChieu.map(heThong => ({
        ...heThong,
        lstCumRap: heThong.lstCumRap || []
      })) as unknown as HeThongRapChieu[];
    }

    // If movieSchedule itself is an array (some APIs return the array directly)
    if (Array.isArray(movieSchedule)) {
      return movieSchedule as unknown as HeThongRapChieu[];
    }

    console.warn('Unexpected schedule data structure:', movieSchedule);
    return [];
  }, [movieSchedule]);

  const availableDates = useMemo(() => {
    const dates: string[] = [];
    scheduleSystems.forEach((heThong) => {
      heThong.lstCumRap?.forEach((cumRap) => {
        cumRap.danhSachPhim?.forEach((phim) => {
          phim.lstLichChieuTheoPhim?.forEach((lich) => {
            const key = new Date(lich.ngayChieuGioChieu).toISOString().split("T")[0];
            dates.push(key);
          });
        });
      });
    });
    return Array.from(new Set(dates)).sort();
  }, [scheduleSystems]);

  const effectiveSelectedDate = selectedDate;

  const filteredSystems = useMemo<HeThongRapChieu[]>(() => {
    return scheduleSystems
      .filter((heThong) => selectedSystem === "all" || heThong.maHeThongRap === selectedSystem)
      .map((heThong) => {
        const filteredCumRap = heThong.lstCumRap
          ?.map((cumRap) => {
            // Get all showtimes from danhSachPhim
            const allShowtimes: LichChieuPhim[] = [];
            cumRap.danhSachPhim?.forEach((phim) => {
              phim.lstLichChieuTheoPhim?.forEach((lich) => {
                if (!effectiveSelectedDate) {
                  allShowtimes.push(lich);
                } else {
                  const lichDate = new Date(lich.ngayChieuGioChieu).toISOString().split("T")[0];
                  if (lichDate === effectiveSelectedDate) {
                    allShowtimes.push(lich);
                  }
                }
              });
            });
            return {
              ...cumRap,
              danhSachPhim: cumRap.danhSachPhim?.map(phim => ({
                ...phim,
                lstLichChieuTheoPhim: phim.lstLichChieuTheoPhim?.filter((lich) => {
                  if (!effectiveSelectedDate) return true;
                  const lichDate = new Date(lich.ngayChieuGioChieu).toISOString().split("T")[0];
                  return lichDate === effectiveSelectedDate;
                })
              })).filter(phim => (phim.lstLichChieuTheoPhim?.length || 0) > 0)
            };
          })
          .filter((cum) => (cum.danhSachPhim?.length || 0) > 0) || [];

        return { ...heThong, lstCumRap: filteredCumRap };
      })
      .filter((heThong) => (heThong.lstCumRap?.length || 0) > 0);
  }, [scheduleSystems, selectedSystem, effectiveSelectedDate]);

  const formatDateLabel = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('vi-VN', { weekday: 'short', day: '2-digit', month: '2-digit' });
  };

  useEffect(() => {
    if (id) {
      dispatch(layThongTinPhim(parseInt(id)));
      dispatch(layThongTinLichChieuPhim(parseInt(id)));
    }
  }, [id, dispatch]);

  // Debug effect to log schedule data
  useEffect(() => {
    console.log('Movie Schedule Data:', movieSchedule);
    console.log('Schedule Systems:', scheduleSystems);
    console.log('Filtered Systems:', filteredSystems);
  }, [movieSchedule, scheduleSystems, filteredSystems]);

  // Extract YouTube video ID from trailer URL
  const getYouTubeId = (url: string) => {
    const match = url?.match(/(?:youtu\.be\/|youtube\.com(?:\/embed\/|\/v\/|\/watch\?v=|\/watch\?.+&v=))([\w-]{11})/);
    return match ? match[1] : null;
  };

  if (loading) {
    return (
      <Box className="min-h-screen bg-background">
        <Navbar />
        <Skeleton variant="rectangular" height="70vh" className="bg-secondary" />
        <Container maxWidth="xl" className="py-8">
          <Skeleton variant="text" width="60%" height={60} className="bg-secondary" />
          <Skeleton variant="text" width="40%" height={30} className="bg-secondary" />
        </Container>
      </Box>
    );
  }

  if (!movieDetail) {
    return (
      <Box className="min-h-screen bg-background flex items-center justify-center">
        <Typography variant="h5" className="text-gray-400">Không tìm thấy phim</Typography>
      </Box>
    );
  }

  return (
    <Box className="min-h-screen bg-background">
      <Navbar />

      {/* Hero Section with Backdrop */}
      <Box className="relative min-h-[70vh]">
        {/* Background Image */}
        <Box
          className="absolute inset-0 bg-cover bg-center"
          sx={{
            backgroundImage: `url(${movieDetail.hinhAnh})`,
            filter: 'blur(8px)',
            transform: 'scale(1.1)'
          }}
        />
        <Box
          className="absolute inset-0"
          sx={{
            background: 'linear-gradient(90deg, rgba(0,0,0,0.95) 0%, rgba(0,0,0,0.9) 45%, rgba(0,0,0,0.6) 100%)'
          }}
        />
        <Box
          className="absolute inset-0"
          sx={{
            background: 'linear-gradient(0deg, #0b0b0f 0%, rgba(0,0,0,0.4) 50%, rgba(0,0,0,0) 100%)'
          }}
        />

        {/* Content */}
        <Container maxWidth="xl" className="relative pt-16 pb-8 space-y-6">
          <Breadcrumbs aria-label="breadcrumb" className="text-gray-400">
            <Link to="/" className="hover:text-white">Trang chủ</Link>
            <Link to="/movies" className="hover:text-white">Phim</Link>
            <Typography color="white">{movieDetail.tenPhim}</Typography>
          </Breadcrumbs>

          <Box className="flex flex-col md:flex-row gap-8 items-start">
            {/* Poster */}
            <Box className="shrink-0 w-full md:w-[300px]">
              <Box className="relative rounded-xl overflow-hidden shadow-2xl group">
                <img
                  src={movieDetail.hinhAnh}
                  alt={movieDetail.tenPhim}
                  className="w-full object-cover"
                  style={{ aspectRatio: '2 / 3' }}
                />
                {movieDetail.trailer && (
                  <Box
                    className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center cursor-pointer"
                    onClick={() => setTrailerOpen(true)}
                  >
                    <IconButton className="bg-primary hover:bg-primary/80 text-white w-16 h-16">
                      <PlayArrow fontSize="large" />
                    </IconButton>
                  </Box>
                )}
                {movieDetail.hot && (
                  <Chip
                    label="🔥 HOT"
                    color="error"
                    size="small"
                    className="absolute top-3 left-3"
                  />
                )}
              </Box>
            </Box>

            {/* Movie Info */}
            <Box className="flex-1 text-white">
              {/* Status Badges */}
              <Box className="flex gap-2 mb-4">
                {movieDetail.dangChieu && (
                  <Chip label="Đang chiếu" color="success" size="small" />
                )}
                {movieDetail.sapChieu && (
                  <Chip label="Sắp chiếu" color="warning" size="small" />
                )}
              </Box>

              {/* Title */}
              <Box className="space-y-2 mb-4">
                <Typography variant="h3" className="font-bold leading-tight">
                  {movieDetail.tenPhim}
                </Typography>
                <Typography variant="subtitle1" className="text-gray-400">
                  {movieDetail.biDanh || "Tựa nguyên bản đang cập nhật"}
                </Typography>
              </Box>

              {/* Rating & Info Row */}
              <Stack direction="row" flexWrap="wrap" gap={2} className="mb-4">
                {movieDetail.danhGia && (
                  <Chip
                    icon={<Star className="text-yellow-400" />}
                    label={`IMDb ${movieDetail.danhGia}/10`}
                    className="bg-yellow-500/20 text-yellow-300"
                  />
                )}
                <Chip label="Phân loại: P" className="bg-white/10 text-white" />
                <Chip label="Định dạng: 2D" className="bg-white/10 text-white" />
                <Chip label="Ngôn ngữ: Phụ đề" className="bg-white/10 text-white" />
                {movieDetail.ngayKhoiChieu && (
                  <Chip
                    icon={<CalendarMonth fontSize="small" />}
                    label={`Khởi chiếu ${new Date(movieDetail.ngayKhoiChieu).toLocaleDateString('vi-VN')}`}
                    className="bg-white/10 text-white"
                  />
                )}
              </Stack>

              <Box className="flex flex-wrap items-center gap-4 mb-4">
                <Box className="flex items-center gap-2 bg-yellow-500/20 px-4 py-2 rounded-lg">
                  <Star className="text-yellow-400" />
                  <Typography variant="h5" className="font-bold text-yellow-400">
                    {movieDetail.danhGia || "--"}
                  </Typography>
                  <Typography className="text-gray-400">/10</Typography>
                </Box>
                <Box className="flex items-center gap-3 text-gray-300">
                  <AccessTime fontSize="small" />
                  <Typography>Thời lượng: đang cập nhật</Typography>
                  <Language fontSize="small" />
                  <Typography>Phụ đề / Lồng tiếng</Typography>
                  <MovieCreation fontSize="small" />
                  <Typography>Định dạng: 2D</Typography>
                </Box>
              </Box>

              {/* Description */}
              <Typography variant="body1" className="text-gray-300 leading-relaxed mb-6 max-w-3xl">
                {movieDetail.moTa || 'Chưa có mô tả cho bộ phim này.'}
              </Typography>

              {/* Action Buttons */}
              <Box className="flex flex-wrap gap-3">
                {movieDetail.trailer && (
                  <Button
                    variant="contained"
                    size="large"
                    startIcon={<PlayArrow />}
                    onClick={() => setTrailerOpen(true)}
                    className="bg-primary hover:bg-primary/80"
                  >
                    Xem Trailer
                  </Button>
                )}
                <Button
                  component={Link}
                  to={`#schedule`}
                  variant="contained"
                  size="large"
                  startIcon={<LocalMovies />}
                  className="bg-white/20 hover:bg-white/30"
                  onClick={() => setTabValue(0)}
                >
                  Đặt Vé Ngay
                </Button>
                <IconButton
                  onClick={() => setIsFavorite(!isFavorite)}
                  className="border border-gray-600 text-white hover:border-primary hover:text-primary"
                >
                  {isFavorite ? <Favorite className="text-primary" /> : <FavoriteBorder />}
                </IconButton>
                <IconButton className="border border-gray-600 text-white hover:border-primary hover:text-primary">
                  <Share />
                </IconButton>
              </Box>
            </Box>
          </Box>
        </Container>
      </Box>

      {/* Tabs Section */}
      <Container maxWidth="xl" className="py-8" id="schedule">
        <Tabs
          value={tabValue}
          onChange={(_, newValue) => setTabValue(newValue)}
          className="mb-4 border-b border-gray-700"
          sx={{
            '& .MuiTab-root': {
              color: 'gray',
              fontSize: '1rem',
            },
            '& .Mui-selected': {
              color: '#e50914',
            },
            '& .MuiTabs-indicator': {
              backgroundColor: '#e50914',
            }
          }}
        >
          <Tab icon={<Theaters />} iconPosition="start" label="Lịch Chiếu" />
          <Tab icon={<Star />} iconPosition="start" label="Đánh Giá" />
        </Tabs>

        {/* Schedule Tab */}
        <TabPanel value={tabValue} index={0}>
          {filteredSystems.length > 0 ? (
            <Box className="space-y-6">
              {/* Date Filter Section */}
              <Box
                className="rounded-2xl p-6 border border-gray-700/50 shadow-lg"
                sx={{
                  background: 'linear-gradient(135deg, rgba(23, 25, 35, 0.6) 0%, rgba(23, 25, 35, 0.4) 100%)',
                }}
              >
                <Box className="flex items-center gap-3 mb-5">
                  <Box className="w-10 h-10 rounded-lg bg-primary/20 flex items-center justify-center">
                    <CalendarMonth className="text-primary" sx={{ fontSize: 24 }} />
                  </Box>
                  <Typography variant="h6" className="text-white font-bold" sx={{ fontSize: '1.125rem' }}>
                    Chọn Ngày Chiếu
                  </Typography>
                </Box>
                <Box className="flex flex-wrap gap-3">
                  {availableDates.map((date) => {
                    const isSelected = effectiveSelectedDate === date;
                    return (
                      <Button
                        key={date}
                        variant={isSelected ? "contained" : "outlined"}
                        onClick={() => setSelectedDate(date)}
                        className="min-w-[130px]"
                        sx={{
                          height: '52px',
                          borderRadius: '12px',
                          borderWidth: '2px',
                          borderColor: isSelected ? 'transparent' : '#4b5563',
                          backgroundColor: isSelected ? '#e50914' : 'rgba(255, 255, 255, 0.03)',
                          color: isSelected ? '#fff' : '#d1d5db',
                          fontSize: '0.9375rem',
                          fontWeight: 600,
                          textTransform: 'none',
                          transition: 'all 0.2s ease',
                          '&:hover': {
                            borderColor: isSelected ? 'transparent' : '#e50914',
                            backgroundColor: isSelected ? '#c5070e' : 'rgba(229, 9, 20, 0.12)',
                            color: isSelected ? '#fff' : '#e50914',
                            transform: 'translateY(-2px)',
                            boxShadow: '0 4px 12px rgba(229, 9, 20, 0.25)',
                          },
                        }}
                      >
                        {formatDateLabel(date)}
                      </Button>
                    );
                  })}
                </Box>
              </Box>

              {/* Cinema System Filter Section */}
              <Box
                className="rounded-2xl p-6 border border-gray-700/50 shadow-lg"
                sx={{
                  background: 'linear-gradient(135deg, rgba(23, 25, 35, 0.6) 0%, rgba(23, 25, 35, 0.4) 100%)',
                }}
              >
                <Box className="flex items-center gap-3 mb-5">
                  <Box className="w-10 h-10 rounded-lg bg-primary/20 flex items-center justify-center">
                    <Theaters className="text-primary" sx={{ fontSize: 24 }} />
                  </Box>
                  <Typography variant="h6" className="text-white font-bold" sx={{ fontSize: '1.125rem' }}>
                    Chọn Hệ Thống Rạp
                  </Typography>
                </Box>
                <Box className="flex flex-wrap gap-3">
                  <Chip
                    label="Tất cả hệ thống"
                    onClick={() => setSelectedSystem("all")}
                    variant={selectedSystem === "all" ? "filled" : "outlined"}
                    sx={{
                      height: '52px',
                      borderRadius: '12px',
                      borderWidth: '2px',
                      borderColor: selectedSystem === "all" ? 'transparent' : '#4b5563',
                      backgroundColor: selectedSystem === "all" ? '#e50914' : 'rgba(255, 255, 255, 0.03)',
                      color: selectedSystem === "all" ? '#fff' : '#d1d5db',
                      fontSize: '0.9375rem',
                      fontWeight: 600,
                      cursor: 'pointer',
                      transition: 'all 0.2s ease',
                      '&:hover': {
                        borderColor: selectedSystem === "all" ? 'transparent' : '#e50914',
                        backgroundColor: selectedSystem === "all" ? '#c5070e' : 'rgba(229, 9, 20, 0.12)',
                        color: selectedSystem === "all" ? '#fff' : '#e50914',
                        transform: 'translateY(-2px)',
                        boxShadow: '0 4px 12px rgba(229, 9, 20, 0.25)',
                      },
                      '& .MuiChip-label': {
                        padding: '0 16px',
                      },
                    }}
                  />
                  {scheduleSystems.map((heThong) => {
                    const isSelected = selectedSystem === heThong.maHeThongRap;
                    return (
                      <Chip
                        key={heThong.maHeThongRap}
                        label={heThong.tenHeThongRap}
                        onClick={() => setSelectedSystem(heThong.maHeThongRap)}
                        variant={isSelected ? "filled" : "outlined"}
                        sx={{
                          height: '52px',
                          borderRadius: '12px',
                          borderWidth: '2px',
                          borderColor: isSelected ? 'transparent' : '#4b5563',
                          backgroundColor: isSelected ? '#e50914' : 'rgba(255, 255, 255, 0.03)',
                          color: isSelected ? '#fff' : '#d1d5db',
                          fontSize: '0.9375rem',
                          fontWeight: 600,
                          cursor: 'pointer',
                          transition: 'all 0.2s ease',
                          '&:hover': {
                            borderColor: isSelected ? 'transparent' : '#e50914',
                            backgroundColor: isSelected ? '#c5070e' : 'rgba(229, 9, 20, 0.12)',
                            color: isSelected ? '#fff' : '#e50914',
                            transform: 'translateY(-2px)',
                            boxShadow: '0 4px 12px rgba(229, 9, 20, 0.25)',
                          },
                          '& .MuiChip-label': {
                            padding: '0 16px',
                          },
                        }}
                      />
                    );
                  })}
                </Box>
              </Box>

              {/* Cinema Showtimes Section */}
              {filteredSystems.map((heThong) => (
                <Card
                  key={heThong.maHeThongRap}
                  className="border border-gray-700/50 rounded-2xl overflow-hidden shadow-lg"
                  sx={{
                    background: 'linear-gradient(135deg, rgba(23, 25, 35, 0.6) 0%, rgba(23, 25, 35, 0.4) 100%)',
                    '&:hover': {
                      borderColor: 'rgba(229, 9, 20, 0.3)',
                      boxShadow: '0 8px 24px rgba(0, 0, 0, 0.4)',
                    },
                  }}
                >
                  <CardContent className="p-6">
                    {/* Cinema System Header */}
                    <Box className="flex items-center gap-4 mb-6 pb-5 border-b border-gray-700/70">
                      <Avatar
                        src={heThong.logo}
                        alt={heThong.tenHeThongRap}
                        className="bg-white p-2"
                        sx={{
                          width: 56,
                          height: 56,
                          boxShadow: '0 4px 12px rgba(0,0,0,0.3)',
                          border: '2px solid rgba(255,255,255,0.1)'
                        }}
                      />
                      <Typography variant="h6" className="text-white font-bold" sx={{ fontSize: '1.125rem' }}>
                        {heThong.tenHeThongRap}
                      </Typography>
                    </Box>

                    {/* Cinemas List */}
                    {heThong.lstCumRap?.map((cumRap, idx) => (
                      <Box key={cumRap.maCumRap} className={idx > 0 ? "mt-6 pt-6 border-t border-gray-700/50" : ""}>
                        <Box className="flex items-start gap-5">
                          <Avatar
                            src={cumRap.hinhAnh}
                            variant="rounded"
                            className="shrink-0"
                            sx={{
                              width: 72,
                              height: 72,
                              borderRadius: '12px',
                              boxShadow: '0 4px 12px rgba(0,0,0,0.4)',
                              border: '2px solid rgba(255,255,255,0.1)'
                            }}
                          />
                          <Box className="flex-1 min-w-0">
                            <Typography
                              variant="h6"
                              className="text-primary font-bold mb-2"
                              sx={{ fontSize: '1rem' }}
                            >
                              {cumRap.tenCumRap}
                            </Typography>
                            <Typography
                              variant="body2"
                              className="text-gray-400 mb-5 line-clamp-2"
                              sx={{ fontSize: '0.875rem', lineHeight: 1.5 }}
                            >
                              {cumRap.diaChi}
                            </Typography>

                            {/* Showtimes Grid */}
                            <Box className="flex flex-wrap gap-3">
                              {cumRap.danhSachPhim?.flatMap(phim =>
                                phim.lstLichChieuTheoPhim?.map((lichChieu) => (
                                  <Button
                                    key={lichChieu.maLichChieu}
                                    component={Link}
                                    to={`/booking/${lichChieu.maLichChieu}`}
                                    variant="outlined"
                                    startIcon={<AccessTime sx={{ fontSize: 18 }} />}
                                    sx={{
                                      minWidth: '110px',
                                      height: '52px',
                                      borderRadius: '12px',
                                      borderWidth: '2px',
                                      borderColor: '#4b5563',
                                      color: '#fff',
                                      backgroundColor: 'rgba(255, 255, 255, 0.03)',
                                      fontSize: '0.9375rem',
                                      fontWeight: 600,
                                      textTransform: 'none',
                                      transition: 'all 0.2s ease',
                                      '&:hover': {
                                        borderColor: '#e50914',
                                        backgroundColor: 'rgba(229, 9, 20, 0.12)',
                                        color: '#e50914',
                                        transform: 'translateY(-2px)',
                                        boxShadow: '0 4px 12px rgba(229, 9, 20, 0.25)',
                                      },
                                      '& .MuiButton-startIcon': {
                                        marginRight: '6px',
                                      },
                                    }}
                                  >
                                    {new Date(lichChieu.ngayChieuGioChieu).toLocaleTimeString('vi-VN', {
                                      hour: '2-digit',
                                      minute: '2-digit'
                                    })}
                                  </Button>
                                )) || [])}
                            </Box>
                          </Box>
                        </Box>
                      </Box>
                    ))}
                  </CardContent>
                </Card>
              ))}
            </Box>
          ) : (
            <Box className="text-center py-16 bg-secondary rounded-xl">
              <Theaters className="text-gray-600 text-6xl mb-4" />
              <Typography variant="h6" className="text-gray-400">
                Hiện chưa có lịch chiếu cho phim này
              </Typography>
              <Typography variant="body2" className="text-gray-500 mt-2">
                Vui lòng quay lại sau để kiểm tra lịch chiếu
              </Typography>
            </Box>
          )}
        </TabPanel>

        {/* Reviews Tab */}
        <TabPanel value={tabValue} index={1}>
          <Box className="text-center py-16 bg-secondary rounded-xl">
            <Star className="text-gray-600 text-6xl mb-4" />
            <Typography variant="h6" className="text-gray-400">
              Chức năng đánh giá sẽ sớm được cập nhật
            </Typography>
            <Typography variant="body2" className="text-gray-500 mt-2">
              Hãy quay lại để chia sẻ cảm nhận của bạn về bộ phim này
            </Typography>
            {movieDetail.danhGia && (
              <Box className="mt-6">
                <Typography className="text-gray-400 mb-2">Điểm đánh giá trung bình</Typography>
                <Rating
                  value={movieDetail.danhGia / 2}
                  readOnly
                  precision={0.5}
                  size="large"
                />
                <Typography variant="h4" className="text-yellow-400 font-bold mt-2">
                  {movieDetail.danhGia}/10
                </Typography>
              </Box>
            )}
          </Box>
        </TabPanel>
      </Container>

      {/* Trailer Dialog */}
      <Dialog
        open={trailerOpen}
        onClose={() => setTrailerOpen(false)}
        maxWidth="lg"
        fullWidth
        PaperProps={{
          className: 'bg-black'
        }}
      >
        <Box className="relative">
          <IconButton
            onClick={() => setTrailerOpen(false)}
            className="absolute top-2 right-2 z-10 text-white bg-black/50 hover:bg-black/70"
          >
            <Close />
          </IconButton>
          {movieDetail.trailer && getYouTubeId(movieDetail.trailer) && (
            <Box className="aspect-video">
              <iframe
                width="100%"
                height="100%"
                src={`https://www.youtube.com/embed/${getYouTubeId(movieDetail.trailer)}?autoplay=1`}
                title="Movie Trailer"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                className="border-0"
              />
            </Box>
          )}
        </Box>
      </Dialog>

      <Footer />
    </Box>
  );
}
