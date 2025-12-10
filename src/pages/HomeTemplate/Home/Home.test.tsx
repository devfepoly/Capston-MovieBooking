import { describe, it, expect, vi } from 'vitest';
import { renderWithProviders, screen, createTestStore } from '@/test/test-utils';
import type { RootState } from '@/test/test-utils';
import Home from './index';
import { Movie } from '@/types';

// Mock child components to simplify testing
vi.mock('@/components/HeroBanner', () => ({
  default: function MockHeroBanner({ movies }: { movies: Movie[] }) {
    return <div data-testid="hero-banner">HeroBanner - {movies.length} movies</div>;
  },
}));

vi.mock('@/components/MovieCarousel', () => ({
  default: function MockMovieCarousel({ title, movies }: { title: string; movies: Movie[] }) {
    return <div data-testid="movie-carousel">{title} - {movies.length} movies</div>;
  },
}));

vi.mock('@/components/MovieGrid', () => ({
  default: function MockMovieGrid({ title, movies }: { title: string; movies: Movie[] }) {
    return <div data-testid="movie-grid">{title} - {movies.length} movies</div>;
  },
}));

vi.mock('@/components/Navbar', () => ({
  default: function MockNavbar() {
    return <div data-testid="navbar">Navbar</div>;
  },
}));

vi.mock('@/components/Footer', () => ({
  default: function MockFooter() {
    return <div data-testid="footer">Footer</div>;
  },
}));

const mockMovies: Movie[] = [
  {
    maPhim: 1,
    tenPhim: 'Test Movie 1',
    biDanh: 'test-movie-1',
    trailer: 'https://youtube.com/1',
    hinhAnh: 'https://example.com/1.jpg',
    moTa: 'Description 1',
    maNhom: 'GP01',
    ngayKhoiChieu: '2024-01-01',
    danhGia: 9,
    hot: true,
    dangChieu: true,
    sapChieu: false,
  },
  {
    maPhim: 2,
    tenPhim: 'Test Movie 2',
    biDanh: 'test-movie-2',
    trailer: 'https://youtube.com/2',
    hinhAnh: 'https://example.com/2.jpg',
    moTa: 'Description 2',
    maNhom: 'GP01',
    ngayKhoiChieu: '2024-12-01',
    danhGia: 8,
    hot: false,
    dangChieu: false,
    sapChieu: true,
  },
];

const baseState: Partial<RootState> = {
  quanLyPhim: {
    banners: [],
    movies: mockMovies,
    movieDetail: null,
    selectedMovie: null,
    paginatedMovies: null,
    loading: false,
    error: null,
    success: false,
  },
};

const renderHome = (state: Partial<RootState> = baseState) => {
  const store = createTestStore(state);
  vi.spyOn(store, 'dispatch').mockImplementation(() => ({ type: 'noop' } as unknown as ReturnType<typeof store.dispatch>));
  return renderWithProviders(<Home />, { store });
};

describe('Home Page', () => {

  it('renders Navbar component', () => {
    renderHome();
    expect(screen.getByTestId('navbar')).toBeInTheDocument();
  });

  it('renders HeroBanner component', () => {
    renderHome();
    expect(screen.getByTestId('hero-banner')).toBeInTheDocument();
  });

  it('renders Footer component', () => {
    renderHome();
    expect(screen.getByTestId('footer')).toBeInTheDocument();
  });

  it('renders movie carousels', () => {
    renderHome();
    const carousels = screen.getAllByTestId('movie-carousel');
    expect(carousels.length).toBeGreaterThan(0);
  });

  it('displays loading skeleton when loading', () => {
    const loadingState: Partial<RootState> = {
      ...baseState,
      quanLyPhim: {
        ...(baseState.quanLyPhim as RootState['quanLyPhim']),
        loading: true,
      },
    };
    renderHome(loadingState);
    const skeleton = document.querySelector('.MuiSkeleton-root');
    expect(skeleton).toBeInTheDocument();
  });

  it('renders promotions section', () => {
    renderHome();
    expect(screen.getByText(/ưu đãi đặc biệt/i)).toBeInTheDocument();
  });

  it('filters movies by dangChieu status', () => {
    renderHome();
    // Check that carousel titles are rendered
    expect(screen.getByText(/Phim Đang Chiếu/i)).toBeInTheDocument();
  });

  it('filters movies by sapChieu status', () => {
    renderHome();
    expect(screen.getByText(/Phim Sắp Chiếu/i)).toBeInTheDocument();
  });

  it('displays Top 10 movies section', () => {
    renderHome();
    expect(screen.getByText(/Top 10/i)).toBeInTheDocument();
  });
});
