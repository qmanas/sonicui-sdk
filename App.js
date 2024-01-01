import React, { useState, useEffect } from 'react';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import Box from '@mui/material/Box';
import './App.css';
import SongList from './components/SongList';
import SongDetails from './components/SongDetails';
import AlbumPanel from './components/AlbumPanel';
import Header from './components/Header';
import { groupSimilarFiles, suggestGroupName } from './utils/fuzzyMatch';

const theme = createTheme({
  palette: {
    mode: 'dark',
    primary: {
      main: '#2196f3',
    },
    secondary: {
      main: '#f50057',
    },
    background: {
      default: '#121212',
      paper: '#1e1e1e',
    },
  },
});

function App() {
  const [songs, setSongs] = useState([]);
  const [selectedSong, setSelectedSong] = useState(null);
  const [albums, setAlbums] = useState([]);
  const [tags, setTags] = useState([]);
  const [directories, setDirectories] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const data = await window.electronAPI.loadData();
      
      // Clean up existing song names by removing file extensions
      const cleanedSongs = (data.songs || []).map(song => ({
        ...song,
        name: song.name
          .replace(/\.(wav|mp3|flac|aac|m4a|ogg|wma)$/i, '')
          .trim()
      }));
      
      setSongs(cleanedSongs);
      setAlbums(data.albums || []);
      setTags(data.tags || []);
      setDirectories(data.directories || []);
    } catch (error) {
      console.error('Error loading data:', error);
    }
  };

  const saveData = async () => {
    try {
      await window.electronAPI.saveData({
        songs,
        albums,
        tags,
        directories
      });
    } catch (error) {
      console.error('Error saving data:', error);
    }
  };

  const handleSongSelect = (song) => {
    setSelectedSong(song);
  };

  const handleSongUpdate = (updatedSong) => {
    setSongs(prevSongs => 
      prevSongs.map(song => 
        song.id === updatedSong.id ? updatedSong : song
      )
    );
    setSelectedSong(updatedSong);
    saveData();
  };

  const handleScanDirectories = async () => {
    try {
      setLoading(true);
      const selectedDirectories = await window.electronAPI.selectDirectories();
      if (selectedDirectories && selectedDirectories.length > 0) {
        const scanResult = await window.electronAPI.scanMusicFiles(selectedDirectories);
        const groupedSongs = groupSongsByName(scanResult.musicFiles);
        
        // Merge with existing songs, avoiding duplicates
        setSongs(prevSongs => {
          const existingSongNames = new Set(prevSongs.map(song => song.name));
          const newSongs = groupedSongs.filter(song => !existingSongNames.has(song.name));
          return [...prevSongs, ...newSongs];
        });
        
        // Add new directories to the list
        setDirectories(prevDirs => {
          const newDirs = scanResult.scannedDirectories.filter(dir => !prevDirs.includes(dir));
          return [...prevDirs, ...newDirs];
        });
        
        saveData();
      }
    } catch (error) {
      console.error('Error scanning directories:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleRemoveDirectory = async (directoryPath) => {
    try {
      const updatedData = await window.electronAPI.removeDirectory(directoryPath);
      setSongs(updatedData.songs);
      setDirectories(updatedData.directories);
      setSelectedSong(null); // Clear selection if the selected song was removed
    } catch (error) {
      console.error('Error removing directory:', error);
    }
  };

  const handleFuzzyRegroup = (similarityThreshold) => {
    // Extract all file information for regrouping
    const allFiles = [];
    songs.forEach(song => {
      song.versions.forEach(version => {
        allFiles.push({
          originalName: version.path.split('/').pop() || version.path.split('\\').pop(),
          path: version.path,
          extension: version.extension,
          size: version.size,
          modified: version.modified,
          directory: version.directory,
          songId: song.id,
          currentSongName: song.name
        });
      });
    });

    // Group files using fuzzy matching
    const groups = groupSimilarFiles(allFiles, similarityThreshold);
    
    // Convert groups back to song format
    const newSongs = groups.map(group => {
      const suggestedName = suggestGroupName(group);
      
      return {
        id: Date.now() + Math.random(),
        name: suggestedName,
        versions: group.map(file => ({
          id: Date.now() + Math.random(),
          path: file.path,
          extension: file.extension,
          size: file.size,
          modified: file.modified,
          directory: file.directory,
          isLatest: false
        })),
        tags: [],
        moods: [],
        status: 'new'
      };
    });

    // Mark the most recent version as latest for each song
    newSongs.forEach(song => {
      if (song.versions.length > 0) {
        const latestVersion = song.versions.reduce((latest, current) => 
          new Date(current.modified) > new Date(latest.modified) ? current : latest
        );
        latestVersion.isLatest = true;
      }
    });

    setSongs(newSongs);
    setSelectedSong(null); // Clear selection since songs have changed
    saveData();
  };

  const groupSongsByName = (musicFiles) => {
    const groups = {};
    
    musicFiles.forEach(file => {
      // Enhanced song name extraction (remove common suffixes and patterns)
      let songName = file.name
        // Remove file extensions that might be appended
        .replace(/\.(wav|mp3|flac|aac|m4a|ogg|wma)$/i, '')
        // Remove common suffixes and patterns
        .replace(/[-_\s]*(v\d+|version|final|remix|mix|edit|demo|draft|rough|master|stereo|mono|instrumental|acapella|clean|explicit|radio|extended|short|long)[-_\s]*/gi, '')
        .replace(/[-_\s]+/g, ' ')
        .replace(/^\s+|\s+$/g, '') // trim
        .replace(/^[0-9]+\.?\s*/, '') // remove leading numbers
        .replace(/\s*\([^)]*\)\s*/g, '') // remove parentheses content
        .replace(/\s*\[[^\]]*\]\s*/g, '') // remove bracket content
        .trim();
      
      // Skip if song name is empty after cleaning
      if (!songName) {
        songName = file.name; // fallback to original name
      }
      
      if (!groups[songName]) {
        groups[songName] = {
          id: Date.now() + Math.random(),
          name: songName,
          versions: [],
          tags: [],
          moods: [],
          status: 'new'
        };
      }
      
      groups[songName].versions.push({
        id: Date.now() + Math.random(),
        path: file.path,
        extension: file.extension,
        size: file.size,
        modified: file.modified,
        directory: file.directory,
        isLatest: false
      });
    });

    // Mark the most recent version as latest for each song
    Object.values(groups).forEach(song => {
      if (song.versions.length > 0) {
        const latestVersion = song.versions.reduce((latest, current) => 
          new Date(current.modified) > new Date(latest.modified) ? current : latest
        );
        latestVersion.isLatest = true;
      }
    });

    return Object.values(groups);
  };

  const handleRemoveSongFromAlbum = (albumId, songId) => {
    const updatedAlbums = albums.map(album => {
      if (album.id === albumId) {
        return {
          ...album,
          songIds: album.songIds.filter(id => id !== songId)
        };
      }
      return album;
    });
    setAlbums(updatedAlbums);
    saveData();
  };

  const handleAddToAlbum = (albumId, songId) => {
    const updatedAlbums = albums.map(album => {
      if (album.id === albumId && !album.songIds.includes(songId)) {
        return {
          ...album,
          songIds: [...album.songIds, songId]
        };
      }
      return album;
    });
    setAlbums(updatedAlbums);
    saveData();
  };

  const handleRemoveAlbum = (albumId) => {
    const updatedAlbums = albums.filter(album => album.id !== albumId);
    setAlbums(updatedAlbums);
    saveData();
  };

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Box sx={{ display: 'flex', flexDirection: 'column', height: '100vh' }}>
        <Header 
          onScanDirectories={handleScanDirectories} 
          loading={loading}
          directories={directories}
          onRemoveDirectory={handleRemoveDirectory}
          songs={songs}
          onRegroupSongs={handleFuzzyRegroup}
        />
        <Box sx={{ display: 'flex', flex: 1, overflow: 'hidden' }}>
          <Box sx={{ width: '30%', borderRight: 1, borderColor: 'divider' }}>
            <SongList 
              songs={songs} 
              onSongSelect={handleSongSelect}
              selectedSong={selectedSong}
            />
          </Box>
          <Box sx={{ width: '40%', borderRight: 1, borderColor: 'divider' }}>
            <SongDetails 
              song={selectedSong}
              onSongUpdate={handleSongUpdate}
              tags={tags}
              songs={songs}
              albums={albums}
              onRemoveSongFromAlbum={handleRemoveSongFromAlbum}
              onAddToAlbum={handleAddToAlbum}
            />
          </Box>
          <Box sx={{ width: '30%' }}>
            <AlbumPanel
              albums={albums}
              songs={songs}
              onAlbumsUpdate={setAlbums}
              onRemoveSong={handleRemoveSongFromAlbum}
              onRemoveAlbum={handleRemoveAlbum}
            />
          </Box>
        </Box>
      </Box>
    </ThemeProvider>
  );
}

export default App;
