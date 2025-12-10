import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderWithProviders, screen } from '@/test/test-utils';
import Navbar from './index';

// Mock useNavigate
const mockNavigate = vi.fn();
vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom');
  return {
    ...actual,
    useNavigate: () => mockNavigate,
    useLocation: () => ({ pathname: '/' }),
  };
});

describe('Navbar Component', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders logo correctly', () => {
    renderWithProviders(<Navbar />);
    // The logo appears in both desktop and mobile drawer
    const logos = screen.getAllByText('CYBERCINEMA');
    expect(logos.length).toBeGreaterThan(0);
  });

  it('renders navigation items', () => {
    renderWithProviders(<Navbar />);
    const navItems = screen.getAllByText('Trang chủ');
    expect(navItems.length).toBeGreaterThan(0);
  });

  it('renders login button when user is not logged in', () => {
    renderWithProviders(<Navbar />);
    const loginButtons = screen.getAllByText('Đăng nhập');
    expect(loginButtons.length).toBeGreaterThan(0);
  });

  it('renders user avatar when logged in', () => {
    const preloadedState = {
      quanLyNguoiDung: {
        user: {
          taiKhoan: 'testuser',
          hoTen: 'Test User',
          email: 'test@test.com',
          soDT: '123456789',
          soDt: '123456789',
          maNhom: 'GP01',
          maLoaiNguoiDung: 'KhachHang',
          accessToken: 'test-token',
        },
        userInfo: null,
        danhSachNguoiDung: [],
        paginatedUsers: null,
        loaiNguoiDung: [],
        thongTinDatVe: null,
        loading: false,
        error: null,
        success: false,
      },
    };
    renderWithProviders(<Navbar />, { preloadedState });
    // Avatar shows first letter of name
    expect(screen.getByText('T')).toBeInTheDocument();
  });

  it('renders mobile menu button', () => {
    renderWithProviders(<Navbar />);
    // Mobile menu button should be present
    const menuButtons = screen.getAllByRole('button');
    expect(menuButtons.length).toBeGreaterThan(0);
  });
});
