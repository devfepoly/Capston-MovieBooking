import { useEffect } from "react";
import Movie from "./Movie";
import { fetchListMovie } from "./slice";
import { useDispatch, useSelector } from "react-redux";
import Loader from "@/components/Loading";

export default function ListMovie() {
  const dispatch = useDispatch();
  const state = useSelector((state) => state.listMovieReducer);

  useEffect(() => {
    dispatch(fetchListMovie());
  }, []);

  const renderListMovie = () => {
    const { data } = state;
    return data?.map((movie) => <Movie key={movie.maPhim} data={movie} />);
  };

  if (state.loading) return <Loader />;

  return (
    <div className="container mx-auto grid grid-cols-4 gap-10">
      {renderListMovie()}
    </div>
  );
}
