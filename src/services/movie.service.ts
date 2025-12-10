// ========================================
// MOVIE MANAGEMENT SERVICE
// ========================================
// Handles all movie-related API calls
// Operations: CRUD for movies, banners, schedules

import apiClient, { MA_NHOM } from "./api.client";
import {
    ApiResponse,
    Movie,
    Banner,
    PaginationParams,
    PaginatedResponse,
    ThemPhimRequest,
    CapNhatPhimRequest
} from "@/types";

class MovieService {
    // ========================================
    // BANNER OPERATIONS
    // ========================================

    /**
     * Get list of banners
     */
    async getBanners(): Promise<Banner[]> {
        const response = await apiClient.get<ApiResponse<Banner[]>>(
            "/QuanLyPhim/LayDanhSachBanner"
        );
        return response.data.content;
    }

    // ========================================
    // MOVIE LIST OPERATIONS
    // ========================================

    /**
     * Get list of movies
     */
    async getMovies(maNhom?: string): Promise<Movie[]> {
        const response = await apiClient.get<ApiResponse<Movie[]>>(
            "/QuanLyPhim/LayDanhSachPhim",
            {
                params: { maNhom: maNhom || MA_NHOM }
            }
        );
        return response.data.content;
    }

    /**
     * Get paginated list of movies
     */
    async getMoviesPaginated(params: PaginationParams & { maNhom?: string }): Promise<PaginatedResponse<Movie>> {
        const response = await apiClient.get<ApiResponse<PaginatedResponse<Movie>>>(
            "/QuanLyPhim/LayDanhSachPhimPhanTrang",
            {
                params: {
                    maNhom: params.maNhom || MA_NHOM,
                    soTrang: params.soTrang || 1,
                    soPhanTuTrenTrang: params.soPhanTuTrenTrang || 10
                }
            }
        );
        return response.data.content;
    }

    /**
     * Get movies by date range
     */
    async getMoviesByDate(params: PaginationParams & {
        maNhom?: string;
        tuNgay?: string;
        denNgay?: string;
    }): Promise<PaginatedResponse<Movie>> {
        const response = await apiClient.get<ApiResponse<PaginatedResponse<Movie>>>(
            "/QuanLyPhim/LayDanhSachPhimTheoNgay",
            {
                params: {
                    maNhom: params.maNhom || MA_NHOM,
                    soTrang: params.soTrang || 1,
                    soPhanTuTrenTrang: params.soPhanTuTrenTrang || 10,
                    tuNgay: params.tuNgay,
                    denNgay: params.denNgay
                }
            }
        );
        return response.data.content;
    }

    /**
     * Get movie details by ID
     */
    async getMovieById(maPhim: number): Promise<Movie> {
        const response = await apiClient.get<ApiResponse<Movie>>(
            "/QuanLyPhim/LayThongTinPhim",
            {
                params: { MaPhim: maPhim }
            }
        );
        return response.data.content;
    }

    // ========================================
    // MOVIE CRUD OPERATIONS (ADMIN ONLY)
    // ========================================

    /**
     * Create new movie with image upload
     * @requires Admin authentication
     */
    async createMovie(data: ThemPhimRequest): Promise<string> {
        // Validate data
        this.validateMovieData(data);

        // Create FormData
        const formData = new FormData();
        formData.append("tenPhim", data.tenPhim);
        formData.append("trailer", data.trailer);
        formData.append("moTa", data.moTa);
        formData.append("ngayKhoiChieu", data.ngayKhoiChieu);
        formData.append("sapChieu", String(data.sapChieu));
        formData.append("dangChieu", String(data.dangChieu));
        formData.append("hot", String(data.hot));
        formData.append("danhGia", String(data.danhGia));
        formData.append("maNhom", data.maNhom);

        if (data.hinhAnh) {
            formData.append("File", data.hinhAnh, data.hinhAnh.name);
        }

        console.log("🎬 Creating movie:", data.tenPhim);

        const response = await apiClient.post<ApiResponse<string>>(
            "/QuanLyPhim/ThemPhimUploadHinh",
            formData,
            {
                headers: {
                    "Content-Type": "multipart/form-data"
                }
            }
        );

        console.log("✅ Movie created successfully");
        return response.data.message;
    }

    /**
     * Update existing movie
     * @requires Admin authentication
     */
    async updateMovie(data: CapNhatPhimRequest): Promise<string> {
        // Validate data
        this.validateMovieUpdateData(data);

        const formData = new FormData();
        formData.append("maPhim", String(data.maPhim));
        formData.append("tenPhim", data.tenPhim);
        formData.append("trailer", data.trailer);
        formData.append("moTa", data.moTa);
        formData.append("ngayKhoiChieu", data.ngayKhoiChieu);
        formData.append("sapChieu", String(data.sapChieu));
        formData.append("dangChieu", String(data.dangChieu));
        formData.append("hot", String(data.hot));
        formData.append("danhGia", String(data.danhGia));
        formData.append("maNhom", data.maNhom);

        if (data.hinhAnh) {
            formData.append("File", data.hinhAnh, data.hinhAnh.name);
        }

        console.log("📝 Updating movie:", data.maPhim);

        const response = await apiClient.post<ApiResponse<string>>(
            "/QuanLyPhim/CapNhatPhimUpload",
            formData,
            {
                headers: {
                    "Content-Type": "multipart/form-data"
                }
            }
        );

        console.log("✅ Movie updated successfully");
        return response.data.message;
    }

    /**
     * Delete movie by ID
     * @requires Admin authentication
     */
    async deleteMovie(maPhim: number): Promise<string> {
        if (!maPhim || maPhim <= 0) {
            throw new Error("Mã phim không hợp lệ");
        }

        console.log("🗑️ Deleting movie:", maPhim);

        const response = await apiClient.delete<ApiResponse<string>>(
            "/QuanLyPhim/XoaPhim",
            {
                params: { MaPhim: maPhim }
            }
        );

        console.log("✅ Movie deleted successfully");
        return response.data.message;
    }

    // ========================================
    // VALIDATION HELPERS
    // ========================================

    private validateMovieData(data: ThemPhimRequest): void {
        const errors: string[] = [];

        if (!data.tenPhim || data.tenPhim.trim().length === 0) {
            errors.push("Tên phim không được để trống");
        }

        if (!data.trailer || data.trailer.trim().length === 0) {
            errors.push("Trailer không được để trống");
        }

        if (!data.moTa || data.moTa.trim().length === 0) {
            errors.push("Mô tả không được để trống");
        }

        if (!data.ngayKhoiChieu) {
            errors.push("Ngày khởi chiếu không được để trống");
        }

        if (data.danhGia < 0 || data.danhGia > 10) {
            errors.push("Đánh giá phải từ 0-10");
        }

        if (!data.hinhAnh) {
            errors.push("Hình ảnh không được để trống");
        }

        if (errors.length > 0) {
            throw new Error(errors.join(", "));
        }
    }

    private validateMovieUpdateData(data: CapNhatPhimRequest): void {
        const errors: string[] = [];

        if (!data.maPhim || data.maPhim <= 0) {
            errors.push("Mã phim không hợp lệ");
        }

        if (!data.tenPhim || data.tenPhim.trim().length === 0) {
            errors.push("Tên phim không được để trống");
        }

        if (!data.trailer || data.trailer.trim().length === 0) {
            errors.push("Trailer không được để trống");
        }

        if (!data.moTa || data.moTa.trim().length === 0) {
            errors.push("Mô tả không được để trống");
        }

        if (!data.ngayKhoiChieu) {
            errors.push("Ngày khởi chiếu không được để trống");
        }

        if (data.danhGia < 0 || data.danhGia > 10) {
            errors.push("Đánh giá phải từ 0-10");
        }

        if (errors.length > 0) {
            throw new Error(errors.join(", "));
        }
    }
}

// ========================================
// EXPORT SINGLETON
// ========================================

export default new MovieService();
