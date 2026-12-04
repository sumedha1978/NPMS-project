import React from 'react';
import {
  Card,
  CardHeader,
  CardContent,
  CardActions,
  Typography,
  Button
} from '@mui/material';

const ReusableCard = ({
  title,
  subtitle,
  content,
  actions,
  sx = {}
}) => {
  return (
    <Card sx={{ borderRadius: 2, boxShadow: 3, maxWidth: 400, ...sx }}>
      <CardHeader title={title} subheader={subtitle} />
      <CardContent>
        <Typography variant="body2" color="text.secondary">
          {content}
        </Typography>
      </CardContent>
      {actions && (
        <CardActions>
          {actions.map((action, index) => (
            <Button
              key={index}
              onClick={action.onClick}
              color={action.color || 'primary'}
              size="small"
            >
              {action.label}
            </Button>
          ))}
        </CardActions>
      )}
    </Card>
  );
};

export default ReusableCard;
