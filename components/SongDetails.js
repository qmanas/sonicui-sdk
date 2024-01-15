import React, { useState } from 'react';
import {
  Box,
  Typography,
  TextField,
  Chip,
  Button,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  List,
  ListItem,
  ListItemText,
  Paper,
  Divider,
  IconButton,
  InputAdornment
} from '@mui/material';
import { Add, AutoAwesome, Edit, Search, Save } from '@mui/icons-material';

const SongDetails = ({ song, onSongUpdate, tags, songs, onAddToAlbum, albums }) => {
  const [newTag, setNewTag] = useState('');
  const [newMood, setNewMood] = useState('');
  const [editingMasterName, setEditingMasterName] = useState(false);
  const [customMasterName, setCustomMasterName] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [showRenameForm, setShowRenameForm] = useState(false);
  const [newSongName, setNewSongName] = useState('');

  if (!song) {
    return (
      <Box sx={{ p: 3, textAlign: 'center' }}>
        <Typography variant="h6" color="text.secondary">
          Select a song to view details
        </Typography>
      </Box>
    );
  }

  const handleStatusChange = (newStatus) => {
    onSongUpdate({
      ...song,
      status: newStatus
    });
  };

  const handleMasterNameChange = (newMasterName) => {
    onSongUpdate({
      ...song,
      name: newMasterName
    });
    setEditingMasterName(false);
    setSearchTerm('');
  };

  const handleQuickRename = () => {
    if (newSongName.trim()) {
      onSongUpdate({
        ...song,
        name: newSongName.trim()
      });
      setNewSongName('');
      setShowRenameForm(false);
    }
  };

  const handleAddTag = () => {
    if (newTag.trim() && !song.tags.includes(newTag.trim())) {
      onSongUpdate({
        ...song,
        tags: [...song.tags, newTag.trim()]
      });
      setNewTag('');
    }
  };

  const handleRemoveTag = (tagToRemove) => {
    onSongUpdate({
      ...song,
      tags: song.tags.filter(tag => tag !== tagToRemove)
    });
  };

  const handleAddMood = () => {
    if (newMood.trim() && !song.moods?.includes(newMood.trim())) {
      onSongUpdate({
        ...song,
        moods: [...(song.moods || []), newMood.trim()]
      });
      setNewMood('');
    }
  };

  const handleRemoveMood = (moodToRemove) => {
    onSongUpdate({
      ...song,
      moods: (song.moods || []).filter(mood => mood !== moodToRemove)
    });
  };

  const handleAddToAlbum = (albumId) => {
    if (onAddToAlbum) {
      onAddToAlbum(albumId, song.id);
    }
  };

  const suggestMood = () => {
    // Placeholder for AI mood suggestion
    const moods = ['Energetic', 'Chill', 'Melancholic', 'Uplifting', 'Dark', 'Bright'];
    const randomMood = moods[Math.floor(Math.random() * moods.length)];
    if (!song.moods?.includes(randomMood)) {
      onSongUpdate({
        ...song,
        moods: [...(song.moods || []), randomMood]
      });
    }
  };

  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  // Get all unique song names for the master name dropdown
  const allSongNames = [...new Set(songs.map(s => s.name))].sort();
  
  // Filter song names based on search term
  const filteredSongNames = allSongNames.filter(name =>
    name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column', p: 2, overflow: 'hidden' }}>
      <Paper sx={{ p: 2, mb: 2, flexShrink: 0 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1 }}>
          <Typography variant="h6" gutterBottom>
            Master Song Name
          </Typography>
          <Box sx={{ display: 'flex', gap: 1 }}>
            <IconButton
              size="small"
              onClick={() => setShowRenameForm(!showRenameForm)}
              title="Quick rename"
            >
              <Save />
            </IconButton>
            <IconButton
              size="small"
              onClick={() => setEditingMasterName(!editingMasterName)}
              title="Select from existing"
            >
              <Edit />
            </IconButton>
          </Box>
        </Box>
        
        {editingMasterName ? (
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
            <TextField
              size="small"
              placeholder="Search song names..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <Search fontSize="small" />
                  </InputAdornment>
                ),
              }}
              sx={{ mb: 1 }}
            />
            <FormControl fullWidth size="small">
              <InputLabel>Select Master Song</InputLabel>
              <Select
                value={song.name}
                label="Select Master Song"
                onChange={(e) => handleMasterNameChange(e.target.value)}
                MenuProps={{
                  PaperProps: {
                    style: {
                      maxHeight: 300
                    }
                  }
                }}
              >
                {filteredSongNames.length === 0 ? (
                  <MenuItem disabled>
                    <Typography variant="body2" color="text.secondary">
                      No songs found matching "{searchTerm}"
                    </Typography>
                  </MenuItem>
                ) : (
                  filteredSongNames.map((name) => (
                    <MenuItem key={name} value={name}>
                      {name}
                    </MenuItem>
                  ))
                )}
                <Divider />
                <MenuItem value="__custom__">Custom Name...</MenuItem>
              </Select>
            </FormControl>
          </Box>
        ) : (
          <Typography variant="h5" sx={{ wordBreak: 'break-word' }}>
            {song.name}
          </Typography>
        )}
        
        {song.name === '__custom__' && (
          <Box sx={{ display: 'flex', gap: 1, mt: 1 }}>
            <TextField
              size="small"
              placeholder="Enter custom master name..."
              value={customMasterName}
              onChange={(e) => setCustomMasterName(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleMasterNameChange(customMasterName)}
              sx={{ flex: 1 }}
            />
            <Button
              size="small"
              onClick={() => handleMasterNameChange(customMasterName)}
              disabled={!customMasterName.trim()}
            >
              Set
            </Button>
          </Box>
        )}

        {/* Quick Rename Form */}
        {showRenameForm && (
          <Box sx={{ display: 'flex', gap: 1, mt: 1 }}>
            <TextField
              size="small"
              placeholder="Enter new song name..."
              value={newSongName}
              onChange={(e) => setNewSongName(e.target.value)}
              sx={{ flex: 1 }}
            />
            <Button size="small" onClick={handleQuickRename}>
              Save
            </Button>
            <Button size="small" onClick={() => setShowRenameForm(false)}>
              Cancel
            </Button>
          </Box>
        )}
      </Paper>

      <Paper sx={{ p: 2, mb: 2, flexShrink: 0 }}>
        <Typography variant="h6" gutterBottom>
          Status
        </Typography>
        <FormControl fullWidth size="small">
          <InputLabel>Status</InputLabel>
          <Select
            value={song.status || 'new'}
            label="Status"
            onChange={(e) => handleStatusChange(e.target.value)}
          >
            <MenuItem value="new">New</MenuItem>
            <MenuItem value="in-progress">In Progress</MenuItem>
            <MenuItem value="ready">Ready</MenuItem>
            <MenuItem value="released">Released</MenuItem>
            <MenuItem value="archived">Archived</MenuItem>
          </Select>
        </FormControl>
      </Paper>

      <Paper sx={{ p: 2, mb: 2, flexShrink: 0 }}>
        <Typography variant="h6" gutterBottom>
          Tags
        </Typography>
        <Box sx={{ display: 'flex', gap: 1, mb: 2, flexWrap: 'wrap' }}>
          {song.tags.map((tag) => (
            <Chip
              key={tag}
              label={tag}
              onDelete={() => handleRemoveTag(tag)}
              color="primary"
              variant="outlined"
            />
          ))}
        </Box>
        <Box sx={{ display: 'flex', gap: 1 }}>
          <TextField
            size="small"
            placeholder="Add tag..."
            value={newTag}
            onChange={(e) => setNewTag(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleAddTag()}
            sx={{ flex: 1 }}
          />
          <Button
            variant="outlined"
            onClick={handleAddTag}
            disabled={!newTag.trim()}
          >
            <Add />
          </Button>
        </Box>
      </Paper>

      <Paper sx={{ p: 2, mb: 2, flexShrink: 0 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1 }}>
          <Typography variant="h6">
            Mood
          </Typography>
          <Button
            size="small"
            startIcon={<AutoAwesome />}
            onClick={suggestMood}
            variant="outlined"
          >
            AI Suggest
          </Button>
        </Box>
        <Box sx={{ display: 'flex', gap: 1, mb: 2, flexWrap: 'wrap' }}>
          {(song.moods || []).map((mood) => (
            <Chip
              key={mood}
              label={mood}
              onDelete={() => handleRemoveMood(mood)}
              color="secondary"
              variant="outlined"
            />
          ))}
        </Box>
        <Box sx={{ display: 'flex', gap: 1 }}>
          <TextField
            size="small"
            placeholder="Add mood..."
            value={newMood}
            onChange={(e) => setNewMood(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleAddMood()}
            sx={{ flex: 1 }}
          />
          <Button
            variant="outlined"
            onClick={handleAddMood}
            disabled={!newMood.trim()}
          >
            <Add />
          </Button>
        </Box>
      </Paper>

      <Paper sx={{ p: 2, flex: 1, overflow: 'auto' }}>
        <Typography variant="h6" gutterBottom>
          Versions ({song.versions.length})
        </Typography>
        <List dense>
          {song.versions.map((version) => (
            <ListItem key={version.id}>
              <ListItemText
                primary={
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Typography variant="body2">
                      {version.extension.toUpperCase()}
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
                      Modified: {new Date(version.modified).toLocaleDateString()}
                    </Typography>
                    <Typography variant="caption" color="text.secondary" display="block">
                      {version.path}
                    </Typography>
                  </Box>
                }
              />
            </ListItem>
          ))}
        </List>
      </Paper>

      {/* Add to Album Section */}
      <Paper sx={{ p: 2, mb: 2, flexShrink: 0 }}>
        <Typography variant="h6" gutterBottom>
          Add to Album
        </Typography>
        <FormControl fullWidth size="small">
          <InputLabel>Select Album</InputLabel>
          <Select
            value=""
            label="Select Album"
            onChange={(e) => handleAddToAlbum(e.target.value)}
            MenuProps={{
              PaperProps: {
                style: {
                  maxHeight: 300
                }
              }
            }}
          >
            {albums && albums.length > 0 ? (
              albums.map((album) => (
                <MenuItem key={album.id} value={album.id}>
                  {album.name} ({album.songIds?.length || 0} songs)
                </MenuItem>
              ))
            ) : (
              <MenuItem disabled>
                <Typography variant="body2" color="text.secondary">
                  No albums available. Create an album first.
                </Typography>
              </MenuItem>
            )}
          </Select>
        </FormControl>
      </Paper>
    </Box>
  );
};

export default SongDetails; 