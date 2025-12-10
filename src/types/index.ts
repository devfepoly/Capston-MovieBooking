// Global type definitions for the Movie Booking project

export interface Movie {
    maPhim: number;
    tenPhim: string;
    biDanh: string;
    trailer: string;
    hinhAnh: string;
    moTa: string;
    maNhom: string;
    ngayKhoiChieu: string;
    danhGia: number;
    hot?: boolean;
    dangChieu?: boolean;
    sapChieu?: boolean;
}

export interface User {
    taiKhoan: string;
    hoTen: string;
    email: string;
    soDt: string;
    maNhom: string;
    maLoaiNguoiDung: string;
    accessToken: string;
}

export interface LoginCredentials {
    taiKhoan: string;
    matKhau: string;
}

export interface RegisterData {
    taiKhoan: string;
    matKhau: string;
    email: string;
    soDt: string;
    maNhom: string;
    hoTen: string;
}

export interface ApiResponse<T = unknown> {
    statusCode: number;
    message: string;
    content: T;
    dateTime: string;
}export interface ApiError {
    statusCode: number;
    message: string;
    content: string;
}

export type UserRole = "QuanTri" | "KhachHang";

// Banner types
export interface Banner {
    maBanner: number;
    maPhim: number;
    hinhAnh: string;
}

// Cinema System types
export interface HeThongRap {
    maHeThongRap: string;
    tenHeThongRap: string;
    biDanh?: string;
    logo: string;
}

export interface CumRap {
    maCumRap: string;
    tenCumRap: string;
    diaChi: string;
    danhSachRap?: RapChieuPhim[];
}

export interface RapChieuPhim {
    maRap: number;
    tenRap: string;
}

export interface HeThongRapWithCumRap extends HeThongRap {
    lstCumRap: CumRap[];
}

// Movie Schedule types
export interface LichChieuPhim {
    maLichChieu: number;
    maRap: number;
    tenRap: string;
    ngayChieuGioChieu: string;
    giaVe: number;
    thoiLuong?: number;
}

export interface CumRapWithLichChieu extends CumRap {
    danhSachPhim: MovieWithSchedule[];
}

export interface MovieWithSchedule extends Movie {
    lstLichChieuTheoPhim: LichChieuPhim[];
}

export interface HeThongRapWithSchedule extends HeThongRap {
    lstCumRap: CumRapWithLichChieu[];
}

// Booking types
export interface Ghe {
    maGhe: number;
    tenGhe: string;
    maRap: number;
    loaiGhe: "Thuong" | "Vip";
    stt: string;
    giaVe: number;
    daDat: boolean;
    taiKhoanNguoiDat: string | null;
}

export interface ThongTinPhongVe {
    thongTinPhim: {
        maLichChieu: number;
        tenCumRap: string;
        tenRap: string;
        diaChi: string;
        tenPhim: string;
        hinhAnh: string;
        ngayChieu: string;
        gioChieu: string;
    };
    danhSachGhe: Ghe[];
}

export interface DatVeRequest {
    maLichChieu: number;
    danhSachVe: {
        maGhe: number;
        giaVe: number;
    }[];
}

export interface TaoLichChieuRequest {
    maPhim: number;
    ngayChieuGioChieu: string;
    maRap: number;
    giaVe: number;
}

// Movie Management types
export interface ThemPhimRequest {
    tenPhim: string;
    trailer: string;
    moTa: string;
    ngayKhoiChieu: string;
    sapChieu: boolean;
    dangChieu: boolean;
    hot: boolean;
    danhGia: number;
    maNhom: string;
    hinhAnh: File;
}

export interface CapNhatPhimRequest extends Omit<ThemPhimRequest, 'hinhAnh'> {
    maPhim: number;
    hinhAnh?: File;
}

export interface MovieDetailWithSchedule extends Movie {
    heThongRapChieu: HeThongRapWithSchedule[];
}

// Pagination types
export interface PaginationParams {
    soTrang: number;
    soPhanTuTrenTrang: number;
}

export interface PaginatedResponse<T> {
    currentPage: number;
    count: number;
    totalPages: number;
    totalCount: number;
    items: T[];
}

// User Management types
export interface ThongTinNguoiDung extends User {
    matKhau: string;
}

export interface CapNhatNguoiDungRequest {
    taiKhoan: string;
    matKhau: string;
    email: string;
    soDt: string;
    maNhom: string;
    maLoaiNguoiDung: string;
    hoTen: string;
}

export interface LoaiNguoiDung {
    maLoaiNguoiDung: string;
    tenLoai: string;
}

export interface ThongTinDatVe {
    danhSachGhe: {
        maHeThongRap: string;
        tenHeThongRap: string;
        maCumRap: string;
        tenCumRap: string;
        maRap: number;
        tenRap: string;
        maGhe: number;
        tenGhe: string;
    }[];
    maVe: number;
    ngayDat: string;
    tenPhim: string;
    hinhAnh: string;
    giaVe: number;
}

export interface RootState {
    listMovieReducer: {
        movies: Movie[];
        loading: boolean;
        error: string | null;
    };
    detailMovieReducer: {
        movie: Movie | null;
        loading: boolean;
        error: string | null;
    };
    authReducer: {
        user: User | null;
        loading: boolean;
        error: string | null;
    };
    addUser: {
        loading: boolean;
        error: string | null;
        success: boolean;
    };
}
