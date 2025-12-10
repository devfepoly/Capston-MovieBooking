import { useState } from "react";
import { useAppDispatch, useAppSelector } from "@/hooks/useRedux";

interface TestResult {
  name: string;
  success: boolean;
  data: unknown;
  error: string | null;
  timestamp: string;
}

// Movie Management Actions
import {
  layDanhSachBanner,
  layDanhSachPhim,
  layDanhSachPhimPhanTrang,
  layDanhSachPhimTheoNgay,
  layThongTinPhim,
} from "@/store/quanLyPhim.slice";

// Cinema Management Actions
import {
  layThongTinHeThongRap,
  layThongTinCumRapTheoHeThong,
  layThongTinLichChieuHeThongRap,
  layThongTinLichChieuPhim,
} from "@/store/quanLyRap.slice";

// Booking Actions
import { layDanhSachPhongVe } from "@/store/quanLyDatVe.slice";

// User Management Actions
import {
  layDanhSachLoaiNguoiDung,
  layDanhSachNguoiDung,
  layDanhSachNguoiDungPhanTrang,
  timKiemNguoiDung,
  timKiemNguoiDungPhanTrang,
} from "@/store/quanLyNguoiDung.slice";

const APITestPage = () => {
  const dispatch = useAppDispatch();
  const [testResults, setTestResults] = useState<TestResult[]>([]);
  const [isRunning, setIsRunning] = useState(false);

  const quanLyPhim = useAppSelector((state) => state.quanLyPhim);
  const quanLyRap = useAppSelector((state) => state.quanLyRap);
  const quanLyDatVe = useAppSelector((state) => state.quanLyDatVe);
  const quanLyNguoiDung = useAppSelector((state) => state.quanLyNguoiDung);

  const addResult = (name: string, success: boolean, data: unknown, error?: string) => {
    setTestResults((prev) => [
      ...prev,
      {
        name,
        success,
        data: success ? data : null,
        error: error || null,
        timestamp: new Date().toLocaleTimeString(),
      },
    ]);
  };

  const runAllTests = async () => {
    setIsRunning(true);
    setTestResults([]);

    // Test QuanLyPhim APIs
    try {
      const bannersResult = await dispatch(layDanhSachBanner()).unwrap();
      addResult("Lấy danh sách banner", true, bannersResult);
    } catch (error: unknown) {
      addResult("Lấy danh sách banner", false, null, String(error));
    }

    try {
      const moviesResult = await dispatch(layDanhSachPhim()).unwrap();
      addResult("Lấy danh sách phim", true, `${moviesResult.length} phim`);
    } catch (error: unknown) {
      addResult("Lấy danh sách phim", false, null, String(error));
    }

    try {
      const paginatedResult = await dispatch(
        layDanhSachPhimPhanTrang({ soTrang: 1, soPhanTuTrenTrang: 5 })
      ).unwrap();
      addResult("Lấy danh sách phim phân trang", true, `Trang 1, ${paginatedResult.items.length} phim`);
    } catch (error: unknown) {
      addResult("Lấy danh sách phim phân trang", false, null, String(error));
    }

    // Get first movie ID for testing
    let testMovieId: number | undefined;
    let testMaLichChieu: number | undefined;

    try {
      const moviesListResult = await dispatch(layDanhSachPhim()).unwrap();
      if (moviesListResult && moviesListResult.length > 0) {
        testMovieId = moviesListResult[0].maPhim;
      }
    } catch (error) {
      console.error("Cannot get movie list for testing", error);
    }

    if (testMovieId) {
      try {
        const movieDetailResult = await dispatch(layThongTinPhim(testMovieId)).unwrap();
        addResult(`Lấy thông tin phim (ID: ${testMovieId})`, true, movieDetailResult.tenPhim);
      } catch (error: unknown) {
        addResult(`Lấy thông tin phim (ID: ${testMovieId})`, false, null, String(error));
      }
    }

    // Test QuanLyRap APIs
    let firstHeThongRapMa: string | undefined;
    try {
      const heThongRapResult = await dispatch(layThongTinHeThongRap()).unwrap();
      addResult("Lấy thông tin hệ thống rạp", true, `${heThongRapResult.length} hệ thống`);

      // Lấy mã hệ thống rạp đầu tiên để test
      if (heThongRapResult && heThongRapResult.length > 0) {
        firstHeThongRapMa = heThongRapResult[0].maHeThongRap;
      }
    } catch (error: unknown) {
      addResult("Lấy thông tin hệ thống rạp", false, null, String(error));
    }

    // Test lấy cụm rạp với mã hệ thống cụ thể
    if (firstHeThongRapMa) {
      try {
        const cumRapResult = await dispatch(layThongTinCumRapTheoHeThong(firstHeThongRapMa)).unwrap();
        addResult(`Lấy thông tin cụm rạp (${firstHeThongRapMa})`, true, `${cumRapResult.length} cụm rạp`);
      } catch (error: unknown) {
        addResult(`Lấy thông tin cụm rạp (${firstHeThongRapMa})`, false, null, String(error));
      }
    }

    // Test lấy tất cả cụm rạp (không truyền mã) - API không hỗ trợ, bắt buộc phải có maHeThongRap
    // Đã test với mã cụ thể ở trên

    try {
      const lichChieuHeThongResult = await dispatch(layThongTinLichChieuHeThongRap()).unwrap();
      addResult("Lấy lịch chiếu hệ thống rạp", true, `${lichChieuHeThongResult.length} hệ thống`);

      // Get first maLichChieu for testing
      if (lichChieuHeThongResult && lichChieuHeThongResult.length > 0) {
        const firstHeThong = lichChieuHeThongResult[0];
        if (firstHeThong.lstCumRap && firstHeThong.lstCumRap.length > 0) {
          const firstCumRap = firstHeThong.lstCumRap[0];
          if (firstCumRap.danhSachPhim && firstCumRap.danhSachPhim.length > 0) {
            const firstPhim = firstCumRap.danhSachPhim[0];
            if (firstPhim.lstLichChieuTheoPhim && firstPhim.lstLichChieuTheoPhim.length > 0) {
              testMaLichChieu = firstPhim.lstLichChieuTheoPhim[0].maLichChieu;
            }
          }
        }
      }
    } catch (error: unknown) {
      addResult("Lấy lịch chiếu hệ thống rạp", false, null, String(error));
    }

    if (testMovieId) {
      try {
        const lichChieuPhimResult = await dispatch(layThongTinLichChieuPhim(testMovieId)).unwrap();
        addResult(`Lấy lịch chiếu phim (ID: ${testMovieId})`, true, lichChieuPhimResult.tenPhim);
      } catch (error: unknown) {
        addResult(`Lấy lịch chiếu phim (ID: ${testMovieId})`, false, null, String(error));
      }
    }

    // Test QuanLyDatVe APIs
    if (testMaLichChieu) {
      try {
        const phongVeResult = await dispatch(layDanhSachPhongVe(testMaLichChieu)).unwrap();
        addResult(`Lấy danh sách phòng vé (Lịch chiếu: ${testMaLichChieu})`, true, `${phongVeResult.danhSachGhe.length} ghế`);
      } catch (error: unknown) {
        addResult(`Lấy danh sách phòng vé (Lịch chiếu: ${testMaLichChieu})`, false, null, String(error));
      }
    }

    // Test QuanLyNguoiDung APIs
    try {
      const loaiNguoiDungResult = await dispatch(layDanhSachLoaiNguoiDung()).unwrap();
      addResult("Lấy danh sách loại người dùng", true, `${loaiNguoiDungResult.length} loại`);
    } catch (error: unknown) {
      addResult("Lấy danh sách loại người dùng", false, null, String(error));
    }

    try {
      const nguoiDungResult = await dispatch(layDanhSachNguoiDung()).unwrap();
      addResult("Lấy danh sách người dùng", true, `${nguoiDungResult.length} người dùng`);
    } catch (error: unknown) {
      addResult("Lấy danh sách người dùng", false, null, String(error));
    }

    try {
      const timKiemResult = await dispatch(timKiemNguoiDung({ tuKhoa: "admin" })).unwrap();
      addResult("Tìm kiếm người dùng (từ khóa: admin)", true, `${timKiemResult.length} kết quả`);
    } catch (error: unknown) {
      addResult("Tìm kiếm người dùng (từ khóa: admin)", false, null, String(error));
    }

    // Test phân trang người dùng
    try {
      const paginatedUsersResult = await dispatch(
        layDanhSachNguoiDungPhanTrang({ soTrang: 1, soPhanTuTrenTrang: 5 })
      ).unwrap();
      addResult("Lấy danh sách người dùng phân trang", true, `Trang 1, ${paginatedUsersResult.items?.length || 0} người dùng`);
    } catch (error: unknown) {
      addResult("Lấy danh sách người dùng phân trang", false, null, String(error));
    }

    // Test tìm kiếm người dùng phân trang
    try {
      const searchPaginatedResult = await dispatch(
        timKiemNguoiDungPhanTrang({ tuKhoa: "test", soTrang: 1, soPhanTuTrenTrang: 5 })
      ).unwrap();
      addResult("Tìm kiếm người dùng phân trang", true, `Tìm thấy ${searchPaginatedResult.items?.length || 0} kết quả`);
    } catch (error: unknown) {
      addResult("Tìm kiếm người dùng phân trang", false, null, String(error));
    }

    // Test lấy thông tin người dùng cụ thể - Skip vì cần tài khoản hợp lệ
    // API này yêu cầu tài khoản có trong hệ thống và có quyền truy cập
    // Không test trong automated test suite để tránh lỗi
    // Có thể test thủ công với tài khoản đã biết

    // Test lấy phim theo ngày
    try {
      const tuNgay = "01/01/2024";
      const denNgay = "31/12/2024";
      const phimTheoNgayResult = await dispatch(
        layDanhSachPhimTheoNgay({ soTrang: 1, soPhanTuTrenTrang: 5, tuNgay, denNgay })
      ).unwrap();
      addResult("Lấy danh sách phim theo ngày", true, `${phimTheoNgayResult.items?.length || 0} phim`);
    } catch (error: unknown) {
      addResult("Lấy danh sách phim theo ngày", false, null, String(error));
    }

    setIsRunning(false);
  };

  const clearResults = () => {
    setTestResults([]);
  };

  const successCount = testResults.filter((r) => r.success).length;
  const failCount = testResults.filter((r) => !r.success).length;

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-7xl mx-auto">
        <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
          <h1 className="text-3xl font-bold mb-4">API Test Suite</h1>
          <p className="text-gray-600 mb-6">
            Kiểm tra tất cả API endpoints của hệ thống Movie Booking
          </p>

          <div className="flex gap-4 mb-6">
            <button
              onClick={runAllTests}
              disabled={isRunning}
              className={`px-6 py-3 rounded-lg font-semibold transition-all ${isRunning
                ? "bg-gray-300 cursor-not-allowed"
                : "bg-blue-600 hover:bg-blue-700 text-white"
                }`}
            >
              {isRunning ? "Đang chạy test..." : "Chạy tất cả tests"}
            </button>

            <button
              onClick={clearResults}
              className="px-6 py-3 bg-gray-200 hover:bg-gray-300 rounded-lg font-semibold transition-all"
            >
              Xóa kết quả
            </button>
          </div>

          {testResults.length > 0 && (
            <div className="flex gap-4 p-4 bg-gray-100 rounded-lg">
              <div className="flex items-center gap-2">
                <span className="text-2xl">✅</span>
                <span className="font-bold text-green-600">{successCount} Thành công</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-2xl">❌</span>
                <span className="font-bold text-red-600">{failCount} Thất bại</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-2xl">📊</span>
                <span className="font-bold text-gray-600">
                  {testResults.length} Tổng số
                </span>
              </div>
            </div>
          )}
        </div>

        {/* Current State */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <div className="bg-white rounded-lg shadow p-4">
            <h3 className="font-bold mb-2">QuanLyPhim</h3>
            <p className="text-sm text-gray-600">
              Phim: {quanLyPhim.movies.length}<br />
              Banners: {quanLyPhim.banners.length}<br />
              Loading: {quanLyPhim.loading ? "Yes" : "No"}
            </p>
          </div>

          <div className="bg-white rounded-lg shadow p-4">
            <h3 className="font-bold mb-2">QuanLyRap</h3>
            <p className="text-sm text-gray-600">
              Hệ thống rạp: {quanLyRap.heThongRap.length}<br />
              Lịch chiếu: {quanLyRap.lichChieuHeThongRap.length}<br />
              Loading: {quanLyRap.loading ? "Yes" : "No"}
            </p>
          </div>

          <div className="bg-white rounded-lg shadow p-4">
            <h3 className="font-bold mb-2">QuanLyDatVe</h3>
            <p className="text-sm text-gray-600">
              Phòng vé: {quanLyDatVe.thongTinPhongVe ? "Có" : "Không"}<br />
              Ghế đang chọn: {quanLyDatVe.danhSachGheDangChon.length}<br />
              Loading: {quanLyDatVe.loading ? "Yes" : "No"}
            </p>
          </div>

          <div className="bg-white rounded-lg shadow p-4">
            <h3 className="font-bold mb-2">QuanLyNguoiDung</h3>
            <p className="text-sm text-gray-600">
              Người dùng: {quanLyNguoiDung.danhSachNguoiDung.length}<br />
              Loại ND: {quanLyNguoiDung.loaiNguoiDung.length}<br />
              User: {quanLyNguoiDung.user ? "Đã đăng nhập" : "Chưa đăng nhập"}
            </p>
          </div>
        </div>

        {/* Test Results */}
        <div className="bg-white rounded-lg shadow-lg p-6">
          <h2 className="text-2xl font-bold mb-4">Kết quả kiểm tra</h2>

          {testResults.length === 0 ? (
            <div className="text-center py-12 text-gray-500">
              <p className="text-xl mb-2">Chưa có kết quả test</p>
              <p>Nhấn "Chạy tất cả tests" để bắt đầu</p>
            </div>
          ) : (
            <div className="space-y-3">
              {testResults.map((result, index) => (
                <div
                  key={index}
                  className={`p-4 rounded-lg border-l-4 ${result.success
                    ? "bg-green-50 border-green-500"
                    : "bg-red-50 border-red-500"
                    }`}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-xl">
                          {result.success ? "✅" : "❌"}
                        </span>
                        <h3 className="font-bold">{result.name}</h3>
                        <span className="text-xs text-gray-500">
                          {result.timestamp}
                        </span>
                      </div>
                      {result.success ? (
                        <p className="text-sm text-gray-700 ml-7">
                          Kết quả: {JSON.stringify(result.data)}
                        </p>
                      ) : (
                        <p className="text-sm text-red-600 ml-7">
                          Lỗi: {result.error}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default APITestPage;


