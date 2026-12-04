import React from 'react'
import Sidebar from './sidebar'
import Topbar from './topbar'
import { Box } from '@mui/material'

const drawerWidth = 240

const Layout = ({ children, title, role = 'admin' }) => {
  return (
    <Box >
      <Topbar title={title} />
      <Sidebar />
      <Box
        component="main"
        sx={{
          flexGrow: 1,
          // p: 3,
          paddingRight:1,
          paddingTop:3,
          paddingLeft:3,
          paddingBottom:3,
          mt: '64px', // AppBar height
          ml: `${drawerWidth}px`, // Drawer width
          transition: 'margin-left 0.3s',
        }}
      >
        {children}
      </Box>
    </Box>
  )
}

export default Layout
