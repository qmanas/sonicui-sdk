import React, { useState } from 'react';
import {
  Box,
  List,
  ListItem,
  ListItemText,
  ListItemButton,
  Typography,
  TextField,
  Chip,
  Collapse,
  IconButton,
  FormControl,
  InputLabel,
  Select,
  MenuItem
} from '@mui/material';
import { ExpandMore, ExpandLess, MusicNote } from '@mui/icons-material';

const formatFileSize = (bytes) => {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
};

const getFileNameFromPath = (path) => {
  return path.split('/').pop() || path.split('\\').pop() || path;
};

const SongList = ({ songs, onSongSelect, selectedSong }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [expandedSongs, setExpandedSongs] = useState(new Set());
  const [sortBy, setSortBy] = useState('name'); // 'name', 'versions', 'status'

  const filteredSongs = songs.filter(song => {
    const searchLower = searchTerm.toLowerCase();
    
    // Search in song name
    if (song.name.toLowerCase().includes(searchLower)) {
      return true;
    }
    
    // Search in version filenames
    if (song.versions && song.versions.some(version => {
      const fileName = getFileNameFromPath(version.path).toLowerCase();
      return fileName.includes(searchLower);
    })) {
      return true;
    }
    
    // Search in tags
    if (song.tags && song.tags.some(tag => tag.toLowerCase().includes(searchLower))) {
      return true;
    }
    
    return false;
  });

  // Sort songs based on selected criteria
  const sortedSongs = [...filteredSongs].sort((a, b) => {
    switch (sortBy) {
      case 'versions':
        return b.versions.length - a.versions.length; // Most versions first
      case 'status':
        const statusOrder = { 'ready': 0, 'in-progress': 1, 'new': 2, 'released': 3, 'archived': 4 };
        return (statusOrder[a.status] || 5) - (statusOrder[b.status] || 5);
      case 'name':
      default:
        return a.name.localeCompare(b.name);
    }
  });

  const handleSongClick = (song) => {
    onSongSelect(song);
  };

  const handleExpandClick = (songId) => {
    const newExpanded = new Set(expandedSongs);
    if (newExpanded.has(songId)) {
      newExpanded.delete(songId);
    } else {
      newExpanded.add(songId);
    }
    setExpandedSongs(newExpanded);
  };

  return (
    <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <Box sx={{ p: 2, borderBottom: 1, borderColor: 'divider' }}>
        <Typography variant="h6" gutterBottom>
          Songs ({searchTerm ? `${sortedSongs.length}/${songs.length}` : songs.length})
        </Typography>
        
        <Box sx={{ display: 'flex', gap: 1, mb: 1 }}>
          <TextField
            size="small"
            placeholder="Search songs..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            sx={{ flex: 1 }}
          />
          <FormControl size="small" sx={{ minWidth: 120 }}>
            <InputLabel>Sort by</InputLabel>
            <Select
              value={sortBy}
              label="Sort by"
              onChange={(e) => setSortBy(e.target.value)}
            >
              <MenuItem value="name">Name</MenuItem>
              <MenuItem value="versions">Versions</MenuItem>
              <MenuItem value="status">Status</MenuItem>
            </Select>
          </FormControl>
        </Box>
      </Box>
      
      <List sx={{ flex: 1, overflow: 'auto' }}>
        {sortedSongs.length === 0 ? (
          <Box sx={{ p: 2, textAlign: 'center' }}>
            <MusicNote sx={{ fontSize: 48, color: 'text.secondary', mb: 1 }} />
            <Typography color="text.secondary">
              {searchTerm ? 'No songs found' : 'No songs yet. Scan a directory to get started!'}
            </Typography>
          </Box>
        ) : (
          sortedSongs.map((song) => (
            <Box key={song.id}>
              <ListItem
                disablePadding
                sx={{
                  backgroundColor: selectedSong?.id === song.id ? 'action.selected' : 'transparent'
                }}
              >
                <ListItemButton
                  onClick={() => handleSongClick(song)}
                  sx={{ flexDirection: 'column', alignItems: 'flex-start' }}
                >
                  <Box sx={{ display: 'flex', alignItems: 'center', width: '100%' }}>
                    <ListItemText
                      primary={song.name}
                      secondary={
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 0.5 }}>
                          <Chip
                            label={`${song.versions.length} version${song.versions.length !== 1 ? 's' : ''}`}
                            size="small"
                            variant="outlined"
                            color={song.versions.length > 1 ? 'primary' : 'default'}
                          />
                          {song.status && (
                            <Chip
                              label={song.status}
                              size="small"
                              color={song.status === 'ready' ? 'success' : 'default'}
                            />
                          )}
                        </Box>
                      }
                    />
                    <IconButton
                      size="small"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleExpandClick(song.id);
                      }}
                    >
                      {expandedSongs.has(song.id) ? <ExpandLess /> : <ExpandMore />}
                    </IconButton>
                  </Box>
                </ListItemButton>
              </ListItem>
              
              <Collapse in={expandedSongs.has(song.id)} timeout="auto" unmountOnExit>
                <List component="div" disablePadding>
                  {song.versions.map((version) => (
                    <ListItem key={version.id} sx={{ pl: 4 }}>
                      <ListItemText
                        primary={
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            <Typography variant="body2" sx={{ fontWeight: 'medium' }}>
                              {getFileNameFromPath(version.path)}
                            </Typography>
                            {version.isLatest && (
                              <Chip label="Latest" size="small" color="primary" />
                            )}
                          </Box>
                        }
                        secondary={
                          <Box>
                            <Typography variant="caption" display="block">
                              {formatFileSize(version.size)}
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                              {new Date(version.modified).toLocaleDateString()}
                            </Typography>
                          </Box>
                        }
                      />
                    </ListItem>
                  ))}
                </List>
              </Collapse>
            </Box>
          ))
        )}
      </List>
    </Box>
  );
};

export default SongList; 