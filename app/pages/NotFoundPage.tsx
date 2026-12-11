// packages
import { Button, Typography } from '@mui/material';
import { Link } from 'react-router';

// components
import Center from '../components/Center';

const NotFoundPage = () => (
  <Center>
    <Typography variant="h4" gutterBottom>Error 404 Page Not Found</Typography>
    <Button component={Link} to="/">Back to events</Button>
  </Center>
);

export default NotFoundPage;
