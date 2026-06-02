import React from 'react';
import {
  Drawer,
  Box,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Typography,
  IconButton,
  Divider,
  Tooltip,
  useMediaQuery,
  useTheme,
} from '@mui/material';
import {
  Dashboard,
  School,
  Class as ClassIcon,
  MenuBook,
  Schedule,
  Quiz,
  Assessment,
  AccountBalance,
  Payment,
  Receipt,
  Description,
  People,
  FactCheck,
  EventBusy,
  LocalLibrary,
  LocalHospital,
  Hotel,
  DirectionsBus,
  Gavel,
  PersonAdd,
  Campaign,
  ManageAccounts,
  AdminPanelSettings,
  Settings,
  Backup,
  History,
  ChevronLeft,
  ChevronRight,
} from '@mui/icons-material';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { NAVIGATION_ITEMS } from './navigation';
import { APP_NAME, COPYRIGHT } from '../utils/constants';

const ICON_MAP: Record<string, React.ReactElement> = {
  Dashboard: <Dashboard />,
  School: <School />,
  Class: <ClassIcon />,
  MenuBook: <MenuBook />,
  Schedule: <Schedule />,
  Quiz: <Quiz />,
  Assessment: <Assessment />,
  AccountBalance: <AccountBalance />,
  Payment: <Payment />,
  Receipt: <Receipt />,
  Description: <Description />,
  People: <People />,
  FactCheck: <FactCheck />,
  EventBusy: <EventBusy />,
  LocalLibrary: <LocalLibrary />,
  LocalHospital: <LocalHospital />,
  Hotel: <Hotel />,
  DirectionsBus: <DirectionsBus />,
  Gavel: <Gavel />,
  PersonAdd: <PersonAdd />,
  Campaign: <Campaign />,
  ManageAccounts: <ManageAccounts />,
  AdminPanelSettings: <AdminPanelSettings />,
  Settings: <Settings />,
  Backup: <Backup />,
  History: <History />,
};

interface SidebarProps {
  open: boolean;
  collapsed: boolean;
  onClose: () => void;
  onToggleCollapse: () => void;
}

const DRAWER_WIDTH = 240;
const COLLAPSED_WIDTH = 64;

const Sidebar: React.FC<SidebarProps> = ({ open, collapsed, onClose, onToggleCollapse }) => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const location = useLocation();
  const navigate = useNavigate();
  const { hasPermission } = useAuth();

  const width = collapsed ? COLLAPSED_WIDTH : DRAWER_WIDTH;

  const handleNavClick = (path: string) => {
    navigate(path);
    if (isMobile) onClose();
  };

  const drawerContent = (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
        overflow: 'hidden',
      }}
    >
      {/* Logo Area */}
      <Box
        sx={{
          p: 2,
          display: 'flex',
          alignItems: 'center',
          justifyContent: collapsed ? 'center' : 'flex-start',
          minHeight: 64,
        }}
      >
        <Box
          sx={{
            width: 32,
            height: 32,
            borderRadius: 1,
            bgcolor: 'primary.main',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'white',
            fontWeight: 700,
            fontSize: '0.875rem',
            flexShrink: 0,
          }}
        >
          SG
        </Box>
        {!collapsed && (
          <Typography variant="subtitle2" sx={{ ml: 1.5, fontWeight: 600, whiteSpace: 'nowrap' }}>
            {APP_NAME}
          </Typography>
        )}
      </Box>

      <Divider />

      {/* Navigation */}
      <Box sx={{ flex: 1, overflowY: 'auto', overflowX: 'hidden', py: 1 }}>
        {NAVIGATION_ITEMS.map((category) => {
          const visibleItems = category.items.filter(
            (item) => !item.permission || hasPermission(item.permission)
          );
          if (visibleItems.length === 0) return null;

          return (
            <Box key={category.id} sx={{ mb: 1 }}>
              {!collapsed && (
                <Typography
                  variant="caption"
                  sx={{
                    px: 2,
                    py: 0.5,
                    display: 'block',
                    color: 'text.secondary',
                    fontWeight: 600,
                    textTransform: 'uppercase',
                    letterSpacing: '0.05em',
                  }}
                >
                  {category.label}
                </Typography>
              )}
              <List dense disablePadding>
                {visibleItems.map((item) => {
                  const isActive = location.pathname === item.path;
                  const icon = ICON_MAP[item.icon] || <Dashboard />;

                  return (
                    <ListItem key={item.id} disablePadding sx={{ px: 1 }}>
                      <Tooltip title={collapsed ? item.label : ''} placement="right">
                        <ListItemButton
                          onClick={() => handleNavClick(item.path)}
                          selected={isActive}
                          sx={{
                            borderRadius: 1,
                            minHeight: 40,
                            justifyContent: collapsed ? 'center' : 'flex-start',
                            px: collapsed ? 1 : 2,
                            '&.Mui-selected': {
                              bgcolor: 'primary.main',
                              color: 'primary.contrastText',
                              '& .MuiListItemIcon-root': {
                                color: 'primary.contrastText',
                              },
                              '&:hover': {
                                bgcolor: 'primary.dark',
                              },
                            },
                          }}
                        >
                          <ListItemIcon
                            sx={{
                              minWidth: collapsed ? 0 : 36,
                              justifyContent: 'center',
                              color: isActive ? 'inherit' : 'text.secondary',
                            }}
                          >
                            {icon}
                          </ListItemIcon>
                          {!collapsed && <ListItemText primary={item.label} />}
                        </ListItemButton>
                      </Tooltip>
                    </ListItem>
                  );
                })}
              </List>
            </Box>
          );
        })}
      </Box>

      <Divider />

      {/* Collapse Toggle */}
      {!isMobile && (
        <Box sx={{ p: 1, display: 'flex', justifyContent: 'center' }}>
          <IconButton onClick={onToggleCollapse} size="small">
            {collapsed ? <ChevronRight /> : <ChevronLeft />}
          </IconButton>
        </Box>
      )}

      {/* Footer */}
      {!collapsed && (
        <Box sx={{ p: 1.5, textAlign: 'center' }}>
          <Typography variant="caption" color="text.secondary">
            {COPYRIGHT}
          </Typography>
        </Box>
      )}
    </Box>
  );

  if (isMobile) {
    return (
      <Drawer
        variant="temporary"
        open={open}
        onClose={onClose}
        sx={{
          '& .MuiDrawer-paper': {
            width: DRAWER_WIDTH,
            boxSizing: 'border-box',
          },
        }}
      >
        {drawerContent}
      </Drawer>
    );
  }

  return (
    <Drawer
      variant="permanent"
      sx={{
        width,
        flexShrink: 0,
        '& .MuiDrawer-paper': {
          width,
          boxSizing: 'border-box',
          transition: theme.transitions.create('width', {
            easing: theme.transitions.easing.sharp,
            duration: theme.transitions.duration.enteringScreen,
          }),
        },
      }}
    >
      {drawerContent}
    </Drawer>
  );
};

export default Sidebar;
