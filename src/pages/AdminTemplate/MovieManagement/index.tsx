import { useEffect, useMemo, useState, ChangeEvent } from "react";
import { useFormik } from "formik";
import { useAppDispatch, useAppSelector } from "@/hooks/useRedux";
import {
  layDanhSachPhimPhanTrang,
  xoaPhim,
  clearSuccess,
  clearError,
  themPhimUploadHinh,
  capNhatPhimUpload,
} from "@/store/quanLyPhim.slice";
import Loading from "@/components/Loading";
import { canPerformCRUD, getCurrentUser } from "@/utils/auth";
import AuthDebugger from "@/components/AuthDebugger";

type ModalMode = "create" | "edit";

type MovieFormValues = {
  tenPhim: string;
  trailer: string;
  moTa: string;
  ngayKhoiChieu: string;
  sapChieu: boolean;
  dangChieu: boolean;
  hot: boolean;
  danhGia: number | string;
  maNhom: string;
  File: File | null;
};

const DEFAULT_FORM: MovieFormValues = {
  tenPhim: "",
  trailer: "",
  moTa: "",
  ngayKhoiChieu: "",
  sapChieu: false,
  dangChieu: true,
  hot: false,
  danhGia: 5,
  maNhom: "GP01",
  File: null,
};

const MovieManagement = () => {
  const dispatch = useAppDispatch();

  const { paginatedMovies, loading, error, success } = useAppSelector(
    (state) => state.quanLyPhim
  );

  const [currentPage, setCurrentPage] = useState(1);
  const [searchTerm, setSearchTerm] = useState("");
  const [modalMode, setModalMode] = useState<ModalMode>("create");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [filePreview, setFilePreview] = useState<string | null>(null);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const itemsPerPage = 10;

  useEffect(() => {
    dispatch(
      layDanhSachPhimPhanTrang({
        soTrang: currentPage,
        soPhanTuTrenTrang: itemsPerPage,
        maNhom: "GP01",
      })
    );
  }, [dispatch, currentPage]);

  const formik = useFormik<MovieFormValues>({
    enableReinitialize: true,
    initialValues:
      modalMode === "edit" && selectedId
        ? (() => {
          const movie = paginatedMovies?.items.find((m) => m.maPhim === selectedId);
          if (!movie) return DEFAULT_FORM;
          return {
            tenPhim: movie.tenPhim,
            trailer: movie.trailer,
            moTa: movie.moTa,
            ngayKhoiChieu: movie.ngayKhoiChieu.slice(0, 10),
            sapChieu: Boolean(movie.sapChieu),
            dangChieu: Boolean(movie.dangChieu),
            hot: Boolean(movie.hot),
            danhGia: movie.danhGia,
            maNhom: movie.maNhom,
            File: null,
          } as MovieFormValues;
        })()
        : DEFAULT_FORM,
    onSubmit: async (values, { resetForm }) => {
      try {
        // Check authentication and permissions
        const authCheck = canPerformCRUD();
        if (!authCheck.canDo) {
          alert(`🔒 ${authCheck.reason}`);
          return;
        }

        // Validate before submission
        if (!formik.values.File) {
          alert("⚠️ Vui lòng chọn hình ảnh phim");
          return;
        }

        if (!values.tenPhim?.trim()) {
          alert("⚠️ Tên phim không được để trống");
          return;
        }

        if (!values.ngayKhoiChieu) {
          alert("⚠️ Vui lòng chọn ngày khởi chiếu");
          return;
        }

        const payload = {
          ...values,
          danhGia: Number(values.danhGia) || 0,
          ngayKhoiChieu: values.ngayKhoiChieu,
        };

        const user = getCurrentUser();
        console.log(`=== ${modalMode === "create" ? "Thêm" : "Cập nhật"} phim ===`);
        console.log("User:", user?.taiKhoan, "Role:", user?.maLoaiNguoiDung);
        console.log("Payload:", payload);

        if (modalMode === "create") {
          await dispatch(
            themPhimUploadHinh({
              ...payload,
              hinhAnh: formik.values.File,
            })
          ).unwrap();
          alert("✅ Thêm phim thành công!");
        } else if (modalMode === "edit" && selectedId) {
          await dispatch(
            capNhatPhimUpload({
              ...payload,
              maPhim: selectedId,
              hinhAnh: formik.values.File,
            })
          ).unwrap();
          alert("✅ Cập nhật phim thành công!");
        }

        resetForm();
        setFilePreview(null);
      } catch (err: unknown) {
        console.error("❌ Lỗi CRUD:", err);
        const error = err as { response?: { data?: { content?: string; message?: string } }; message?: string };
        const errorMsg = error?.response?.data?.content || error?.response?.data?.message || error?.message || "Có lỗi xảy ra";
        alert(`❌ ${errorMsg}\n\nKiểm tra Console (F12) để xem chi tiết lỗi!`);
      }
    },
  });

  useEffect(() => {
    if (success) {
      dispatch(clearSuccess());
      setIsModalOpen(false);
      setFilePreview(null);
      formik.resetForm({ values: DEFAULT_FORM });
      dispatch(
        layDanhSachPhimPhanTrang({
          soTrang: currentPage,
          soPhanTuTrenTrang: itemsPerPage,
          maNhom: "GP01",
        })
      );
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [success, dispatch, currentPage]);

  useEffect(() => {
    if (error) {
      setTimeout(() => {
        dispatch(clearError());
      }, 2500);
    }
  }, [error, dispatch]);

  const filteredMovies = useMemo(() => {
    const items = paginatedMovies?.items || [];
    if (!searchTerm.trim()) return items;
    const keyword = searchTerm.toLowerCase();
    return items.filter(
      (movie) =>
        movie.tenPhim.toLowerCase().includes(keyword) ||
        movie.moTa.toLowerCase().includes(keyword) ||
        String(movie.maPhim).includes(keyword)
    );
  }, [paginatedMovies?.items, searchTerm]);

  const handleDelete = async (maPhim: number, tenPhim: string) => {
    if (window.confirm(`Bạn có chắc chắn muốn xóa phim "${tenPhim}"?`)) {
      try {
        console.log("🗑️ Đang xóa phim:", maPhim, tenPhim);
        await dispatch(xoaPhim(maPhim)).unwrap();
        console.log("✅ Xóa phim thành công!");
        alert(`✅ Đã xóa phim "${tenPhim}" thành công!`);

        // Reload danh sách phim
        dispatch(
          layDanhSachPhimPhanTrang({
            soTrang: currentPage,
            soPhanTuTrenTrang: itemsPerPage,
            maNhom: "GP01",
          })
        );
      } catch (err: unknown) {
        console.error("❌ Lỗi xóa phim:", err);
        const error = err as { response?: { data?: { content?: string; message?: string } }; message?: string };
        const errorMsg = error?.response?.data?.content || error?.response?.data?.message || error?.message || "Không thể xóa phim";
        alert(`❌ Lỗi: ${errorMsg}\n\nCó thể do:\n- Phim đang có lịch chiếu\n- Không có quyền xóa\n- Phim không tồn tại`);
      }
    }
  };

  const openCreateModal = () => {
    setModalMode("create");
    setSelectedId(null);
    setIsModalOpen(true);
    formik.resetForm({ values: DEFAULT_FORM });
    setFilePreview(null);
  };

  const openEditModal = (maPhim: number) => {
    setModalMode("edit");
    setSelectedId(maPhim);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setFilePreview(null);
    formik.resetForm({ values: DEFAULT_FORM });
  };

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.currentTarget.files?.[0];
    if (file) {
      formik.setFieldValue("File", file);
      setFilePreview(URL.createObjectURL(file));
    }
  };

  const safeStart = paginatedMovies
    ? (currentPage - 1) * itemsPerPage + 1
    : 0;
  const safeEnd = paginatedMovies
    ? Math.min(currentPage * itemsPerPage, paginatedMovies.totalCount)
    : 0;

  if (loading && !paginatedMovies) return <Loading />;

  const checkAuth = () => {
    const authStatus = canPerformCRUD();
    const user = getCurrentUser();

    if (authStatus.canDo) {
      alert(`✅ Đã đăng nhập\n\nTài khoản: ${user?.taiKhoan}\nQuyền: ${user?.maLoaiNguoiDung}\nToken: ${user?.accessToken?.substring(0, 30)}...`);
    } else {
      alert(`❌ ${authStatus.reason}`);
    }
  };

  return (
    <>
      <AuthDebugger />
      <div className="space-y-4">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="text-sm uppercase tracking-[0.2em] text-slate-500">Nội dung</p>
            <h1 className="text-3xl font-bold text-slate-900">Quản lý phim</h1>
            <p className="text-slate-500">CRUD đầy đủ với upload hình và phân trang.</p>
          </div>
          <div className="flex gap-3 w-full md:w-auto">
            <button
              onClick={checkAuth}
              className="px-4 py-2.5 border border-slate-300 rounded-xl text-slate-700 hover:bg-slate-50 transition-colors font-medium"
              title="Kiểm tra trạng thái đăng nhập"
            >
              🔐 Kiểm tra Auth
            </button>
            <input
              type="text"
              placeholder="Tìm theo tên, mô tả, mã phim"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="flex-1 md:w-72 px-4 py-2.5 border border-slate-200 rounded-xl shadow-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
            />
            <button
              onClick={openCreateModal}
              className="px-4 py-2.5 rounded-xl bg-slate-900 text-white hover:bg-slate-800 shadow-sm"
            >
              + Thêm phim
            </button>
          </div>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl">
            {error}
          </div>
        )}

        {success && (
          <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-xl">
            Thao tác thành công
          </div>
        )}

        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden text-slate-900">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-100">
              <thead className="bg-slate-50">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase">Mã</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase">Phim</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase">Mô tả</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase">Khởi chiếu</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase">Đánh giá</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase">Trạng thái</th>
                  <th className="px-4 py-3 text-center text-xs font-semibold text-slate-500 uppercase">Hành động</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-slate-100">
                {filteredMovies.map((movie) => (
                  <tr key={movie.maPhim} className="hover:bg-slate-50">
                    <td className="px-4 py-3 text-sm font-semibold text-slate-900">{movie.maPhim}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <img
                          src={movie.hinhAnh}
                          alt={movie.tenPhim}
                          className="h-16 w-12 object-cover rounded-lg border border-slate-200"
                        />
                        <div>
                          <p className="text-sm font-semibold text-slate-900">{movie.tenPhim}</p>
                          <p className="text-xs text-slate-500">{movie.maNhom}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-sm text-slate-600 max-w-xs truncate">{movie.moTa}</td>
                    <td className="px-4 py-3 text-sm text-slate-600">
                      {new Date(movie.ngayKhoiChieu).toLocaleDateString("vi-VN")}
                    </td>
                    <td className="px-4 py-3 text-sm font-semibold text-amber-600">{movie.danhGia} ⭐</td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap gap-1">
                        {movie.hot && (
                          <span className="px-2 py-1 text-xs font-semibold rounded-lg bg-rose-50 text-rose-700">
                            Hot
                          </span>
                        )}
                        {movie.dangChieu && (
                          <span className="px-2 py-1 text-xs font-semibold rounded-lg bg-emerald-50 text-emerald-700">
                            Đang chiếu
                          </span>
                        )}
                        {movie.sapChieu && (
                          <span className="px-2 py-1 text-xs font-semibold rounded-lg bg-blue-50 text-blue-700">
                            Sắp chiếu
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-center">
                      <div className="flex items-center justify-center gap-2">
                        <button
                          onClick={() => openEditModal(movie.maPhim)}
                          className="px-3 py-2 text-sm font-semibold rounded-lg text-indigo-600 hover:bg-indigo-50"
                        >
                          Sửa
                        </button>
                        <button
                          onClick={() => handleDelete(movie.maPhim, movie.tenPhim)}
                          className="px-3 py-2 text-sm font-semibold rounded-lg text-rose-600 hover:bg-rose-50"
                        >
                          Xóa
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {paginatedMovies && paginatedMovies.totalPages > 1 && (
            <div className="bg-white px-4 py-3 flex items-center justify-between border-t border-slate-100">
              <div className="text-sm text-slate-600">
                Hiển thị {safeStart} - {safeEnd} / {paginatedMovies.totalCount} phim
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setCurrentPage((prev) => Math.max(1, prev - 1))}
                  disabled={currentPage === 1}
                  className="px-3 py-2 text-sm rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 disabled:opacity-50"
                >
                  ←
                </button>
                {Array.from({ length: paginatedMovies.totalPages }, (_, i) => i + 1).map(
                  (page) => (
                    <button
                      key={page}
                      onClick={() => setCurrentPage(page)}
                      className={`px-3 py-2 text-sm rounded-lg border ${page === currentPage
                        ? "border-indigo-500 bg-indigo-50 text-indigo-700"
                        : "border-slate-200 text-slate-600 hover:bg-slate-50"
                        }`}
                    >
                      {page}
                    </button>
                  )
                )}
                <button
                  onClick={() =>
                    setCurrentPage((prev) =>
                      Math.min(paginatedMovies.totalPages, prev + 1)
                    )
                  }
                  disabled={currentPage === paginatedMovies.totalPages}
                  className="px-3 py-2 text-sm rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 disabled:opacity-50"
                >
                  →
                </button>
              </div>
            </div>
          )}
        </div>

        {isModalOpen && (
          <div className="fixed inset-0 z-30 bg-slate-900/50 backdrop-blur-sm grid place-items-center p-4">
            <div className="bg-white rounded-2xl shadow-xl w-full max-w-3xl border border-slate-100">
              <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
                <div>
                  <p className="text-xs uppercase tracking-[0.2em] text-slate-500">{modalMode === "create" ? "Tạo mới" : "Cập nhật"}</p>
                  <h3 className="text-xl font-semibold text-slate-900">
                    {modalMode === "create" ? "Thêm phim mới" : "Chỉnh sửa phim"}
                  </h3>
                </div>
                <button
                  onClick={closeModal}
                  className="text-slate-500 hover:text-slate-800"
                  aria-label="Đóng"
                >
                  ✕
                </button>
              </div>

              <form onSubmit={formik.handleSubmit} className="px-6 py-5 space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-sm font-semibold text-slate-700" htmlFor="tenPhim">
                      Tên phim
                    </label>
                    <input
                      id="tenPhim"
                      name="tenPhim"
                      value={formik.values.tenPhim || ""}
                      onChange={(e) => formik.setFieldValue("tenPhim", e.target.value)}
                      className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                      autoFocus
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-semibold text-slate-700" htmlFor="trailer">
                      Trailer URL
                    </label>
                    <input
                      id="trailer"
                      name="trailer"
                      value={formik.values.trailer || ""}
                      onChange={(e) => formik.setFieldValue("trailer", e.target.value)}
                      className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                      required
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-semibold text-slate-700" htmlFor="moTa">
                    Mô tả
                  </label>
                  <textarea
                    id="moTa"
                    name="moTa"
                    value={formik.values.moTa || ""}
                    onChange={(e) => formik.setFieldValue("moTa", e.target.value)}
                    className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                    rows={3}
                    required
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-sm font-semibold text-slate-700" htmlFor="ngayKhoiChieu">
                      Ngày khởi chiếu
                    </label>
                    <input
                      type="date"
                      id="ngayKhoiChieu"
                      name="ngayKhoiChieu"
                      value={formik.values.ngayKhoiChieu || ""}
                      onChange={(e) => formik.setFieldValue("ngayKhoiChieu", e.target.value)}
                      className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-semibold text-slate-700" htmlFor="danhGia">
                      Đánh giá (0-10)
                    </label>
                    <input
                      type="number"
                      id="danhGia"
                      name="danhGia"
                      min={0}
                      max={10}
                      step={1}
                      value={formik.values.danhGia}
                      onChange={(e) => formik.setFieldValue("danhGia", e.target.value)}
                      className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                      required
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <label className="flex items-center gap-2 text-sm font-semibold text-slate-700">
                    <input
                      type="checkbox"
                      name="dangChieu"
                      checked={formik.values.dangChieu}
                      onChange={(e) => formik.setFieldValue("dangChieu", e.target.checked)}
                      className="h-4 w-4 text-indigo-600 border-slate-300 rounded"
                    />
                    Đang chiếu
                  </label>
                  <label className="flex items-center gap-2 text-sm font-semibold text-slate-700">
                    <input
                      type="checkbox"
                      name="sapChieu"
                      checked={formik.values.sapChieu}
                      onChange={(e) => formik.setFieldValue("sapChieu", e.target.checked)}
                      className="h-4 w-4 text-indigo-600 border-slate-300 rounded"
                    />
                    Sắp chiếu
                  </label>
                  <label className="flex items-center gap-2 text-sm font-semibold text-slate-700">
                    <input
                      type="checkbox"
                      name="hot"
                      checked={formik.values.hot}
                      onChange={(e) => formik.setFieldValue("hot", e.target.checked)}
                      className="h-4 w-4 text-indigo-600 border-slate-300 rounded"
                    />
                    Hot
                  </label>
                  <div className="flex items-center gap-2 text-sm font-semibold text-slate-700">
                    <span className="px-2 py-1 rounded-lg bg-slate-100 text-slate-700 text-xs">
                      Nhóm: {formik.values.maNhom}
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-sm font-semibold text-slate-700" htmlFor="File">
                      Hình ảnh phim {modalMode === "create" && <span className="text-rose-500">*</span>}
                    </label>
                    <input
                      id="File"
                      name="File"
                      type="file"
                      accept="image/*"
                      onChange={handleFileChange}
                      className="w-full text-sm text-slate-600"
                    />
                    <p className="text-xs text-slate-500">Chấp nhận jpg, png, webp.</p>
                  </div>
                  {filePreview && (
                    <div className="space-y-2">
                      <p className="text-sm font-semibold text-slate-700">Xem trước</p>
                      <img
                        src={filePreview}
                        alt="Preview"
                        className="h-40 w-full object-cover rounded-xl border border-slate-200"
                      />
                    </div>
                  )}
                </div>

                <div className="flex items-center justify-end gap-3 pt-2">
                  <button
                    type="button"
                    onClick={closeModal}
                    className="px-4 py-2.5 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50"
                  >
                    Hủy
                  </button>
                  <button
                    type="submit"
                    disabled={loading}
                    className="px-5 py-2.5 rounded-xl bg-slate-900 text-white hover:bg-slate-800 shadow-sm disabled:opacity-60"
                  >
                    {loading ? "Đang lưu..." : modalMode === "create" ? "Tạo phim" : "Cập nhật"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </>
  );
};

export default MovieManagement;
