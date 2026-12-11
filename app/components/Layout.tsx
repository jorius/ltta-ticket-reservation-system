// packages
import { Container, Typography } from '@mui/material';
import { Link, Outlet } from 'react-router';

// components
import Loading from './Loading.tsx';

const Layout = () =>  (
  <>
    <Container maxWidth={false} sx={{ py: 3 }}>
      <Typography
        variant="h3"
        component={Link}
        to="/"
        sx={{
          color: 'secondary.main',
          display: 'block',
          fontWeight: 800,
          mb: 4,
          textAlign: 'center',
          textDecoration: 'none',
        }}
      >
        Ticket Reservations
      </Typography>
      <Outlet />
    </Container>
    <Loading />
  </>
);

export default Layout;

