import { Box, Container, Grid, Typography, Link as MuiLink, IconButton, Divider } from '@mui/material';
import { Facebook, Twitter, Instagram, YouTube, Apple, Android, Email, Phone, LocationOn } from '@mui/icons-material';
import { Link } from 'react-router-dom';

export default function Footer() {
  const currentYear = new Date().getFullYear();

  const footerLinks = {
    company: [
      { label: 'Giới thiệu', path: '/about' },
      { label: 'Liên hệ', path: '/contact' },
      { label: 'Tuyển dụng', path: '/careers' },
      { label: 'Tin tức', path: '/news' },
    ],
    support: [
      { label: 'Hướng dẫn đặt vé', path: '/guide' },
      { label: 'Câu hỏi thường gặp', path: '/faq' },
      { label: 'Điều khoản sử dụng', path: '/terms' },
      { label: 'Chính sách bảo mật', path: '/privacy' },
    ],
    cinemas: [
      { label: 'BHD Star', path: '/cinema/bhd' },
      { label: 'CGV', path: '/cinema/cgv' },
      { label: 'Galaxy Cinema', path: '/cinema/galaxy' },
      { label: 'Lotte Cinema', path: '/cinema/lotte' },
    ],
  };

  const socialLinks = [
    { icon: <Facebook />, url: 'https://facebook.com', label: 'Facebook' },
    { icon: <Twitter />, url: 'https://twitter.com', label: 'Twitter' },
    { icon: <Instagram />, url: 'https://instagram.com', label: 'Instagram' },
    { icon: <YouTube />, url: 'https://youtube.com', label: 'YouTube' },
  ];

  return (
    <Box
      component="footer"
      className="bg-secondary border-t border-gray-800 mt-16"
    >
      <Container maxWidth="xl" className="py-12">
        <Grid container spacing={6}>
          {/* Logo & Description */}
          <Grid size={{ xs: 12, md: 4 }}>
            <Typography
              variant="h4"
              className="text-primary font-bold mb-4"
              sx={{ fontFamily: 'Bebas Neue, sans-serif' }}
            >
              CYBERCINEMA
            </Typography>
            <Typography variant="body2" className="text-gray-400 mb-6 max-w-sm">
              Hệ thống đặt vé xem phim trực tuyến hàng đầu Việt Nam.
              Đặt vé nhanh chóng, tiện lợi với nhiều ưu đãi hấp dẫn.
            </Typography>

            {/* Social Links */}
            <Box className="flex gap-2">
              {socialLinks.map((social) => (
                <IconButton
                  key={social.label}
                  component="a"
                  href={social.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-gray-400 hover:text-primary border border-gray-700 hover:border-primary"
                  size="small"
                >
                  {social.icon}
                </IconButton>
              ))}
            </Box>
          </Grid>

          {/* Company Links */}
          <Grid size={{ xs: 6, sm: 4, md: 2 }}>
            <Typography variant="subtitle1" className="text-white font-semibold mb-4">
              Về chúng tôi
            </Typography>
            <Box className="flex flex-col gap-2">
              {footerLinks.company.map((link) => (
                <MuiLink
                  key={link.path}
                  component={Link}
                  to={link.path}
                  className="text-gray-400 hover:text-primary transition-colors"
                  underline="none"
                >
                  {link.label}
                </MuiLink>
              ))}
            </Box>
          </Grid>

          {/* Support Links */}
          <Grid size={{ xs: 6, sm: 4, md: 2 }}>
            <Typography variant="subtitle1" className="text-white font-semibold mb-4">
              Hỗ trợ
            </Typography>
            <Box className="flex flex-col gap-2">
              {footerLinks.support.map((link) => (
                <MuiLink
                  key={link.path}
                  component={Link}
                  to={link.path}
                  className="text-gray-400 hover:text-primary transition-colors"
                  underline="none"
                >
                  {link.label}
                </MuiLink>
              ))}
            </Box>
          </Grid>

          {/* Cinema Links */}
          <Grid size={{ xs: 6, sm: 4, md: 2 }}>
            <Typography variant="subtitle1" className="text-white font-semibold mb-4">
              Rạp chiếu
            </Typography>
            <Box className="flex flex-col gap-2">
              {footerLinks.cinemas.map((link) => (
                <MuiLink
                  key={link.path}
                  component={Link}
                  to={link.path}
                  className="text-gray-400 hover:text-primary transition-colors"
                  underline="none"
                >
                  {link.label}
                </MuiLink>
              ))}
            </Box>
          </Grid>

          {/* Contact & Download */}
          <Grid size={{ xs: 6, sm: 4, md: 2 }}>
            <Typography variant="subtitle1" className="text-white font-semibold mb-4">
              Liên hệ
            </Typography>
            <Box className="flex flex-col gap-3 text-gray-400">
              <Box className="flex items-center gap-2">
                <Phone fontSize="small" className="text-primary" />
                <Typography variant="body2">1900 1234</Typography>
              </Box>
              <Box className="flex items-center gap-2">
                <Email fontSize="small" className="text-primary" />
                <Typography variant="body2">support@cybercinema.vn</Typography>
              </Box>
              <Box className="flex items-start gap-2">
                <LocationOn fontSize="small" className="text-primary mt-0.5" />
                <Typography variant="body2">
                  123 Nguyễn Văn Linh, Q.7, TP.HCM
                </Typography>
              </Box>
            </Box>

            {/* App Download */}
            <Typography variant="subtitle2" className="text-white font-semibold mt-6 mb-3">
              Tải ứng dụng
            </Typography>
            <Box className="flex gap-2">
              <IconButton className="text-gray-400 hover:text-white border border-gray-700 hover:border-white">
                <Apple />
              </IconButton>
              <IconButton className="text-gray-400 hover:text-white border border-gray-700 hover:border-white">
                <Android />
              </IconButton>
            </Box>
          </Grid>
        </Grid>

        <Divider className="bg-gray-800 my-8" />

        {/* Copyright */}
        <Box className="flex flex-col md:flex-row justify-between items-center gap-4">
          <Typography variant="body2" className="text-gray-500">
            © {currentYear} CyberCinema. All rights reserved.
          </Typography>
          <Box className="flex gap-4">
            <MuiLink href="#" className="text-gray-500 hover:text-gray-400 text-sm" underline="none">
              Điều khoản sử dụng
            </MuiLink>
            <MuiLink href="#" className="text-gray-500 hover:text-gray-400 text-sm" underline="none">
              Chính sách bảo mật
            </MuiLink>
            <MuiLink href="#" className="text-gray-500 hover:text-gray-400 text-sm" underline="none">
              Cookie
            </MuiLink>
          </Box>
        </Box>
      </Container>
    </Box>
  );
}
