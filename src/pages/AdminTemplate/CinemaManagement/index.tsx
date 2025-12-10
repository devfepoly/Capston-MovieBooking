import { useEffect, useMemo, useState } from "react";
import { useFormik } from "formik";
import Loading from "@/components/Loading";
import { useAppDispatch, useAppSelector } from "@/hooks/useRedux";
import {
    layThongTinHeThongRap,
    layThongTinCumRapTheoHeThong,
    layThongTinLichChieuHeThongRap,
} from "@/store/quanLyRap.slice";
import { taoLichChieu } from "@/store/quanLyDatVe.slice";

export default function CinemaManagement() {
    const dispatch = useAppDispatch();
    const { heThongRap, cumRapTheoHeThong, lichChieuHeThongRap, loading, error } =
        useAppSelector((state) => state.quanLyRap);
    const { loading: scheduling, success: scheduleSuccess, error: scheduleError } =
        useAppSelector((state) => state.quanLyDatVe);

    const [selectedSystem, setSelectedSystem] = useState<string>("");
    const [selectedCluster, setSelectedCluster] = useState<string>("");
    const [selectedMovieId, setSelectedMovieId] = useState<number | null>(null);

    useEffect(() => {
        dispatch(layThongTinHeThongRap());
        dispatch(layThongTinLichChieuHeThongRap("GP01"));
    }, [dispatch]);

    useEffect(() => {
        if (selectedSystem) {
            dispatch(layThongTinCumRapTheoHeThong(selectedSystem));
        }
    }, [dispatch, selectedSystem]);

    const clusters = useMemo(() => {
        return cumRapTheoHeThong;
    }, [cumRapTheoHeThong]);

    const movies = useMemo(() => {
        if (!selectedCluster) return [];
        const clusterData = lichChieuHeThongRap
            .flatMap((sys) => sys.lstCumRap)
            .find((cr) => cr.maCumRap === selectedCluster);
        return clusterData?.danhSachPhim || [];
    }, [lichChieuHeThongRap, selectedCluster]);

    const formik = useFormik({
        initialValues: {
            maPhim: "",
            maRap: "",
            ngayChieuGioChieu: "",
            giaVe: 75000,
        },
        onSubmit: async (values, { resetForm }) => {
            console.log("🎬 === FORM SUBMIT - TẠO LỊCH CHIẾU ===");
            console.log("📝 Form values:", values);

            // Validate trước khi gửi
            if (!values.maPhim || values.maPhim === "") {
                alert("❌ Vui lòng chọn phim!");
                return;
            }
            if (!values.maRap || values.maRap === "") {
                alert("❌ Vui lòng chọn rạp!");
                return;
            }
            if (!values.ngayChieuGioChieu || values.ngayChieuGioChieu === "") {
                alert("❌ Vui lòng chọn ngày giờ chiếu!");
                return;
            }
            if (!values.giaVe || Number(values.giaVe) <= 0) {
                alert("❌ Giá vé phải lớn hơn 0!");
                return;
            }

            const payload = {
                maPhim: Number(values.maPhim),
                maRap: Number(values.maRap),
                ngayChieuGioChieu: values.ngayChieuGioChieu,
                giaVe: Number(values.giaVe),
            };

            console.log("📤 Payload sẽ gửi:", payload);
            console.log("🔍 Kiểm tra types:");
            console.log("  - maPhim:", typeof payload.maPhim, "=", payload.maPhim);
            console.log("  - maRap:", typeof payload.maRap, "=", payload.maRap);
            console.log("  - ngayChieuGioChieu:", typeof payload.ngayChieuGioChieu, "=", payload.ngayChieuGioChieu);
            console.log("  - giaVe:", typeof payload.giaVe, "=", payload.giaVe);

            try {
                const result = await dispatch(taoLichChieu(payload)).unwrap();
                console.log("✅ Tạo lịch chiếu thành công:", result);
                alert(`✅ Tạo lịch chiếu thành công!`);
                resetForm();
            } catch (err: unknown) {
                console.error("❌ Lỗi tạo lịch chiếu:", err);
                const error = err as { response?: { data?: { content?: string } }; message?: string };
                const errorMsg = error?.response?.data?.content || error?.message || "Lỗi không xác định";
                alert(`❌ Lỗi: ${errorMsg}`);
            }
        },
    });

    const filteredShowtimes = useMemo(() => {
        if (!selectedMovieId) return [];
        const allClusters = lichChieuHeThongRap.flatMap((sys) => sys.lstCumRap);
        const cluster = allClusters.find((c) => c.danhSachPhim.some((p) => p.maPhim === selectedMovieId));
        const movie = cluster?.danhSachPhim.find((p) => p.maPhim === selectedMovieId);
        return movie?.lstLichChieuTheoPhim || [];
    }, [lichChieuHeThongRap, selectedMovieId]);

    if (loading && heThongRap.length === 0) return <Loading />;

    return (
        <div className="space-y-6 text-slate-900">
            <div className="flex flex-col gap-2">
                <p className="text-sm uppercase tracking-[0.2em] text-slate-500">Rạp & lịch</p>
                <h1 className="text-3xl font-bold text-slate-900">Quản lý rạp</h1>
                <p className="text-slate-500">Chọn hệ thống rạp, xem suất chiếu và tạo lịch mới.</p>
            </div>

            {(error || scheduleError) && (
                <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl">
                    {error || scheduleError}
                </div>
            )}
            {scheduleSuccess && (
                <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-xl">
                    Tạo lịch chiếu thành công
                </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <section className="bg-white rounded-2xl shadow-sm border border-slate-100 p-5 space-y-4">
                    <div>
                        <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Bước 1</p>
                        <h2 className="text-lg font-semibold text-slate-900">Chọn hệ thống rạp</h2>
                    </div>
                    <div className="space-y-2">
                        <select
                            value={selectedSystem}
                            onChange={(e) => {
                                setSelectedSystem(e.target.value);
                                setSelectedCluster("");
                                setSelectedMovieId(null);
                            }}
                            className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                        >
                            <option value="">Chọn hệ thống</option>
                            {heThongRap.map((sys) => (
                                <option key={sys.maHeThongRap} value={sys.maHeThongRap}>
                                    {sys.tenHeThongRap}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div>
                        <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Bước 2</p>
                        <h2 className="text-lg font-semibold text-slate-900">Chọn cụm rạp</h2>
                    </div>
                    <div className="space-y-2">
                        <select
                            value={selectedCluster}
                            onChange={(e) => {
                                setSelectedCluster(e.target.value);
                                setSelectedMovieId(null);
                            }}
                            disabled={!selectedSystem}
                            className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 disabled:opacity-50"
                        >
                            <option value="">Chọn cụm rạp</option>
                            {clusters.map((cluster) => (
                                <option key={cluster.maCumRap} value={cluster.maCumRap}>
                                    {cluster.tenCumRap}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div>
                        <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Bước 3</p>
                        <h2 className="text-lg font-semibold text-slate-900">Chọn phim</h2>
                    </div>
                    <div className="space-y-2">
                        <select
                            value={selectedMovieId ?? ""}
                            onChange={(e) => setSelectedMovieId(Number(e.target.value))}
                            disabled={!selectedCluster}
                            className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 disabled:opacity-50"
                        >
                            <option value="">Chọn phim</option>
                            {movies.map((movie) => (
                                <option key={movie.maPhim} value={movie.maPhim}>
                                    {movie.tenPhim}
                                </option>
                            ))}
                        </select>
                    </div>
                </section>

                <section className="bg-white rounded-2xl shadow-sm border border-slate-100 p-5 space-y-4 lg:col-span-2">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Lịch chiếu</p>
                            <h2 className="text-lg font-semibold text-slate-900">Các suất hiện có</h2>
                        </div>
                        <span className="text-xs text-slate-500">{filteredShowtimes.length} suất</span>
                    </div>

                    {filteredShowtimes.length === 0 ? (
                        <div className="p-4 rounded-xl border border-slate-100 text-slate-500">
                            Chọn phim để xem lịch chiếu.
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                            {filteredShowtimes.map((show) => (
                                <div
                                    key={show.maLichChieu}
                                    className="p-4 rounded-xl border border-slate-100 shadow-xs bg-slate-50/60"
                                >
                                    <p className="text-sm font-semibold text-slate-900">{show.tenRap}</p>
                                    <p className="text-sm text-slate-600">
                                        {new Date(show.ngayChieuGioChieu).toLocaleString("vi-VN")}
                                    </p>
                                    <p className="text-xs text-slate-500">Giá: {show.giaVe.toLocaleString("vi-VN")}đ</p>
                                </div>
                            ))}
                        </div>
                    )}

                    <div className="border-t border-slate-100 pt-4">
                        <p className="text-xs uppercase tracking-[0.2em] text-slate-500 mb-3">Tạo lịch mới</p>
                        <form onSubmit={formik.handleSubmit} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3 items-end">
                            <div className="space-y-2">
                                <label className="text-sm font-semibold text-slate-700">Phim</label>
                                <select
                                    name="maPhim"
                                    value={formik.values.maPhim}
                                    onChange={formik.handleChange}
                                    required
                                    className="w-full px-3 py-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500"
                                >
                                    <option value="">Chọn phim</option>
                                    {movies.map((movie) => (
                                        <option key={movie.maPhim} value={movie.maPhim}>
                                            {movie.tenPhim}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div className="space-y-2">
                                <label className="text-sm font-semibold text-slate-700">Rạp</label>
                                <select
                                    name="maRap"
                                    value={formik.values.maRap}
                                    onChange={formik.handleChange}
                                    required
                                    className="w-full px-3 py-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500"
                                >
                                    <option value="">Chọn rạp</option>
                                    {clusters
                                        .find((c) => c.maCumRap === selectedCluster)?.danhSachRap?.map((rap) => (
                                            <option key={rap.maRap} value={rap.maRap}>
                                                {rap.tenRap}
                                            </option>
                                        ))}
                                </select>
                            </div>

                            <div className="space-y-2">
                                <label className="text-sm font-semibold text-slate-700">Ngày giờ chiếu</label>
                                <input
                                    type="datetime-local"
                                    name="ngayChieuGioChieu"
                                    value={formik.values.ngayChieuGioChieu}
                                    onChange={formik.handleChange}
                                    required
                                    className="w-full px-3 py-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500"
                                />
                            </div>

                            <div className="space-y-2">
                                <label className="text-sm font-semibold text-slate-700">Giá vé</label>
                                <input
                                    type="number"
                                    name="giaVe"
                                    min={50000}
                                    step={5000}
                                    value={formik.values.giaVe}
                                    onChange={formik.handleChange}
                                    required
                                    className="w-full px-3 py-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500"
                                />
                            </div>

                            <div className="md:col-span-2 lg:col-span-4 flex justify-end gap-3">
                                <button
                                    type="button"
                                    onClick={() => formik.resetForm()}
                                    className="px-4 py-2.5 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50"
                                >
                                    Xóa dữ liệu
                                </button>
                                <button
                                    type="submit"
                                    disabled={scheduling}
                                    className="px-5 py-2.5 rounded-xl bg-slate-900 text-white hover:bg-slate-800 shadow-sm disabled:opacity-60"
                                >
                                    {scheduling ? "Đang tạo..." : "Tạo lịch"}
                                </button>
                            </div>
                        </form>
                    </div>
                </section>
            </div>
        </div>
    );
}