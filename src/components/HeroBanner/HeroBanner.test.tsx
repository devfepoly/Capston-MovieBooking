import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { renderWithProviders, screen, waitFor, act } from '@/test/test-utils';
import HeroBanner from './index';
import { Movie } from '@/types';

const mockMovies: Movie[] = [
  {
    maPhim: 1,
    tenPhim: 'Phim Banner 1',
    biDanh: 'phim-banner-1',
    trailer: 'https://youtube.com/1',
    hinhAnh: 'https://example.com/1.jpg',
    moTa: 'Mô tả phim banner 1',
    maNhom: 'GP01',
    ngayKhoiChieu: '2024-01-01',
    danhGia: 9,
    hot: true,
    dangChieu: true,
    sapChieu: false,
  },
  {
    maPhim: 2,
    tenPhim: 'Phim Banner 2',
    biDanh: 'phim-banner-2',
    trailer: 'https://youtube.com/2',
    hinhAnh: 'https://example.com/2.jpg',
    moTa: 'Mô tả phim banner 2',
    maNhom: 'GP01',
    ngayKhoiChieu: '2024-02-01',
    danhGia: 8,
    hot: false,
    dangChieu: false,
    sapChieu: true,
  },
];

describe('HeroBanner Component', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('renders first movie by default', () => {
    renderWithProviders(<HeroBanner movies={mockMovies} autoPlay={false} />);
    expect(screen.getByText('Phim Banner 1')).toBeInTheDocument();
  });

  it('renders movie title as h1', () => {
    renderWithProviders(<HeroBanner movies={mockMovies} autoPlay={false} />);
    const heading = screen.getByRole('heading', { level: 1 });
    expect(heading).toHaveTextContent('Phim Banner 1');
  });

  it('shows Dang chieu badge for current movies', () => {
    renderWithProviders(<HeroBanner movies={mockMovies} autoPlay={false} />);
    expect(screen.getByText('Đang chiếu')).toBeInTheDocument();
  });

  it('shows movie rating', () => {
    renderWithProviders(<HeroBanner movies={mockMovies} autoPlay={false} />);
    expect(screen.getByText('9')).toBeInTheDocument();
    expect(screen.getByText('/10')).toBeInTheDocument();
  });

  it('returns null when movies array is empty', () => {
    const { container } = renderWithProviders(<HeroBanner movies={[]} />);
    expect(container.firstChild).toBeNull();
  });

  it('renders navigation buttons', () => {
    renderWithProviders(<HeroBanner movies={mockMovies} autoPlay={false} />);
    const buttons = screen.getAllByRole('button');
    expect(buttons.length).toBeGreaterThanOrEqual(2);
  });

  it('auto-plays and changes movie after interval', async () => {
    vi.useRealTimers();
    renderWithProviders(<HeroBanner movies={mockMovies} autoPlay={true} interval={3000} />);

    expect(screen.getByText('Phim Banner 1')).toBeInTheDocument();

    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 3200));
    });

    await waitFor(() => {
      expect(screen.getByText('Phim Banner 2')).toBeInTheDocument();
    });
  });

  it('does not auto-play when autoPlay is false', () => {
    renderWithProviders(<HeroBanner movies={mockMovies} autoPlay={false} />);

    expect(screen.getByText('Phim Banner 1')).toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(10000);
    });

    // Should still show first movie
    expect(screen.getByText('Phim Banner 1')).toBeInTheDocument();
  });

  it('renders link to movie details', () => {
    renderWithProviders(<HeroBanner movies={mockMovies} autoPlay={false} />);
    const links = screen.getAllByRole('link');
    expect(links.length).toBeGreaterThan(0);
  });

  it('shows movie description', () => {
    renderWithProviders(<HeroBanner movies={mockMovies} autoPlay={false} />);
    expect(screen.getByText(/Mô tả phim banner 1/i)).toBeInTheDocument();
  });
});
