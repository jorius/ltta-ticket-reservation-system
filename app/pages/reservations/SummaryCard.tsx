// packages
import { Fragment, type ReactNode } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
} from '@mui/material';

// constants
import { MONOSPACE_FONT } from '../../core/constants/fonts';

export interface SummaryRow {
  label: string;
  monospace?: boolean;
  value: ReactNode;
}

const SummaryCard = ({
  children,
  rows,
  title,
}: {
  children?: ReactNode;
  rows: SummaryRow[];
  title: ReactNode;
}) => (
  <Card
    variant="outlined"
    sx={{
      border: 2,
      borderColor: 'secondary.main',
      boxShadow: (theme) => `6px 6px 0 ${theme.palette.secondary.main}`,
    }}
  >
    <CardContent
      sx={{
        p: {
          md: 4,
          xs: 3,
        },
      }}
    >
      {title}
      <Box
        sx={{
          columnGap: 3,
          display: 'grid',
          gridTemplateColumns: 'auto minmax(0, 1fr)',
          mt: 3,
          rowGap: 1.5,
        }}
      >
        {rows.map(({
          label,
          monospace,
          value,
        }) => (
          <Fragment key={label}>
            <Typography variant="body2" sx={{ color: 'text.secondary' }}>
              <b>{label}</b>
            </Typography>
            <Typography
              variant="body2"
              sx={{
                fontFamily: monospace ? MONOSPACE_FONT : undefined,
                fontWeight: 600,
                overflowWrap: 'anywhere',
                textAlign: 'right',
              }}
            >
              {value}
            </Typography>
          </Fragment>
        ))}
      </Box>
      {children}
    </CardContent>
  </Card>
);

export default SummaryCard;
