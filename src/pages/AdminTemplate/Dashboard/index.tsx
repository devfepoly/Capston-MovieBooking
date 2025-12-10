import { useEffect, useMemo } from "react";
import Loading from "@/components/Loading";
import { useAppDispatch, useAppSelector } from "@/hooks/useRedux";
import {
  layDanhSachPhimPhanTrang,
  layDanhSachPhim,
} from "@/store/quanLyPhim.slice";
import {
  layThongTinHeThongRap,
  layThongTinLichChieuHeThongRap,
} from "@/store/quanLyRap.slice";

export default function Dashboard() {
  const dispatch = useAppDispatch();
  const { paginatedMovies, movies, loading: movieLoading } = useAppSelector(
    (state) => state.quanLyPhim
  );
  const {
    heThongRap,
    lichChieuHeThongRap,
    loading: rapLoading,
  } = useAppSelector((state) => state.quanLyRap);

  useEffect(() => {
    dispatch(layDanhSachPhim("GP01"));
    dispatch(
      layDanhSachPhimPhanTrang({ soTrang: 1, soPhanTuTrenTrang: 8, maNhom: "GP01" })
    );
    dispatch(layThongTinHeThongRap());
    dispatch(layThongTinLichChieuHeThongRap("GP01"));
  }, [dispatch]);

  const loading = movieLoading || rapLoading;

  const metrics = useMemo(() => {
    const totalMovies = paginatedMovies?.totalCount || movies.length || 0;
    const totalSystems = heThongRap.length;
    const totalShowtimes = lichChieuHeThongRap.reduce((acc, system) => {
      const showtimeCount = system.lstCumRap.reduce((sum, cluster) => {
        const filmCount = cluster.danhSachPhim.reduce(
          (filmSum, film) => filmSum + (film.lstLichChieuTheoPhim?.length || 0),
          0
        );
        return sum + filmCount;
      }, 0);
      return acc + showtimeCount;
    }, 0);

    return {
      totalMovies,
      totalSystems,
      totalShowtimes,
    };
  }, [heThongRap.length, lichChieuHeThongRap, movies.length, paginatedMovies?.totalCount]);

  const topMovies = (paginatedMovies?.items || movies).slice(0, 5);

  if (loading) return <Loading />;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2">
        <p className="text-sm uppercase tracking-[0.2em] text-slate-500">Tổng quan</p>
        <h1 className="text-3xl font-bold text-slate-900">Bảng điều khiển</h1>
        <p className="text-slate-500">Theo dõi nhanh phim, rạp và lịch chiếu.</p>
      </div>

      <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <StatCard
          title="Phim đang quản lý"
          value={metrics.totalMovies}
          accent="from-indigo-500 to-indigo-600"
          helper="Đếm theo API GP01"
        />
        <StatCard
          title="Hệ thống rạp"
          value={metrics.totalSystems}
          accent="from-emerald-500 to-emerald-600"
          helper="Tổng số cụm rạp được tải"
        />
        <StatCard
          title="Suất chiếu khả dụng"
          value={metrics.totalShowtimes}
          accent="from-amber-500 to-orange-500"
          helper="Số suất chiếu trong các cụm"
        />
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <section className="lg:col-span-2 bg-white rounded-2xl shadow-sm border border-slate-100 p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Top phim</p>
              <h2 className="text-xl font-semibold text-slate-900">Đánh giá cao</h2>
            </div>
            <span className="text-sm text-slate-500">Theo danh sách hiện tại</span>
          </div>
          <div className="divide-y divide-slate-100">
            {topMovies.map((movie) => (
              <div key={movie.maPhim} className="py-3 flex items-center gap-4">
                <img
                  src={movie.hinhAnh}
                  alt={movie.tenPhim}
                  className="h-14 w-10 rounded-lg object-cover border border-slate-100"
                />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-slate-900 truncate">{movie.tenPhim}</p>
                  <p className="text-xs text-slate-500 truncate">{movie.moTa}</p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-semibold text-amber-600">{movie.danhGia} ⭐</p>
                  <p className="text-xs text-slate-500">{new Date(movie.ngayKhoiChieu).toLocaleDateString("vi-VN")}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="bg-white rounded-2xl shadow-sm border border-slate-100 p-5 space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Rạp</p>
              <h2 className="text-lg font-semibold text-slate-900">Tải nhanh</h2>
            </div>
            <span className="text-xs text-slate-500">{heThongRap.length} hệ thống</span>
          </div>
          <div className="space-y-3">
            {heThongRap.slice(0, 6).map((cinema) => (
              <div
                key={cinema.maHeThongRap}
                className="flex items-center gap-3 p-3 rounded-xl border border-slate-100 hover:border-slate-200 transition"
              >
                <div className="h-10 w-10 rounded-xl bg-slate-50 grid place-items-center">
                  <img src={cinema.logo} alt={cinema.tenHeThongRap} className="h-7 w-7 object-contain" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-slate-900 truncate">{cinema.tenHeThongRap}</p>
                  <p className="text-xs text-slate-500 truncate">{cinema.biDanh}</p>
                </div>
                <span className="text-xs text-slate-500">{cinema.maHeThongRap}</span>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}

function StatCard({
  title,
  value,
  helper,
  accent,
}: {
  title: string;
  value: number;
  helper: string;
  accent: string;
}) {
  return (
    <div className="bg-white border border-slate-100 rounded-2xl shadow-sm p-5 flex items-center gap-4">
      <div className={`h-12 w-12 rounded-xl bg-linear-to-br ${accent} text-white grid place-items-center font-semibold`}>
        {value}
      </div>
      <div className="flex-1">
        <p className="text-sm text-slate-500">{title}</p>
        <p className="text-xl font-semibold text-slate-900">{value.toLocaleString("vi-VN")}</p>
        <p className="text-xs text-slate-400">{helper}</p>
      </div>
    </div>
  );
}
