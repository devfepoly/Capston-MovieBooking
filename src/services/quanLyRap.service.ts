import api, { MA_NHOM } from "./api";
import {
  ApiResponse,
  HeThongRap,
  HeThongRapWithCumRap,
  HeThongRapWithSchedule,
  MovieDetailWithSchedule,
} from "@/types";

/**
 * Service for Cinema Management (QuanLyRap)
 */
class QuanLyRapService {
  /**
   * GET: Lấy thông tin hệ thống rạp
   * @returns Promise<HeThongRap[]>
   */
  async layThongTinHeThongRap(): Promise<HeThongRap[]> {
    const response = await api.get<ApiResponse<HeThongRap[]>>(
      "/QuanLyRap/LayThongTinHeThongRap"
    );
    return response.data.content;
  }

  /**
   * GET: Lấy thông tin cụm rạp theo hệ thống
   * @param maHeThongRap - Mã hệ thống rạp (optional)
   * @returns Promise<HeThongRapWithCumRap[]>
   */
  async layThongTinCumRapTheoHeThong(
    maHeThongRap?: string
  ): Promise<HeThongRapWithCumRap[]> {
    const config = maHeThongRap ? { params: { maHeThongRap } } : undefined;
    const response = await api.get<ApiResponse<HeThongRapWithCumRap[]>>(
      "/QuanLyRap/LayThongTinCumRapTheoHeThong",
      config
    );
    return response.data.content;
  }

  /**
   * GET: Lấy thông tin lịch chiếu hệ thống rạp
   * @param maNhom - Mã nhóm (default: GP01)
   * @returns Promise<HeThongRapWithSchedule[]>
   */
  async layThongTinLichChieuHeThongRap(
    maNhom: string = MA_NHOM
  ): Promise<HeThongRapWithSchedule[]> {
    const response = await api.get<ApiResponse<HeThongRapWithSchedule[]>>(
      "/QuanLyRap/LayThongTinLichChieuHeThongRap",
      {
        params: { maNhom },
      }
    );
    return response.data.content;
  }

  /**
   * GET: Lấy thông tin lịch chiếu phim
   * @param maPhim - Mã phim
   * @returns Promise<MovieDetailWithSchedule>
   */
  async layThongTinLichChieuPhim(
    maPhim: number
  ): Promise<MovieDetailWithSchedule> {
    const response = await api.get<ApiResponse<MovieDetailWithSchedule>>(
      "/QuanLyRap/LayThongTinLichChieuPhim",
      {
        params: { MaPhim: maPhim },
      }
    );
    return response.data.content;
  }
}

export default new QuanLyRapService();
