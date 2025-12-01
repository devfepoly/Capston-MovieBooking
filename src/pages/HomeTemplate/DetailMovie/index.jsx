import { useParams } from "react-router-dom";
import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { fetchDetailMovie } from "./slice";
import Loader from "@/components/Loading";

export default function DetailMovie() {
  const params = useParams();
  const { id } = params;
  const dispatch = useDispatch();
  const state = useSelector((state) => state.detailMovieReducer);
  const { detail, schedule } = state.data || {};

  useEffect(() => {
    dispatch(fetchDetailMovie(id));
  }, [id]);

  if (state.loading) return <Loader />;

  return (
    <div>
      <h1>Detail Movie - {detail?.tenPhim}</h1>
    </div>
  );
}
