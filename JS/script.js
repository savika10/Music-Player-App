// State
let currentSongIndex = 0;
let isPlaying = false;
let playlists = [];
let selectedPlaylistId = null;
let currentPlaylist = [];
const savedTheme = localStorage.getItem('theme');

// DOM Elements
const themeCheckbox = document.getElementById('checkbox');
const songListContainer = document.querySelector('.song-list');
const genreFilter = document.getElementById('genre-filter');
const songSearchInput = document.getElementById('song-search');

const currentSongImg = document.getElementById('current-song-img');
const currentSongName = document.getElementById('current-song-name');
const currentSongArtist = document.getElementById('current-song-artist');
const audioPlayer = document.getElementById('audio-player'); 
const playBtn = document.getElementById('play-btn');
const prevBtn = document.getElementById('prev-btn');
const nextBtn = document.getElementById('next-btn');
const addToPlaylistBtn = document.getElementById('add-to-playlist-btn');

const newPlaylistNameInput = document.getElementById('new-playlist-name');
const createPlaylistBtn = document.getElementById('create-playlist-btn');
const playlistSearchInput = document.getElementById('playlist-search');
const allPlaylistsContainer = document.getElementById('all-playlists');
const playlistSongsContainer = document.getElementById('playlist-songs');
const currentPlaylistTitle = document.getElementById('current-playlist-title');


document.addEventListener('DOMContentLoaded', () => {
    showSongs();
    renderPlaylists();
    
    // Theme Toggle
    themeCheckbox.addEventListener('change', toggleTheme);

    // Event Listeners
    genreFilter.addEventListener('change', () => showSongs(genreFilter.value, songSearchInput.value));
    songSearchInput.addEventListener('input', () => showSongs(genreFilter.value, songSearchInput.value));
    
    playBtn.addEventListener('click', togglePlay);
    prevBtn.addEventListener('click', playPrevSong);
    nextBtn.addEventListener('click', playNextSong);
    
    createPlaylistBtn.addEventListener('click', createPlaylist);
    playlistSearchInput.addEventListener('input', renderPlaylists);
    
    addToPlaylistBtn.addEventListener('click', addtoPlaylist);
});

// Theme Management
function toggleTheme() {
    const isDark = themeCheckbox.checked;
    if (isDark) {
        document.documentElement.classList.add('dark');
         localStorage.setItem('theme', 'dark');
    } else {
        document.documentElement.classList.remove('dark');
        localStorage.setItem('theme', 'dark');
    }
}

// important for if actually theme is set to dark in your choice

if (savedTheme === 'dark') {
    themeCheckbox.checked = true;
    document.documentElement.classList.add('dark');
}


// Song Management
function showSongs(genre = 'all', searchQuery = '') {
    songListContainer.innerHTML = '';
    
    const filteredSongs = songs.filter(song => {
        const matchesGenre = genre === 'all' || song.genre === genre;
        const matchesSearch = song.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                              song.artist.toLowerCase().includes(searchQuery.toLowerCase());
        return matchesGenre && matchesSearch;
    });

    currentPlaylist = filteredSongs;

    filteredSongs.forEach(song => {
        const songItem = document.createElement('div');
        songItem.className = 'song-item p-2 border-b border-gray-300 dark:border-gray-700 cursor-pointer hover:bg-pink-300 dark:hover:bg-gray-800 transition-colors flex justify-between items-center';
        songItem.innerHTML = `
            <span>${song.name} - ${song.artist}</span>
            <i class="fa-solid fa-play"></i>
        `;
        songItem.addEventListener('click', () => {
            currentSongIndex = songs.findIndex(s => s.id === song.id);
            renderCurrentSong(songs[currentSongIndex]);
            playAudio();
        });
        songListContainer.appendChild(songItem);
    });
}

function renderCurrentSong(song) {
    if (!song) return;
    
    currentSongName.textContent = song.name;
    currentSongArtist.textContent = song.artist;
    currentSongImg.src = song.img;
    currentSongImg.classList.remove('hidden');
    document.getElementById('default-img').classList.add('hidden');
    
    audioPlayer.src = song.source;
}

function togglePlay() {
    if (!audioPlayer.src) {
        if(songs.length > 0) {
            currentSongIndex = 0;
            renderCurrentSong(songs[0]);
        }
        else return;
    }
    
    if (isPlaying) {
        pauseAudio();
    } else {
        playAudio();
    }
}

function playAudio() {
    audioPlayer.play().catch(e => console.log("Audio play failed (interaction needed): ", e));
    isPlaying = true;
    playBtn.innerHTML = '<i class="fa-solid fa-pause"></i>';
}

function pauseAudio() {
    audioPlayer.pause();
    isPlaying = false;
    playBtn.innerHTML = '<i class="fa-solid fa-play"></i>';
}


function playNextSong() {
    currentSongIndex = (currentSongIndex + 1) % currentPlaylist.length;
    renderCurrentSong(currentPlaylist[currentSongIndex]);
    playAudio();
}

function playPrevSong() {
    currentSongIndex = (currentSongIndex - 1 + currentPlaylist.length) % currentPlaylist.length;
    renderCurrentSong(currentPlaylist[currentSongIndex]);
    playAudio();
}

// Playlist Management
function createPlaylist() {
    const name = newPlaylistNameInput.value.trim();
    if (name) {
        const newPlaylist = {
            id: Date.now(),
            name: name,
            songs: []
        };
        playlists.push(newPlaylist);
        newPlaylistNameInput.value = '';
        renderPlaylists();
    }
}

function renderPlaylists() {
    const searchQuery = playlistSearchInput.value.toLowerCase();
    allPlaylistsContainer.innerHTML = '';
    
    const filteredPlaylists = playlists.filter(p => p.name.toLowerCase().includes(searchQuery));
    
    filteredPlaylists.forEach(playlist => {
        const li = document.createElement('li');
        li.className = `p-2 cursor-pointer hover:bg-pink-300 dark:hover:bg-gray-800 border-b border-gray-300 dark:border-gray-700 flex justify-between items-center ${selectedPlaylistId === playlist.id ? 'bg-pink-300 dark:bg-gray-700' : ''}`;
        li.innerHTML = `<span>${playlist.name}</span> <span class="text-xs">(${playlist.songs.length})</span>`;
        
        li.addEventListener('click', () => {
            selectedPlaylistId = playlist.id;
            renderPlaylists(); 
            renderPlaylistSong();
        });
        
        allPlaylistsContainer.appendChild(li);
    });
}

function addtoPlaylist() {
    if (selectedPlaylistId === null) {
        alert("Please select a playlist first!");
        return;
    }
    
    const currentSong = songs[currentSongIndex];
    const playlistIndex = playlists.findIndex(p => p.id === selectedPlaylistId);
    
    if (playlistIndex !== -1) {
       
        const exists = playlists[playlistIndex].songs.find(s => s.id === currentSong.id);
        if (!exists) {
            playlists[playlistIndex].songs.push(currentSong);
            renderPlaylists();
            renderPlaylistSong();
        } else {
            alert("Song already in this playlist!");
        }
    }
}

function renderPlaylistSong() {
    const playlist = playlists.find(p => p.id === selectedPlaylistId);
    playlistSongsContainer.innerHTML = '';
    
    if (playlist) {
        currentPlaylistTitle.textContent = playlist.name;
        
        if (playlist.songs.length === 0) {
            playlistSongsContainer.innerHTML = '<li class="text-center text-sm opacity-50">No songs yet</li>';
            return;
        }
currentPlaylist=playlist.songs;
console.log(playlist.songs);
        playlist.songs.forEach((song, index) => {
            const li = document.createElement('li');
            li.className = 'p-1 flex justify-between items-center text-sm border-b border-gray-200 dark:border-gray-700';
            li.innerHTML = `
                <span class="truncate w-[70%] cursor-pointer hover:text-blue-500">${song.name}</span>
                <button class="text-red-500 hover:text-red-700 p-1"><i class="fa-solid fa-trash"></i></button>
            `;
            
            // Play song from playlist
            li.querySelector('span').addEventListener('click', () => {
              
                const globalIndex = songs.findIndex(s => s.id === song.id);
                if (globalIndex !== -1) {
                    currentSongIndex = globalIndex;
                    renderCurrentSong(songs[currentSongIndex]);
                    playAudio();
                }
                
            });

            // Remove from playlist
            li.querySelector('button').addEventListener('click', (e) => {
                e.stopPropagation();
                removeFromPlaylist(playlist.id, song.id);
            });
            
            playlistSongsContainer.appendChild(li);
        });
    } else {
        currentPlaylistTitle.textContent = "Select a Playlist";
    }
}

function removeFromPlaylist(playlistId, songId) {
    const playlistIndex = playlists.findIndex(p => p.id === playlistId);
    if (playlistIndex !== -1) {
        playlists[playlistIndex].songs = playlists[playlistIndex].songs.filter(s => s.id !== songId);
        renderPlaylists();
        renderPlaylistSong();
    }
}
