import React, { useState } from 'react';
import { 
  AppBar, 
  Toolbar, 
  Typography, 
  Button, 
  Box, 
  Chip, 
  IconButton, 
  Menu, 
  MenuItem, 
  ListItemText,
  Divider,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Slider,
  FormControlLabel,
  Switch,
  Alert
} from '@mui/material';
import { 
  FolderOpen, 
  MusicNote, 
  MoreVert, 
  Delete, 
  Folder,
  Analytics,
  AutoFixHigh
} from '@mui/icons-material';
import { groupSimilarFiles } from '../utils/fuzzyMatch';

const Header = ({ onScanDirectories, loading, directories, onRemoveDirectory, songs, onRegroupSongs }) => {
  const [anchorEl, setAnchorEl] = useState(null);
  const [analysisDialog, setAnalysisDialog] = useState(false);
  const [regroupDialog, setRegroupDialog] = useState(false);
  const [similarityThreshold, setSimilarityThreshold] = useState(0.8);
  const [previewGroups, setPreviewGroups] = useState([]);
  const [showPreview, setShowPreview] = useState(false);

  const handleMenuClick = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  const handleRemoveDirectory = (directoryPath) => {
    onRemoveDirectory(directoryPath);
    handleMenuClose();
  };

  const getDirectoryName = (path) => {
    return path.split('/').pop() || path.split('\\').pop() || path;
  };

  const analyzeFileNames = () => {
    const allFileNames = [];
    songs.forEach(song => {
      song.versions.forEach(version => {
        allFileNames.push({
          originalName: version.path.split('/').pop() || version.path.split('\\').pop(),
          cleanedName: song.name,
          path: version.path,
          extension: version.extension
        });
      });
    });
    return allFileNames.slice(0, 200); // Limit to 200 files
  };

  const generatePreview = () => {
    const allFiles = analyzeFileNames();
    const groups = groupSimilarFiles(allFiles, similarityThreshold);
    setPreviewGroups(groups);
    setShowPreview(true);
  };

  const handleRegroup = () => {
    if (onRegroupSongs) {
      onRegroupSongs(similarityThreshold);
      setRegroupDialog(false);
    }
  };

  return (
    <AppBar position="static" elevation={0}>
      <Toolbar>
        <MusicNote sx={{ mr: 2 }} />
        <Typography variant="h6" component="div" sx={{ flexGrow: 1 }}>
          ReleaseNest
        </Typography>
        
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mr: 2 }}>
          {directories.length > 0 && (
            <Chip
              icon={<Folder />}
              label={`${directories.length} folder${directories.length !== 1 ? 's' : ''}`}
              variant="outlined"
              size="small"
              onClick={handleMenuClick}
              sx={{ 
                backgroundColor: 'rgba(255, 255, 255, 0.1)',
                '&:hover': {
                  backgroundColor: 'rgba(255, 255, 255, 0.2)',
                }
              }}
            />
          )}
          
          <IconButton
            size="small"
            onClick={handleMenuClick}
            sx={{ color: 'white' }}
          >
            <MoreVert />
          </IconButton>
        </Box>

        <Button
          variant="outlined"
          startIcon={<Analytics />}
          onClick={() => setAnalysisDialog(true)}
          disabled={songs.length === 0}
          sx={{ mr: 1 }}
        >
          Analyze Files ({songs.length})
        </Button>

        <Button
          variant="outlined"
          startIcon={<AutoFixHigh />}
          onClick={() => setRegroupDialog(true)}
          disabled={songs.length === 0}
          sx={{ mr: 1 }}
        >
          Fuzzy Regroup
        </Button>

        <Button
          variant="contained"
          startIcon={<FolderOpen />}
          onClick={onScanDirectories}
          disabled={loading}
          sx={{ 
            backgroundColor: 'primary.main',
            '&:hover': {
              backgroundColor: 'primary.dark',
            }
          }}
        >
          {loading ? 'Scanning...' : 'Scan Music Directories'}
        </Button>

        {/* Directories Menu */}
        <Menu
          anchorEl={anchorEl}
          open={Boolean(anchorEl)}
          onClose={handleMenuClose}
          PaperProps={{
            sx: {
              maxHeight: 400,
              minWidth: 300,
              backgroundColor: 'background.paper',
              color: 'text.primary'
            }
          }}
        >
          <MenuItem disabled>
            <ListItemText 
              primary="Scanned Directories" 
              secondary={`${directories.length} folder${directories.length !== 1 ? 's' : ''} scanned`}
            />
          </MenuItem>
          <Divider />
          {directories.length === 0 ? (
            <MenuItem disabled>
              <ListItemText 
                primary="No directories scanned yet"
                secondary="Click 'Scan Music Directories' to get started"
              />
            </MenuItem>
          ) : (
            directories.map((directory, index) => (
              <MenuItem 
                key={index}
                onClick={() => handleRemoveDirectory(directory)}
                sx={{ 
                  display: 'flex', 
                  justifyContent: 'space-between',
                  '&:hover': {
                    backgroundColor: 'error.dark',
                    color: 'error.contrastText'
                  }
                }}
              >
                <Box sx={{ display: 'flex', alignItems: 'center', flex: 1, minWidth: 0 }}>
                  <ListItemIcon sx={{ minWidth: 36 }}>
                    <Folder fontSize="small" />
                  </ListItemIcon>
                  <ListItemText 
                    primary={getDirectoryName(directory)}
                    secondary={directory}
                    primaryTypographyProps={{ 
                      variant: 'body2',
                      noWrap: true 
                    }}
                    secondaryTypographyProps={{ 
                      variant: 'caption',
                      noWrap: true 
                    }}
                  />
                </Box>
                <Delete fontSize="small" />
              </MenuItem>
            ))
          )}
        </Menu>

        {/* File Analysis Dialog */}
        <Dialog 
          open={analysisDialog} 
          onClose={() => setAnalysisDialog(false)} 
          maxWidth="lg" 
          fullWidth
        >
          <DialogTitle>File Name Analysis</DialogTitle>
          <DialogContent>
            <Typography variant="body2" color="text.secondary" gutterBottom>
              Showing up to 200 files from {songs.length} grouped songs
            </Typography>
            <Box sx={{ maxHeight: 400, overflow: 'auto', mt: 2 }}>
              {analyzeFileNames().map((file, index) => (
                <Box key={index} sx={{ mb: 1, p: 1, border: '1px solid', borderColor: 'divider', borderRadius: 1 }}>
                  <Typography variant="body2" fontWeight="bold">
                    Original: {file.originalName}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    Cleaned: {file.cleanedName}
                  </Typography>
                  <Typography variant="caption" color="text.secondary" display="block">
                    Extension: {file.extension}
                  </Typography>
                </Box>
              ))}
            </Box>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setAnalysisDialog(false)}>Close</Button>
          </DialogActions>
        </Dialog>

        {/* Fuzzy Regroup Dialog */}
        <Dialog 
          open={regroupDialog} 
          onClose={() => setRegroupDialog(false)} 
          maxWidth="lg" 
          fullWidth
        >
          <DialogTitle>Fuzzy File Regrouping</DialogTitle>
          <DialogContent>
            <Alert severity="info" sx={{ mb: 2 }}>
              This will analyze your files using fuzzy matching algorithms to find similar file names and suggest better groupings.
            </Alert>
            
            <Box sx={{ mb: 3 }}>
              <Typography variant="h6" gutterBottom>
                Similarity Threshold: {Math.round(similarityThreshold * 100)}%
              </Typography>
              <Slider
                value={similarityThreshold}
                onChange={(e, newValue) => setSimilarityThreshold(newValue)}
                min={0.5}
                max={1.0}
                step={0.05}
                marks={[
                  { value: 0.5, label: '50%' },
                  { value: 0.7, label: '70%' },
                  { value: 0.8, label: '80%' },
                  { value: 0.9, label: '90%' },
                  { value: 1.0, label: '100%' }
                ]}
                valueLabelDisplay="auto"
              />
              <Typography variant="caption" color="text.secondary">
                Higher values = more strict matching, Lower values = more lenient grouping
              </Typography>
            </Box>

            <Box sx={{ display: 'flex', gap: 2, mb: 2 }}>
              <Button 
                variant="outlined" 
                onClick={generatePreview}
                disabled={songs.length === 0}
              >
                Generate Preview
              </Button>
              <FormControlLabel
                control={
                  <Switch
                    checked={showPreview}
                    onChange={(e) => setShowPreview(e.target.checked)}
                  />
                }
                label="Show Preview"
              />
            </Box>

            {showPreview && previewGroups.length > 0 && (
              <Box sx={{ maxHeight: 400, overflow: 'auto' }}>
                <Typography variant="h6" gutterBottom>
                  Preview: {previewGroups.length} potential groups
                </Typography>
                {previewGroups.map((group, index) => (
                  <Box key={index} sx={{ mb: 2, p: 2, border: '1px solid', borderColor: 'divider', borderRadius: 1 }}>
                    <Typography variant="subtitle1" fontWeight="bold" gutterBottom>
                      Group {index + 1}: {group.length} files
                    </Typography>
                    {group.map((file, fileIndex) => (
                      <Typography key={fileIndex} variant="body2" color="text.secondary" sx={{ ml: 2 }}>
                        • {file.originalName}
                      </Typography>
                    ))}
                  </Box>
                ))}
              </Box>
            )}
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setRegroupDialog(false)}>Cancel</Button>
            <Button 
              onClick={handleRegroup} 
              variant="contained"
              disabled={!onRegroupSongs}
            >
              Apply Regrouping
            </Button>
          </DialogActions>
        </Dialog>
      </Toolbar>
    </AppBar>
  );
};

export default Header; 