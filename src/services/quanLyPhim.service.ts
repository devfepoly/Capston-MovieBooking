import api, { MA_NHOM } from "./api";
import {
  Movie,
  Banner,
  ApiResponse,
  PaginationParams,
  PaginatedResponse,
  ThemPhimRequest,
  CapNhatPhimRequest,
} from "@/types";

/**
 * Service for Movie Management (QuanLyPhim)
 */
class QuanLyPhimService {
  private buildSlug(title: string): string {
    if (!title) return "phim";
    return title
      .toLowerCase()
      .normalize("NFD")
      .replace(/\p{Diacritic}/gu, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "")
      .trim() || "phim";
  }

  private formatNgayKhoiChieu(dateStr: string): string {
    if (!dateStr) return "";
    // Accept both yyyy-MM-dd and dd/MM/yyyy, normalize to dd/MM/yyyy
    if (/^\d{2}\/\d{2}\/\d{4}$/.test(dateStr)) return dateStr;
    const [yyyy, mm, dd] = dateStr.split("-");
    if (yyyy && mm && dd) return `${dd}/${mm}/${yyyy}`;
    return dateStr;
  }
  /**
   * GET: Lấy danh sách banner
   * @returns Promise<Banner[]>
   */
  async layDanhSachBanner(): Promise<Banner[]> {
    const response = await api.get<ApiResponse<Banner[]>>("/QuanLyPhim/LayDanhSachBanner");
    return response.data.content;
  }

  /**
   * GET: Lấy danh sách phim
   * @param maNhom - Mã nhóm (default: GP01)
   * @returns Promise<Movie[]>
   */
  async layDanhSachPhim(maNhom: string = MA_NHOM): Promise<Movie[]> {
    const response = await api.get<ApiResponse<Movie[]>>("/QuanLyPhim/LayDanhSachPhim", {
      params: { maNhom },
    });
    return response.data.content;
  }

  /**
   * GET: Lấy danh sách phim phân trang
   * @param params - Pagination parameters
   * @returns Promise<PaginatedResponse<Movie>>
   */
  async layDanhSachPhimPhanTrang(
    params: PaginationParams & { maNhom?: string }
  ): Promise<PaginatedResponse<Movie>> {
    const response = await api.get<ApiResponse<PaginatedResponse<Movie>>>(
      "/QuanLyPhim/LayDanhSachPhimPhanTrang",
      {
        params: {
          maNhom: params.maNhom || MA_NHOM,
          soTrang: params.soTrang,
          soPhanTuTrenTrang: params.soPhanTuTrenTrang,
        },
      }
    );
    return response.data.content;
  }

  /**
   * GET: Lấy danh sách phim theo ngày
   * @param params - Pagination parameters
   * @returns Promise<PaginatedResponse<Movie>>
   */
  async layDanhSachPhimTheoNgay(
    params: PaginationParams & { maNhom?: string; tuNgay?: string; denNgay?: string }
  ): Promise<PaginatedResponse<Movie>> {
    const response = await api.get<ApiResponse<PaginatedResponse<Movie>>>(
      "/QuanLyPhim/LayDanhSachPhimTheoNgay",
      {
        params: {
          maNhom: params.maNhom || MA_NHOM,
          soTrang: params.soTrang,
          soPhanTuTrenTrang: params.soPhanTuTrenTrang,
          tuNgay: params.tuNgay,
          denNgay: params.denNgay,
        },
      }
    );
    return response.data.content;
  }

  /**
   * GET: Lấy thông tin chi tiết phim
   * @param maPhim - Mã phim
   * @returns Promise<MovieDetailWithSchedule>
   */
  async layThongTinPhim(maPhim: number): Promise<Movie> {
    const response = await api.get<ApiResponse<Movie>>("/QuanLyPhim/LayThongTinPhim", {
      params: { MaPhim: maPhim },
    });
    return response.data.content;
  }

  /**
   * POST: Thêm phim mới với upload hình ảnh
   * @param data - Thông tin phim mới
   * @returns Promise<Movie>
   */
  async themPhimUploadHinh(data: ThemPhimRequest): Promise<Movie> {
    // Validate required fields
    if (!data.tenPhim?.trim()) {
      throw new Error("Tên phim không được để trống");
    }
    if (!data.hinhAnh) {
      throw new Error("Vui lòng chọn hình ảnh phim");
    }

    const formData = new FormData();
    formData.append("tenPhim", data.tenPhim.trim());
    formData.append("biDanh", this.buildSlug(data.tenPhim));
    formData.append("trailer", data.trailer || "");
    formData.append("moTa", data.moTa || "");
    formData.append("ngayKhoiChieu", this.formatNgayKhoiChieu(data.ngayKhoiChieu));
    formData.append("sapChieu", String(Boolean(data.sapChieu)));
    formData.append("dangChieu", String(Boolean(data.dangChieu)));
    formData.append("hot", String(Boolean(data.hot)));
    formData.append("danhGia", String(Number(data.danhGia) || 0));
    formData.append("maNhom", data.maNhom || MA_NHOM);
    formData.append("File", data.hinhAnh);

    // Debug log
    console.log("=== ThemPhimUploadHinh FormData ===");
    for (const pair of formData.entries()) {
      console.log(pair[0] + ': ' + (pair[1] instanceof File ? `File: ${pair[1].name} (${pair[1].size} bytes)` : pair[1]));
    }

    // Don't manually set Content-Type for FormData - let axios handle it with boundary
    const response = await api.post<ApiResponse<Movie>>(
      "/QuanLyPhim/ThemPhimUploadHinh",
      formData
    );
    return response.data.content;
  }

  /**
   * POST: Cập nhật phim với upload hình ảnh
   * @param data - Thông tin phim cập nhật
   * @returns Promise<Movie>
   */
  async capNhatPhimUpload(data: CapNhatPhimRequest): Promise<Movie> {
    // Validate required fields
    if (!data.maPhim) {
      throw new Error("Mã phim không được để trống");
    }
    if (!data.tenPhim?.trim()) {
      throw new Error("Tên phim không được để trống");
    }
    if (!data.hinhAnh) {
      throw new Error("Vui lòng chọn hình ảnh phim");
    }

    const formData = new FormData();
    formData.append("maPhim", String(data.maPhim));
    formData.append("tenPhim", data.tenPhim.trim());
    formData.append("biDanh", this.buildSlug(data.tenPhim));
    formData.append("trailer", data.trailer || "");
    formData.append("moTa", data.moTa || "");
    formData.append("ngayKhoiChieu", this.formatNgayKhoiChieu(data.ngayKhoiChieu));
    formData.append("sapChieu", String(Boolean(data.sapChieu)));
    formData.append("dangChieu", String(Boolean(data.dangChieu)));
    formData.append("hot", String(Boolean(data.hot)));
    formData.append("danhGia", String(Number(data.danhGia) || 0));
    formData.append("maNhom", data.maNhom || MA_NHOM);
    formData.append("File", data.hinhAnh);

    // Debug log
    console.log("=== CapNhatPhimUpload FormData ===");
    console.log("🎬 Mã phim:", data.maPhim);
    for (const pair of formData.entries()) {
      console.log(pair[0] + ': ' + (pair[1] instanceof File ? `File: ${pair[1].name} (${pair[1].size} bytes)` : pair[1]));
    }

    // Don't manually set Content-Type for FormData - let axios handle it with boundary
    const response = await api.post<ApiResponse<Movie>>(
      "/QuanLyPhim/CapNhatPhimUpload",
      formData
    );
    return response.data.content;
  }

  /**
   * POST: Thêm phim (không upload hình)
   * @param data - Thông tin phim
   * @returns Promise<Movie>
   */
  async themPhim(data: Omit<Movie, "maPhim">): Promise<Movie> {
    const response = await api.post<ApiResponse<Movie>>("/QuanLyPhim", {
      ...data,
      biDanh: this.buildSlug(data.tenPhim),
      ngayKhoiChieu: this.formatNgayKhoiChieu(data.ngayKhoiChieu),
    });
    return response.data.content;
  }

  /**
   * PUT: Cập nhật phim (không upload hình)
   * @param data - Thông tin phim cập nhật
   * @returns Promise<Movie>
   */
  async capNhatPhim(data: Movie): Promise<Movie> {
    const response = await api.put<ApiResponse<Movie>>("/QuanLyPhim/XP", {
      ...data,
      biDanh: this.buildSlug(data.tenPhim),
      ngayKhoiChieu: this.formatNgayKhoiChieu(data.ngayKhoiChieu),
    });
    return response.data.content;
  }

  /**
   * DELETE: Xóa phim
   * @param maPhim - Mã phim cần xóa
   * @returns Promise<string>
   */
  async xoaPhim(maPhim: number): Promise<string> {
    const response = await api.delete<ApiResponse<string>>("/QuanLyPhim/XoaPhim", {
      params: { MaPhim: maPhim },
    });
    return response.data.message;
  }
}

export default new QuanLyPhimService();
