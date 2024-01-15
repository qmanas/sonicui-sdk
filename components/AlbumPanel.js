import React, { useState } from 'react';
import {
  Box,
  Typography,
  Button,
  TextField,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  List,
  ListItem,
  ListItemText,
  Chip,
  IconButton,
  Paper
} from '@mui/material';
import { Add, Delete, Album } from '@mui/icons-material';

const AlbumItem = ({ album, songs, onRemoveSong, onRemoveAlbum }) => {
  const albumSongs = songs.filter(song => album.songIds.includes(song.id));

  return (
    <Paper sx={{ p: 2, mb: 2 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
        <Typography variant="h6">{album.name}</Typography>
        <IconButton
          size="small"
          onClick={() => onRemoveAlbum(album.id)}
          color="error"
        >
          <Delete />
        </IconButton>
      </Box>
      
      <Typography variant="body2" color="text.secondary" gutterBottom>
        {album.description}
      </Typography>
      
      <Box sx={{ display: 'flex', gap: 1, mb: 2, flexWrap: 'wrap' }}>
        {album.tags?.map((tag) => (
          <Chip key={tag} label={tag} size="small" variant="outlined" />
        ))}
      </Box>
      
      <Typography variant="subtitle2" gutterBottom>
        Songs ({albumSongs.length})
      </Typography>
      
      <List dense>
        {albumSongs.map((song) => (
          <ListItem key={song.id} sx={{ py: 0.5 }}>
            <ListItemText
              primary={song.name}
              secondary={
                <Box sx={{ display: 'flex', gap: 1, mt: 0.5 }}>
                  <Chip
                    label={song.status || 'new'}
                    size="small"
                    color={song.status === 'ready' ? 'success' : 'default'}
                  />
                  {song.moods?.slice(0, 2).map((mood) => (
                    <Chip key={mood} label={mood} size="small" variant="outlined" />
                  ))}
                </Box>
              }
            />
            <IconButton
              size="small"
              onClick={() => onRemoveSong(album.id, song.id)}
              color="error"
            >
              <Delete />
            </IconButton>
          </ListItem>
        ))}
      </List>
    </Paper>
  );
};

const AlbumPanel = ({ albums, songs, onAlbumsUpdate }) => {
  const [newAlbumDialog, setNewAlbumDialog] = useState(false);
  const [newAlbumName, setNewAlbumName] = useState('');
  const [newAlbumDescription, setNewAlbumDescription] = useState('');
  const [newAlbumTags, setNewAlbumTags] = useState('');

  const handleCreateAlbum = () => {
    if (newAlbumName.trim()) {
      const newAlbum = {
        id: Date.now() + Math.random(),
        name: newAlbumName.trim(),
        description: newAlbumDescription.trim(),
        tags: newAlbumTags.split(',').map(tag => tag.trim()).filter(tag => tag),
        songIds: [],
        createdAt: new Date().toISOString()
      };
      
      onAlbumsUpdate([...albums, newAlbum]);
      setNewAlbumDialog(false);
      setNewAlbumName('');
      setNewAlbumDescription('');
      setNewAlbumTags('');
    }
  };

  const handleRemoveAlbum = (albumId) => {
    onAlbumsUpdate(albums.filter(album => album.id !== albumId));
  };

  const handleRemoveSong = (albumId, songId) => {
    const updatedAlbums = albums.map(album => {
      if (album.id === albumId) {
        return {
          ...album,
          songIds: album.songIds.filter(id => id !== songId)
        };
      }
      return album;
    });
    onAlbumsUpdate(updatedAlbums);
  };

  return (
    <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column', p: 2 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
        <Typography variant="h6">
          Albums ({albums.length})
        </Typography>
        <Button
          variant="contained"
          startIcon={<Add />}
          onClick={() => setNewAlbumDialog(true)}
          size="small"
        >
          New Album
        </Button>
      </Box>

      <Box sx={{ flex: 1, overflow: 'auto' }}>
        {albums.length === 0 ? (
          <Box sx={{ textAlign: 'center', mt: 4 }}>
            <Album sx={{ fontSize: 48, color: 'text.secondary', mb: 1 }} />
            <Typography color="text.secondary">
              No albums yet. Create your first album to organize your songs!
            </Typography>
          </Box>
        ) : (
          albums.map((album) => (
            <AlbumItem
              key={album.id}
              album={album}
              songs={songs}
              onRemoveSong={handleRemoveSong}
              onRemoveAlbum={handleRemoveAlbum}
            />
          ))
        )}
      </Box>

      {/* Create Album Dialog */}
      <Dialog open={newAlbumDialog} onClose={() => setNewAlbumDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Create New Album</DialogTitle>
        <DialogContent>
          <TextField
            autoFocus
            margin="dense"
            label="Album Name"
            fullWidth
            value={newAlbumName}
            onChange={(e) => setNewAlbumName(e.target.value)}
            sx={{ mb: 2 }}
          />
          <TextField
            margin="dense"
            label="Description"
            fullWidth
            multiline
            rows={3}
            value={newAlbumDescription}
            onChange={(e) => setNewAlbumDescription(e.target.value)}
            sx={{ mb: 2 }}
          />
          <TextField
            margin="dense"
            label="Tags (comma-separated)"
            fullWidth
            value={newAlbumTags}
            onChange={(e) => setNewAlbumTags(e.target.value)}
            placeholder="e.g., electronic, ambient, chill"
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setNewAlbumDialog(false)}>Cancel</Button>
          <Button onClick={handleCreateAlbum} variant="contained" disabled={!newAlbumName.trim()}>
            Create
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default AlbumPanel; 