import api from "./api";
import {
  ApiResponse,
  ThongTinPhongVe,
  DatVeRequest,
  TaoLichChieuRequest,
} from "@/types";

/**
 * Service for Booking Management (QuanLyDatVe)
 */
class QuanLyDatVeService {
  /**
   * GET: Lấy danh sách phòng vé
   * @param maLichChieu - Mã lịch chiếu
   * @returns Promise<ThongTinPhongVe>
   */
  async layDanhSachPhongVe(maLichChieu: number): Promise<ThongTinPhongVe> {
    const response = await api.get<ApiResponse<ThongTinPhongVe>>(
      "/QuanLyDatVe/LayDanhSachPhongVe",
      {
        params: { MaLichChieu: maLichChieu },
      }
    );
    return response.data.content;
  }

  /**
   * POST: Đặt vé
   * @param data - Thông tin đặt vé
   * @returns Promise<string>
   */
  async datVe(data: DatVeRequest): Promise<string> {
    const response = await api.post<ApiResponse<string>>("/QuanLyDatVe/DatVe", data);
    return response.data.message;
  }

  /**
   * POST: Tạo lịch chiếu
   * @param data - Thông tin lịch chiếu
   * @returns Promise<string>
   */
  async taoLichChieu(data: TaoLichChieuRequest): Promise<string> {
    console.log("🎬 === TẠO LỊCH CHIẾU ===");
    console.log("📦 Data gửi đi:", JSON.stringify(data, null, 2));

    // Validate data trước khi gửi
    if (!data.maPhim || data.maPhim === 0) {
      throw new Error("Mã phim không hợp lệ");
    }
    if (!data.ngayChieuGioChieu || data.ngayChieuGioChieu === "string") {
      throw new Error("Ngày chiếu không hợp lệ");
    }
    if (!data.maRap || data.maRap === 0) {
      throw new Error("Mã rạp không hợp lệ");
    }
    if (!data.giaVe || data.giaVe === 0) {
      throw new Error("Giá vé không hợp lệ");
    }

    const response = await api.post<ApiResponse<string>>(
      "/QuanLyDatVe/TaoLichChieu",
      data
    );

    console.log("✅ Tạo lịch chiếu thành công:", response.data.message);
    return response.data.message;
  }
}

export default new QuanLyDatVeService();
