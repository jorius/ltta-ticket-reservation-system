// packages
import { Backdrop, CircularProgress } from '@mui/material';

// store
import { useAppSelector } from '../store/index.ts';

const Loading = () => {
  const status = useAppSelector((state) => state.common.status);

  return (
    <Backdrop
      open={status === 'loading'}
      sx={{
        backdropFilter: 'blur(4px)',
        color: 'common.white',
        zIndex: (theme) => theme.zIndex.modal + 1,
      }}
    >
      <CircularProgress color="inherit" />
    </Backdrop>
  );
}

export default Loading;
