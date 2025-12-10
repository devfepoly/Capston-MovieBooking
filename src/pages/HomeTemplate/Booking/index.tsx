import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  Box,
  Container,
  Typography,
  Button,
  Card,
  CardContent,
  Chip,
  Divider,
  Alert,
  Dialog,
  DialogContent,
  Avatar,
  Tooltip,
  Skeleton,
  IconButton,
  Grid
} from "@mui/material";
import {
  EventSeat,
  CheckCircle,
  ArrowBack,
  LocalMovies,
  LocationOn,
  AccessTime,
  CalendarMonth,
  Star
} from "@mui/icons-material";
import { useAppDispatch, useAppSelector } from "@/hooks/useRedux";
import {
  layDanhSachPhongVe,
  datVe,
  chonGhe,
  resetBooking,
  clearSuccess,
} from "@/store/quanLyDatVe.slice";
import Navbar from "@/components/Navbar";

const BookingPage = () => {
  const { maLichChieu } = useParams<{ maLichChieu: string }>();
  const navigate = useNavigate();
  const dispatch = useAppDispatch();

  const { thongTinPhongVe, danhSachGheDangChon, loading, error, bookingSuccess } =
    useAppSelector((state) => state.quanLyDatVe);
  const { user } = useAppSelector((state) => state.quanLyNguoiDung);

  const [showModal, setShowModal] = useState(false);

  useEffect(() => {
    if (!user) {
      navigate("/auth");
      return;
    }

    if (maLichChieu) {
      dispatch(layDanhSachPhongVe(Number(maLichChieu)));
    }

    return () => {
      dispatch(resetBooking());
    };
  }, [maLichChieu, dispatch, user, navigate]);

  useEffect(() => {
    if (bookingSuccess) {
      const timer = setTimeout(() => {
        setShowModal(true);
        setTimeout(() => {
          dispatch(clearSuccess());
          navigate("/");
        }, 3000);
      }, 0);
      return () => clearTimeout(timer);
    }
  }, [bookingSuccess, dispatch, navigate]);

  const handleChonGhe = (maGhe: number, daDat: boolean, taiKhoanNguoiDat: string | null) => {
    if (daDat) {
      if (taiKhoanNguoiDat !== user?.taiKhoan) {
        alert("Ghế đã được đặt bởi người khác!");
        return;
      }
    }
    dispatch(chonGhe(maGhe));
  };

  const handleDatVe = () => {
    if (danhSachGheDangChon.length === 0) {
      alert("Vui lòng chọn ít nhất một ghế!");
      return;
    }

    if (!thongTinPhongVe) return;

    const danhSachVe = danhSachGheDangChon.map((maGhe) => {
      const ghe = thongTinPhongVe.danhSachGhe.find((g) => g.maGhe === maGhe);
      return {
        maGhe,
        giaVe: ghe?.giaVe || 0,
      };
    });

    dispatch(
      datVe({
        maLichChieu: Number(maLichChieu),
        danhSachVe,
      })
    );
  };

  const tinhTongTien = () => {
    if (!thongTinPhongVe) return 0;
    return danhSachGheDangChon.reduce((total, maGhe) => {
      const ghe = thongTinPhongVe.danhSachGhe.find((g) => g.maGhe === maGhe);
      return total + (ghe?.giaVe || 0);
    }, 0);
  };

  const renderGhe = () => {
    if (!thongTinPhongVe) return null;

    const rows = thongTinPhongVe.danhSachGhe.reduce((acc: Record<string, typeof thongTinPhongVe.danhSachGhe>, ghe) => {
      const row = ghe.tenGhe.charAt(0);
      if (!acc[row]) acc[row] = [];
      acc[row].push(ghe);
      return acc;
    }, {});

    return Object.keys(rows).sort().map((row) => (
      <Box key={row} className="flex items-center justify-center gap-1 md:gap-3 mb-2">
        {/* Row Label */}
        <Box className="w-8 md:w-10 flex items-center justify-center">
          <Typography className="text-center font-bold text-white text-sm md:text-base bg-gray-700/50 w-7 h-7 md:w-9 md:h-9 rounded flex items-center justify-center">
            {row}
          </Typography>
        </Box>

        {/* Seats */}
        <Box className="flex gap-1 md:gap-2">
          {rows[row].sort((a, b) => {
            const aNum = parseInt(a.tenGhe.substring(1));
            const bNum = parseInt(b.tenGhe.substring(1));
            return aNum - bNum;
          }).map((ghe) => {
            const isSelected = danhSachGheDangChon.includes(ghe.maGhe);
            const isBooked = ghe.daDat;
            const isMyBooking = ghe.taiKhoanNguoiDat === user?.taiKhoan;
            const isVip = ghe.loaiGhe === "Vip";

            let bgColor = "bg-blue-600 hover:bg-blue-500";
            let borderColor = "border-blue-400";
            let cursor = "cursor-pointer";

            if (isBooked && !isMyBooking) {
              bgColor = "bg-gray-700";
              borderColor = "border-gray-600";
              cursor = "cursor-not-allowed opacity-40";
            } else if (isSelected) {
              bgColor = "bg-green-600 hover:bg-green-500";
              borderColor = "border-green-400";
            } else if (isVip) {
              bgColor = "bg-orange-600 hover:bg-orange-500";
              borderColor = "border-orange-400";
            }

            return (
              <Tooltip key={ghe.maGhe} title={`Ghế ${ghe.tenGhe} - ${ghe.giaVe?.toLocaleString('vi-VN')}đ`} arrow>
                <Box
                  onClick={() => !isBooked || isMyBooking ? handleChonGhe(ghe.maGhe, isBooked, ghe.taiKhoanNguoiDat) : null}
                  className={`w-8 h-8 md:w-11 md:h-11 rounded-t-xl border-2 ${bgColor} ${borderColor} ${cursor} transition-all flex items-center justify-center ${isSelected ? 'scale-110 shadow-xl ring-2 ring-green-400' : ''}`}
                  sx={{
                    '&:hover': !isBooked || isMyBooking ? {
                      transform: isSelected ? 'scale(1.15)' : 'scale(1.05)',
                    } : {}
                  }}
                >
                  {isVip ? (
                    <Star className="text-yellow-300 text-xs md:text-base" />
                  ) : (
                    <Typography className="text-white text-[9px] md:text-xs font-semibold">
                      {ghe.tenGhe.substring(1)}
                    </Typography>
                  )}
                </Box>
              </Tooltip>
            );
          })}
        </Box>

        {/* Row Label (Right side) */}
        <Box className="w-8 md:w-10 flex items-center justify-center">
          <Typography className="text-center font-bold text-white text-sm md:text-base bg-gray-700/50 w-7 h-7 md:w-9 md:h-9 rounded flex items-center justify-center">
            {row}
          </Typography>
        </Box>
      </Box>
    ));
  };

  if (loading) {
    return (
      <Box className="min-h-screen bg-background">
        <Navbar />
        <Container maxWidth="xl" className="py-8">
          <Grid container spacing={4}>
            <Grid size={{ xs: 12, lg: 8 }}>
              <Skeleton variant="rectangular" height={500} className="bg-secondary rounded-xl" />
            </Grid>
            <Grid size={{ xs: 12, lg: 4 }}>
              <Skeleton variant="rectangular" height={400} className="bg-secondary rounded-xl" />
            </Grid>
          </Grid>
        </Container>
      </Box>
    );
  }

  if (error) {
    return (
      <Box className="min-h-screen bg-background">
        <Navbar />
        <Container maxWidth="xl" className="py-8">
          <Alert severity="error" className="mb-4">{error}</Alert>
          <Button
            variant="contained"
            startIcon={<ArrowBack />}
            onClick={() => navigate(-1)}
          >
            Quay lại
          </Button>
        </Container>
      </Box>
    );
  }

  if (!thongTinPhongVe) return null;

  return (
    <Box className="min-h-screen bg-background">
      <Navbar />

      <Container maxWidth="xl" className="py-8">
        {/* Back Button & Title */}
        <Box className="flex items-center gap-4 mb-6">
          <IconButton onClick={() => navigate(-1)} className="text-white border border-gray-600">
            <ArrowBack />
          </IconButton>
          <Typography variant="h5" className="text-white font-semibold">
            Chọn Ghế
          </Typography>
        </Box>

        <Grid container spacing={4}>
          {/* Seat Map */}
          <Grid size={{ xs: 12, lg: 8 }}>
            <Card className="bg-secondary border border-gray-700">
              <CardContent className="p-4 md:p-8">
                {/* Screen */}
                <Box className="mb-8">
                  <Box className="text-center mb-2">
                    <Typography className="text-gray-300 font-semibold text-lg mb-3">
                      Màn hình
                    </Typography>
                    <Typography className="text-gray-500 text-xs mb-4">
                      Khu vực xem tốt nhất
                    </Typography>
                  </Box>
                  <Box
                    className="h-1 rounded-full mb-2"
                    sx={{
                      background: 'linear-gradient(to right, transparent, #e50914, #ff6b00, #e50914, transparent)',
                      boxShadow: '0 0 30px rgba(229, 9, 20, 0.6)'
                    }}
                  />
                </Box>

                {/* Seats */}
                <Box className="overflow-x-auto pb-4">
                  <Box className="min-w-[400px]">
                    {renderGhe()}
                  </Box>
                </Box>

                {/* Legend */}
                <Divider className="bg-gray-700 my-6" />
                <Box className="bg-gray-800/50 rounded-xl p-4">
                  <Typography className="text-white font-semibold mb-3 text-center">Chú thích</Typography>
                  <Box className="flex justify-center gap-3 md:gap-6 flex-wrap">
                    <Box className="flex items-center gap-2">
                      <Box className="w-7 h-7 md:w-9 md:h-9 bg-gray-700 border-2 border-gray-600 rounded-t-xl opacity-40" />
                      <Typography className="text-gray-300 text-xs md:text-sm font-medium">Đã đặt</Typography>
                    </Box>
                    <Box className="flex items-center gap-2">
                      <Box className="w-7 h-7 md:w-9 md:h-9 bg-blue-600 border-2 border-blue-400 rounded-t-xl" />
                      <Typography className="text-gray-300 text-xs md:text-sm font-medium">Ghế thường</Typography>
                    </Box>
                    <Box className="flex items-center gap-2">
                      <Box className="w-7 h-7 md:w-9 md:h-9 bg-orange-600 border-2 border-orange-400 rounded-t-xl flex items-center justify-center">
                        <Star className="text-yellow-300 text-xs md:text-sm" />
                      </Box>
                      <Typography className="text-gray-300 text-xs md:text-sm font-medium">Ghế VIP</Typography>
                    </Box>
                    <Box className="flex items-center gap-2">
                      <Box className="w-7 h-7 md:w-9 md:h-9 bg-green-600 border-2 border-green-400 rounded-t-xl" />
                      <Typography className="text-gray-300 text-xs md:text-sm font-medium">Đang chọn</Typography>
                    </Box>
                  </Box>
                </Box>
              </CardContent>
            </Card>
          </Grid>

          {/* Booking Summary */}
          <Grid size={{ xs: 12, lg: 4 }}>
            <Card className="bg-secondary border border-gray-700 sticky top-20">
              <CardContent className="p-6">
                {/* Movie Info */}
                <Box className="flex gap-4 mb-6">
                  <Avatar
                    src={thongTinPhongVe.thongTinPhim.hinhAnh}
                    variant="rounded"
                    className="w-20 h-28"
                  />
                  <Box>
                    <Typography variant="h6" className="text-white font-semibold line-clamp-2">
                      {thongTinPhongVe.thongTinPhim.tenPhim}
                    </Typography>
                    <Chip
                      label={thongTinPhongVe.thongTinPhim.tenRap}
                      size="small"
                      className="mt-2 bg-primary/20 text-primary"
                    />
                  </Box>
                </Box>

                <Divider className="bg-gray-700 mb-4" />

                {/* Details */}
                <Box className="space-y-3 mb-6">
                  <Box className="flex items-center gap-3 text-gray-300">
                    <LocalMovies className="text-primary" fontSize="small" />
                    <Typography variant="body2">{thongTinPhongVe.thongTinPhim.tenCumRap}</Typography>
                  </Box>
                  <Box className="flex items-center gap-3 text-gray-300">
                    <CalendarMonth className="text-primary" fontSize="small" />
                    <Typography variant="body2">{thongTinPhongVe.thongTinPhim.ngayChieu}</Typography>
                  </Box>
                  <Box className="flex items-center gap-3 text-gray-300">
                    <AccessTime className="text-primary" fontSize="small" />
                    <Typography variant="body2">{thongTinPhongVe.thongTinPhim.gioChieu}</Typography>
                  </Box>
                  <Box className="flex items-start gap-3 text-gray-300">
                    <LocationOn className="text-primary" fontSize="small" />
                    <Typography variant="body2" className="line-clamp-2">
                      {thongTinPhongVe.thongTinPhim.diaChi}
                    </Typography>
                  </Box>
                </Box>

                {/* Selected Seats */}
                {danhSachGheDangChon.length > 0 && (
                  <>
                    <Divider className="bg-gray-700 mb-4" />
                    <Box className="mb-4">
                      <Typography variant="body2" className="text-gray-400 mb-2">
                        Ghế đã chọn ({danhSachGheDangChon.length})
                      </Typography>
                      <Box className="flex flex-wrap gap-2">
                        {danhSachGheDangChon.map((maGhe) => {
                          const ghe = thongTinPhongVe.danhSachGhe.find((g) => g.maGhe === maGhe);
                          return (
                            <Chip
                              key={maGhe}
                              label={ghe?.tenGhe}
                              size="small"
                              onDelete={() => handleChonGhe(maGhe, false, null)}
                              className="bg-green-500/20 text-green-400"
                            />
                          );
                        })}
                      </Box>
                    </Box>
                  </>
                )}

                <Divider className="bg-gray-700 mb-4" />

                {/* Total */}
                <Box className="flex justify-between items-center mb-6">
                  <Typography className="text-gray-400">Tổng tiền</Typography>
                  <Typography variant="h5" className="text-primary font-bold">
                    {tinhTongTien().toLocaleString("vi-VN")} đ
                  </Typography>
                </Box>

                {/* Book Button */}
                <Button
                  fullWidth
                  variant="contained"
                  size="large"
                  onClick={handleDatVe}
                  disabled={danhSachGheDangChon.length === 0 || loading}
                  startIcon={<EventSeat />}
                  className={danhSachGheDangChon.length === 0 ? "bg-gray-600" : "bg-primary hover:bg-primary/80"}
                >
                  {loading ? "Đang xử lý..." : "Đặt Vé"}
                </Button>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      </Container>

      {/* Success Dialog */}
      <Dialog open={showModal} maxWidth="sm" fullWidth>
        <DialogContent className="bg-secondary text-center py-12">
          <CheckCircle className="text-green-500 text-8xl mb-4" />
          <Typography variant="h4" className="text-white font-bold mb-2">
            Đặt vé thành công!
          </Typography>
          <Typography className="text-gray-400">
            Bạn sẽ được chuyển về trang chủ...
          </Typography>
        </DialogContent>
      </Dialog>
    </Box>
  );
};

export default BookingPage;
