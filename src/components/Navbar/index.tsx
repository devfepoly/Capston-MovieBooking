import React, { useState, useEffect } from 'react';
import {
  AppBar,
  Toolbar,
  Typography,
  Button,
  IconButton,
  Box,
  Menu,
  MenuItem,
  Avatar,
  InputBase,
  Drawer,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Divider,
  Badge,
  useScrollTrigger,
  Slide
} from '@mui/material';
import {
  Search,
  Notifications,
  Menu as MenuIcon,
  Home,
  Movie,
  Theaters,
  Person,
  Login,
  Logout,
  Dashboard,
  Close
} from '@mui/icons-material';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAppSelector, useAppDispatch } from '@/hooks/useRedux';
import { dangXuat } from '@/store/quanLyNguoiDung.slice';

interface Props {
  window?: () => Window;
  children: React.ReactElement;
}

function HideOnScroll(props: Props) {
  const { children, window } = props;
  const trigger = useScrollTrigger({
    target: window ? window() : undefined,
  });

  return (
    <Slide appear={false} direction="down" in={!trigger}>
      {children}
    </Slide>
  );
}

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [scrolled, setScrolled] = useState(false);

  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useAppDispatch();
  const { user } = useAppSelector(state => state.quanLyNguoiDung);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 50);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleProfileMenuOpen = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  const handleLogout = () => {
    dispatch(dangXuat());
    handleMenuClose();
    navigate('/');
  };

  const navItems = [
    { label: 'Trang chủ', path: '/', icon: <Home /> },
    { label: 'Phim', path: '/movies', icon: <Movie /> },
    { label: 'Lịch chiếu', path: '/cinema-schedule', icon: <Theaters /> },
  ];

  const drawer = (
    <Box className="w-64 h-full bg-secondary">
      <Box className="flex items-center justify-between p-4">
        <Typography variant="h6" className="text-primary font-bold">
          CYBERCINEMA
        </Typography>
        <IconButton onClick={() => setMobileOpen(false)} className="text-white">
          <Close />
        </IconButton>
      </Box>
      <Divider className="bg-gray-700" />
      <List>
        {navItems.map((item) => (
          <ListItem
            key={item.path}
            component={Link}
            to={item.path}
            onClick={() => setMobileOpen(false)}
            className={`hover:bg-primary/20 ${location.pathname === item.path ? 'bg-primary/30' : ''}`}
          >
            <ListItemIcon className="text-white min-w-[40px]">
              {item.icon}
            </ListItemIcon>
            <ListItemText primary={item.label} className="text-white" />
          </ListItem>
        ))}
      </List>
      <Divider className="bg-gray-700" />
      {user ? (
        <List>
          <ListItem component={Link} to="/profile" onClick={() => setMobileOpen(false)} className="hover:bg-primary/20">
            <ListItemIcon className="text-white min-w-[40px]">
              <Person />
            </ListItemIcon>
            <ListItemText primary="Tài khoản" className="text-white" />
          </ListItem>
          {user.maLoaiNguoiDung === 'QuanTri' && (
            <ListItem component={Link} to="/admin" onClick={() => setMobileOpen(false)} className="hover:bg-primary/20">
              <ListItemIcon className="text-white min-w-[40px]">
                <Dashboard />
              </ListItemIcon>
              <ListItemText primary="Quản trị" className="text-white" />
            </ListItem>
          )}
          <ListItem onClick={handleLogout} className="hover:bg-primary/20 cursor-pointer">
            <ListItemIcon className="text-white min-w-[40px]">
              <Logout />
            </ListItemIcon>
            <ListItemText primary="Đăng xuất" className="text-white" />
          </ListItem>
        </List>
      ) : (
        <List>
          <ListItem component={Link} to="/auth" onClick={() => setMobileOpen(false)} className="hover:bg-primary/20">
            <ListItemIcon className="text-white min-w-[40px]">
              <Login />
            </ListItemIcon>
            <ListItemText primary="Đăng nhập" className="text-white" />
          </ListItem>
        </List>
      )}
    </Box>
  );

  return (
    <>
      <HideOnScroll>
        <AppBar
          position="fixed"
          className={`transition-all duration-300 ${scrolled ? 'bg-secondary shadow-lg' : 'bg-transparent'}`}
          elevation={scrolled ? 4 : 0}
        >
          <Toolbar className="container mx-auto">
            {/* Mobile menu button */}
            <IconButton
              edge="start"
              className="mr-2 text-white lg:hidden"
              onClick={() => setMobileOpen(true)}
            >
              <MenuIcon />
            </IconButton>

            {/* Logo */}
            <Link to="/" className="flex items-center mr-8">
              <Typography
                variant="h5"
                className="text-primary font-bold tracking-wider"
                sx={{ fontFamily: 'Bebas Neue, sans-serif' }}
              >
                CYBERCINEMA
              </Typography>
            </Link>

            {/* Desktop Navigation */}
            <Box className="hidden lg:flex items-center gap-1 flex-1">
              {navItems.map((item) => (
                <Button
                  key={item.path}
                  component={Link}
                  to={item.path}
                  className={`text-white hover:text-primary transition-colors ${location.pathname === item.path ? 'text-primary' : ''
                    }`}
                  startIcon={item.icon}
                >
                  {item.label}
                </Button>
              ))}
            </Box>

            {/* Right side actions */}
            <Box className="flex items-center gap-2">
              {/* Search */}
              <Box
                className={`flex items-center transition-all duration-300 ${searchOpen ? 'bg-secondary/80 border border-gray-600 rounded' : ''
                  }`}
              >
                {searchOpen && (
                  <InputBase
                    placeholder="Tìm kiếm phim..."
                    className="text-white px-3 w-48"
                    autoFocus
                    onBlur={() => setSearchOpen(false)}
                  />
                )}
                <IconButton
                  className="text-white"
                  onClick={() => setSearchOpen(!searchOpen)}
                >
                  <Search />
                </IconButton>
              </Box>

              {/* Notifications */}
              <IconButton className="text-white hidden sm:flex">
                <Badge badgeContent={3} color="error">
                  <Notifications />
                </Badge>
              </IconButton>

              {/* User Menu */}
              {user ? (
                <>
                  <IconButton onClick={handleProfileMenuOpen}>
                    <Avatar
                      alt={user.hoTen}
                      className="w-8 h-8 bg-primary"
                    >
                      {user.hoTen?.charAt(0).toUpperCase()}
                    </Avatar>
                  </IconButton>
                  <Menu
                    anchorEl={anchorEl}
                    open={Boolean(anchorEl)}
                    onClose={handleMenuClose}
                    PaperProps={{
                      className: 'bg-secondary-light border border-gray-700 mt-2'
                    }}
                  >
                    <Box className="px-4 py-2 border-b border-gray-700">
                      <Typography variant="subtitle1" className="text-white font-semibold">
                        {user.hoTen}
                      </Typography>
                      <Typography variant="body2" className="text-gray-400">
                        {user.email}
                      </Typography>
                    </Box>
                    <MenuItem
                      component={Link}
                      to="/profile"
                      onClick={handleMenuClose}
                      className="text-white hover:bg-primary/20"
                    >
                      <Person className="mr-3" /> Tài khoản
                    </MenuItem>
                    {user.maLoaiNguoiDung === 'QuanTri' && (
                      <MenuItem
                        component={Link}
                        to="/admin"
                        onClick={handleMenuClose}
                        className="text-white hover:bg-primary/20"
                      >
                        <Dashboard className="mr-3" /> Quản trị
                      </MenuItem>
                    )}
                    <Divider className="bg-gray-700" />
                    <MenuItem onClick={handleLogout} className="text-red-400 hover:bg-red-900/20">
                      <Logout className="mr-3" /> Đăng xuất
                    </MenuItem>
                  </Menu>
                </>
              ) : (
                <Button
                  component={Link}
                  to="/auth"
                  variant="contained"
                  color="primary"
                  className="hidden sm:flex"
                >
                  Đăng nhập
                </Button>
              )}
            </Box>
          </Toolbar>
        </AppBar>
      </HideOnScroll>

      {/* Mobile Drawer */}
      <Drawer
        variant="temporary"
        open={mobileOpen}
        onClose={() => setMobileOpen(false)}
        ModalProps={{ keepMounted: true }}
      >
        {drawer}
      </Drawer>

      {/* Spacer for fixed AppBar */}
      <Toolbar />
    </>
  );
}
