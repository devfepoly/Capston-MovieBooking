import { useEffect, useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import {
  Box,
  Container,
  Typography,
  Card,
  CardContent,
  Avatar,
  Tabs,
  Tab,
  List,
  ListItemButton,
  ListItemAvatar,
  ListItemText,
  Chip,
  Button,
  Skeleton,
  Grid
} from "@mui/material";
import {
  Theaters,
  LocationOn,
  AccessTime,
  PlayArrow,
  LocalMovies
} from "@mui/icons-material";
import { useAppDispatch, useAppSelector } from "@/hooks/useRedux";
import {
  layThongTinHeThongRap,
  layThongTinLichChieuHeThongRap,
} from "@/store/quanLyRap.slice";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

const CinemaSchedule = () => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();

  const { heThongRap, lichChieuHeThongRap, loading } = useAppSelector(
    (state) => state.quanLyRap
  );

  // Initialize selected cinema from available data
  const defaultHeThongRap = useMemo(() => {
    return heThongRap.length > 0 ? heThongRap[0].maHeThongRap : "";
  }, [heThongRap]);

  const [selectedHeThongRap, setSelectedHeThongRap] = useState<string>("");
  const [selectedCumRap, setSelectedCumRap] = useState<string>("");

  // Set default selection when data loads (using derived state pattern)
  const activeHeThongRap = selectedHeThongRap || defaultHeThongRap;

  useEffect(() => {
    dispatch(layThongTinHeThongRap());
    dispatch(layThongTinLichChieuHeThongRap());
  }, [dispatch]);

  const selectedHeThong = lichChieuHeThongRap.find(
    (ht) => ht.maHeThongRap === activeHeThongRap
  );

  const selectedCumRapData = selectedHeThong?.lstCumRap.find(
    (cr) => cr.maCumRap === selectedCumRap
  );

  return (
    <Box className="min-h-screen bg-background">
      <Navbar />

      {/* Hero Section */}
      <Box
        className="relative h-[40vh] flex items-center justify-center"
        sx={{
          background: 'linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f0f23 100%)'
        }}
      >
        <Box className="absolute inset-0 opacity-20">
          <Box
            className="w-full h-full"
            sx={{
              backgroundImage: 'url(https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?w=1920)',
              backgroundSize: 'cover',
              backgroundPosition: 'center'
            }}
          />
        </Box>
        <Box className="relative text-center z-10">
          <Theaters className="text-primary text-6xl mb-4" />
          <Typography variant="h3" className="text-white font-bold mb-2">
            Lịch Chiếu Phim
          </Typography>
          <Typography variant="h6" className="text-gray-400">
            Chọn rạp và xem lịch chiếu ngay hôm nay
          </Typography>
        </Box>
      </Box>

      <Container maxWidth="xl" className="py-8 -mt-16 relative z-10">
        <Grid container spacing={3}>
          {/* Cinema Systems Tabs */}
          <Grid size={{ xs: 12 }}>
            <Card className="bg-secondary border border-gray-700 mb-4">
              <CardContent className="p-2">
                {loading ? (
                  <Box className="flex gap-4 overflow-x-auto p-2">
                    {[...Array(6)].map((_, i) => (
                      <Skeleton key={i} variant="circular" width={60} height={60} className="bg-secondary-light" />
                    ))}
                  </Box>
                ) : (
                  <Tabs
                    value={activeHeThongRap}
                    onChange={(_, value) => {
                      setSelectedHeThongRap(value);
                      setSelectedCumRap("");
                    }}
                    variant="scrollable"
                    scrollButtons="auto"
                    sx={{
                      '& .MuiTab-root': {
                        minHeight: 80,
                        padding: 2,
                      },
                      '& .Mui-selected': {
                        backgroundColor: 'rgba(229, 9, 20, 0.1)',
                        borderRadius: 2,
                      }
                    }}
                  >
                    {heThongRap.map((ht) => (
                      <Tab
                        key={ht.maHeThongRap}
                        value={ht.maHeThongRap}
                        icon={
                          <Avatar
                            src={ht.logo}
                            alt={ht.tenHeThongRap}
                            className="w-12 h-12 bg-white p-1"
                          />
                        }
                        label={ht.tenHeThongRap}
                        className="text-white"
                      />
                    ))}
                  </Tabs>
                )}
              </CardContent>
            </Card>
          </Grid>

          {/* Cinema List */}
          <Grid size={{ xs: 12, md: 4 }}>
            <Card className="bg-secondary border border-gray-700 h-[600px] overflow-hidden">
              <CardContent className="p-0 h-full flex flex-col">
                <Box className="p-4 border-b border-gray-700">
                  <Typography variant="h6" className="text-white font-semibold flex items-center gap-2">
                    <LocationOn className="text-primary" />
                    Cụm Rạp
                  </Typography>
                </Box>
                <List className="flex-1 overflow-y-auto">
                  {loading ? (
                    [...Array(5)].map((_, i) => (
                      <Box key={i} className="p-4">
                        <Skeleton variant="text" width="80%" className="bg-secondary-light" />
                        <Skeleton variant="text" width="60%" className="bg-secondary-light" />
                      </Box>
                    ))
                  ) : selectedHeThong?.lstCumRap && selectedHeThong.lstCumRap.length > 0 ? (
                    selectedHeThong.lstCumRap.map((cumRap) => (
                      <ListItemButton
                        key={cumRap.maCumRap}
                        selected={selectedCumRap === cumRap.maCumRap}
                        onClick={() => setSelectedCumRap(cumRap.maCumRap)}
                        className={`border-b border-gray-700 ${selectedCumRap === cumRap.maCumRap ? 'bg-primary/10' : ''}`}
                      >
                        <ListItemAvatar>
                          <Avatar variant="rounded" className="w-12 h-12 bg-primary">
                            <Theaters fontSize="small" />
                          </Avatar>
                        </ListItemAvatar>
                        <ListItemText
                          primary={
                            <Typography className="text-white font-semibold text-sm line-clamp-1">
                              {cumRap.tenCumRap}
                            </Typography>
                          }
                          secondary={
                            <Typography className="text-gray-400 text-xs line-clamp-2">
                              {cumRap.diaChi}
                            </Typography>
                          }
                        />
                      </ListItemButton>
                    ))
                  ) : (
                    <Box className="p-8 text-center">
                      <Theaters className="text-gray-600 text-5xl mb-2" />
                      <Typography className="text-gray-500">
                        Vui lòng chọn hệ thống rạp
                      </Typography>
                    </Box>
                  )}
                </List>
              </CardContent>
            </Card>
          </Grid>

          {/* Movie Schedule */}
          <Grid size={{ xs: 12, md: 8 }}>
            <Card className="bg-secondary border border-gray-700 h-[600px] overflow-hidden">
              <CardContent className="p-0 h-full flex flex-col">
                <Box className="p-4 border-b border-gray-700">
                  <Typography variant="h6" className="text-white font-semibold flex items-center gap-2">
                    <LocalMovies className="text-primary" />
                    Lịch Chiếu Hôm Nay
                  </Typography>
                </Box>
                <Box className="flex-1 overflow-y-auto p-4">
                  {selectedCumRapData ? (
                    <Box className="space-y-6">
                      {selectedCumRapData.danhSachPhim.map((phim) => (
                        <Box key={phim.maPhim} className="pb-6 border-b border-gray-700 last:border-0">
                          <Box className="flex gap-4">
                            <Avatar
                              src={phim.hinhAnh}
                              variant="rounded"
                              className="w-24 h-32 cursor-pointer hover:opacity-80 transition-opacity"
                              onClick={() => navigate(`/movie/${phim.maPhim}`)}
                            />
                            <Box className="flex-1">
                              <Typography
                                variant="h6"
                                className="text-white font-semibold cursor-pointer hover:text-primary transition-colors"
                                onClick={() => navigate(`/movie/${phim.maPhim}`)}
                              >
                                {phim.tenPhim}
                              </Typography>
                              <Box className="flex items-center gap-2 mt-1 mb-3">
                                {phim.hot && (
                                  <Chip label="HOT" size="small" color="error" className="h-5" />
                                )}
                                {phim.dangChieu && (
                                  <Chip label="Đang chiếu" size="small" color="success" className="h-5" />
                                )}
                              </Box>

                              {/* Showtimes */}
                              {phim.lstLichChieuTheoPhim && phim.lstLichChieuTheoPhim.length > 0 ? (
                                <Box>
                                  <Typography variant="body2" className="text-gray-400 mb-2 flex items-center gap-1">
                                    <AccessTime fontSize="small" />
                                    Suất chiếu
                                  </Typography>
                                  <Box className="flex flex-wrap gap-2">
                                    {phim.lstLichChieuTheoPhim.slice(0, 8).map((lichChieu) => (
                                      <Button
                                        key={lichChieu.maLichChieu}
                                        variant="outlined"
                                        size="small"
                                        startIcon={<PlayArrow />}
                                        onClick={() => navigate(`/booking/${lichChieu.maLichChieu}`)}
                                        className="border-gray-600 text-white hover:border-primary hover:bg-primary/20"
                                      >
                                        {new Date(lichChieu.ngayChieuGioChieu).toLocaleTimeString("vi-VN", {
                                          hour: "2-digit",
                                          minute: "2-digit",
                                        })}
                                      </Button>
                                    ))}
                                    {phim.lstLichChieuTheoPhim.length > 8 && (
                                      <Chip
                                        label={`+${phim.lstLichChieuTheoPhim.length - 8} suất`}
                                        size="small"
                                        className="bg-gray-700 text-gray-300"
                                      />
                                    )}
                                  </Box>
                                </Box>
                              ) : (
                                <Typography className="text-gray-500 italic text-sm">
                                  Chưa có lịch chiếu
                                </Typography>
                              )}
                            </Box>
                          </Box>
                        </Box>
                      ))}
                    </Box>
                  ) : (
                    <Box className="h-full flex flex-col items-center justify-center text-center">
                      <LocalMovies className="text-gray-600 text-6xl mb-4" />
                      <Typography variant="h6" className="text-gray-400">
                        Vui lòng chọn cụm rạp
                      </Typography>
                      <Typography variant="body2" className="text-gray-500 mt-1">
                        Chọn cụm rạp để xem lịch chiếu phim
                      </Typography>
                    </Box>
                  )}
                </Box>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      </Container>

      <Footer />
    </Box>
  );
};

export default CinemaSchedule;
