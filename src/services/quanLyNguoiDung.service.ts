import api, { MA_NHOM } from "./api";
import {
  ApiResponse,
  User,
  LoginCredentials,
  RegisterData,
  ThongTinNguoiDung,
  CapNhatNguoiDungRequest,
  LoaiNguoiDung,
  ThongTinDatVe,
  PaginationParams,
  PaginatedResponse,
} from "@/types";

/**
 * Service for User Management (QuanLyNguoiDung)
 */
class QuanLyNguoiDungService {
  /**
   * POST: Đăng nhập
   * @param credentials - Thông tin đăng nhập
   * @returns Promise<User>
   */
  async dangNhap(credentials: LoginCredentials): Promise<User> {
    const response = await api.post<ApiResponse<User>>(
      "/QuanLyNguoiDung/DangNhap",
      credentials
    );
    return response.data.content;
  }

  /**
   * POST: Đăng ký
   * @param data - Thông tin đăng ký
   * @returns Promise<User>
   */
  async dangKy(data: RegisterData): Promise<User> {
    const response = await api.post<ApiResponse<User>>(
      "/QuanLyNguoiDung/DangKy",
      data
    );
    return response.data.content;
  }

  /**
   * GET: Lấy danh sách loại người dùng
   * @returns Promise<LoaiNguoiDung[]>
   */
  async layDanhSachLoaiNguoiDung(): Promise<LoaiNguoiDung[]> {
    const response = await api.get<ApiResponse<LoaiNguoiDung[]>>(
      "/QuanLyNguoiDung/LayDanhSachLoaiNguoiDung"
    );
    return response.data.content;
  }

  /**
   * GET: Lấy danh sách người dùng
   * @param maNhom - Mã nhóm (optional)
   * @returns Promise<ThongTinNguoiDung[]>
   */
  async layDanhSachNguoiDung(maNhom?: string): Promise<ThongTinNguoiDung[]> {
    const response = await api.get<ApiResponse<ThongTinNguoiDung[]>>(
      "/QuanLyNguoiDung/LayDanhSachNguoiDung",
      {
        params: maNhom ? { MaNhom: maNhom } : undefined,
      }
    );
    return response.data.content;
  }

  /**
   * GET: Lấy danh sách người dùng phân trang
   * @param params - Pagination parameters
   * @returns Promise<PaginatedResponse<ThongTinNguoiDung>>
   */
  async layDanhSachNguoiDungPhanTrang(
    params: PaginationParams & { maNhom?: string }
  ): Promise<PaginatedResponse<ThongTinNguoiDung>> {
    const response = await api.get<ApiResponse<PaginatedResponse<ThongTinNguoiDung>>>(
      "/QuanLyNguoiDung/LayDanhSachNguoiDungPhanTrang",
      {
        params: {
          MaNhom: params.maNhom || MA_NHOM,
          soTrang: params.soTrang,
          soPhanTuTrenTrang: params.soPhanTuTrenTrang,
        },
      }
    );
    return response.data.content;
  }

  /**
   * GET: Tìm kiếm người dùng
   * @param tuKhoa - Từ khóa tìm kiếm
   * @param maNhom - Mã nhóm (optional)
   * @returns Promise<ThongTinNguoiDung[]>
   */
  async timKiemNguoiDung(
    tuKhoa: string,
    maNhom?: string
  ): Promise<ThongTinNguoiDung[]> {
    const response = await api.get<ApiResponse<ThongTinNguoiDung[]>>(
      "/QuanLyNguoiDung/TimKiemNguoiDung",
      {
        params: {
          tuKhoa,
          MaNhom: maNhom || MA_NHOM,
        },
      }
    );
    return response.data.content;
  }

  /**
   * GET: Tìm kiếm người dùng phân trang
   * @param tuKhoa - Từ khóa tìm kiếm
   * @param params - Pagination parameters
   * @returns Promise<PaginatedResponse<ThongTinNguoiDung>>
   */
  async timKiemNguoiDungPhanTrang(
    tuKhoa: string,
    params: PaginationParams & { maNhom?: string }
  ): Promise<PaginatedResponse<ThongTinNguoiDung>> {
    const response = await api.get<ApiResponse<PaginatedResponse<ThongTinNguoiDung>>>(
      "/QuanLyNguoiDung/TimKiemNguoiDungPhanTrang",
      {
        params: {
          tuKhoa,
          MaNhom: params.maNhom || MA_NHOM,
          soTrang: params.soTrang,
          soPhanTuTrenTrang: params.soPhanTuTrenTrang,
        },
      }
    );
    return response.data.content;
  }

  /**
   * GET: Lấy thông tin tài khoản
   * @returns Promise<User>
   */
  async layThongTinTaiKhoan(): Promise<User> {
    const response = await api.post<ApiResponse<User>>(
      "/QuanLyNguoiDung/ThongTinTaiKhoan"
    );
    return response.data.content;
  }

  /**
   * POST: Lấy thông tin người dùng theo tài khoản
   * @param taiKhoan - Tài khoản người dùng
   * @returns Promise<ThongTinNguoiDung>
   */
  async layThongTinNguoiDung(taiKhoan: string): Promise<ThongTinNguoiDung> {
    const response = await api.post<ApiResponse<ThongTinNguoiDung>>(
      "/QuanLyNguoiDung/LayThongTinNguoiDung",
      { taiKhoan }
    );
    return response.data.content;
  }

  /**
   * POST: Thêm người dùng
   * @param data - Thông tin người dùng
   * @returns Promise<ThongTinNguoiDung>
   */
  async themNguoiDung(data: Omit<ThongTinNguoiDung, 'accessToken'>): Promise<ThongTinNguoiDung> {
    const response = await api.post<ApiResponse<ThongTinNguoiDung>>(
      "/QuanLyNguoiDung/ThemNguoiDung",
      data
    );
    return response.data.content;
  }

  /**
   * PUT: Cập nhật thông tin người dùng
   * @param data - Thông tin cập nhật
   * @returns Promise<ThongTinNguoiDung>
   */
  async capNhatThongTinNguoiDung(
    data: CapNhatNguoiDungRequest
  ): Promise<ThongTinNguoiDung> {
    const response = await api.put<ApiResponse<ThongTinNguoiDung>>(
      "/QuanLyNguoiDung/CapNhatThongTinNguoiDung",
      data
    );
    return response.data.content;
  }

  /**
   * DELETE: Xóa người dùng
   * @param taiKhoan - Tài khoản cần xóa
   * @returns Promise<string>
   */
  async xoaNguoiDung(taiKhoan: string): Promise<string> {
    const response = await api.delete<ApiResponse<string>>(
      "/QuanLyNguoiDung/XoaNguoiDung",
      {
        params: { TaiKhoan: taiKhoan },
      }
    );
    return response.data.message;
  }

  /**
   * POST: Lấy thông tin đặt vé của người dùng
   * @param taiKhoan - Tài khoản (optional, lấy từ token nếu không truyền)
   * @returns Promise<ThongTinDatVe>
   */
  async layThongTinDatVe(taiKhoan?: string): Promise<ThongTinDatVe> {
    const response = await api.post<ApiResponse<ThongTinDatVe>>(
      "/QuanLyNguoiDung/ThongTinTaiKhoan",
      taiKhoan ? { taiKhoan } : undefined
    );
    return response.data.content;
  }
}

export default new QuanLyNguoiDungService();
