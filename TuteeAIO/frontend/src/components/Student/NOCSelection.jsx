import React from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Box,
  Paper,
  Typography,
  Button,
  Grid,
  Card,
  CardContent,
  CardActionArea
} from '@mui/material'
import DescriptionIcon from '@mui/icons-material/Description'
import AssignmentIcon from '@mui/icons-material/Assignment'

const NOCSelection = () => {
  const navigate = useNavigate()

  return (
    <Box sx={{ p: 3, maxWidth: 1000, mx: 'auto' }}>
      <Paper elevation={3} sx={{ p: 4 }}>
        <Typography variant="h4" gutterBottom align="center" color="primary">
          Select NOC Request Type
        </Typography>
        
        <Typography variant="body1" sx={{ mb: 4, textAlign: 'center', color: 'text.secondary' }}>
          Please select the type of No Objection Certificate (NOC) you need
        </Typography>

        <Grid container spacing={4} justifyContent="center">
          {/* Exam Hall Ticket NOC */}
          <Grid item xs={12} md={6}>
            <Card 
              variant="outlined" 
              sx={{ 
                height: '100%', 
                display: 'flex', 
                flexDirection: 'column',
                transition: 'all 0.3s',
                '&:hover': {
                  transform: 'translateY(-5px)',
                  boxShadow: 3
                },
                cursor: 'pointer'
              }}
              onClick={() => navigate('/student/create-noc/exam-hall-ticket')}
            >
              <CardActionArea sx={{ height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'stretch', py: 2 }}>
                <CardContent sx={{ flexGrow: 1, textAlign: 'center', py: 4 }}>
                  <AssignmentIcon sx={{ fontSize: 80, color: 'primary.main', mb: 3 }} />
                  <Typography variant="h5" component="h2" gutterBottom color="primary">
                    Exam Hall Ticket NOC
                  </Typography>
                  <Typography variant="body1" color="text.secondary">
                    Request for issuing exam hall tickets
                  </Typography>
                </CardContent>
              </CardActionArea>
            </Card>
          </Grid>

          {/* Document Return NOC */}
          <Grid item xs={12} md={6}>
            <Card 
              variant="outlined" 
              sx={{ 
                height: '100%', 
                display: 'flex', 
                flexDirection: 'column',
                transition: 'all 0.3s',
                '&:hover': {
                  transform: 'translateY(-5px)',
                  boxShadow: 3
                },
                cursor: 'pointer'
              }}
              onClick={() => navigate('/student/create-noc/document-return')}
            >
              <CardActionArea sx={{ height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'stretch', py: 2 }}>
                <CardContent sx={{ flexGrow: 1, textAlign: 'center', py: 4 }}>
                  <DescriptionIcon sx={{ fontSize: 80, color: 'primary.main', mb: 3 }} />
                  <Typography variant="h5" component="h2" gutterBottom color="primary">
                    Document Return NOC
                  </Typography>
                  <Typography variant="body1" color="text.secondary">
                    Request for returning previously submitted documents
                  </Typography>
                </CardContent>
              </CardActionArea>
            </Card>
          </Grid>
        </Grid>

        {/* Back Button */}
        <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}>
          <Button
            variant="outlined"
            onClick={() => navigate('/student/dashboard')}
          >
            Back to Dashboard
          </Button>
        </Box>
      </Paper>
    </Box>
  )
}

export default NOCSelection
