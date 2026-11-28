import React, { useState, useEffect } from 'react';
import axios from 'axios';
import Login from './components/Login';
import PlaylistList from './components/PlaylistList';
import { SpotifyContext } from './context/SpotifyContext';
import './styles/shared.css';
import { API_URL, BASE_URL } from './config';

function App() {
    const [accessToken, setAccessToken] = useState(null);
    const [authError, setAuthError] = useState(null);

    useEffect(() => {
        // Handle the callback from Spotify
        const urlParams = new URLSearchParams(window.location.search);
        const code = urlParams.get('code');
        const error = urlParams.get('error');

        if (error) {
            console.error('Spotify auth error:', error);
            setAuthError(error);
            window.history.replaceState({}, document.title, window.location.pathname);
            return;
        }

        if (code && !accessToken) {
            // Clear the code from URL to prevent multiple callback attempts
            window.history.replaceState({}, document.title, window.location.pathname);
            
            axios.get(`${API_URL}/callback?code=${code}`)
                .then(response => {
                    if (response.data && response.data.access_token) {
                        setAccessToken(response.data.access_token);
                    } else {
                        console.error('Token error from callback:', response.data);
                        setAuthError(response.data?.error_description || response.data?.error || 'Failed to exchange authorization code');
                    }
                })
                .catch(error => {
                    console.error('Error getting access token:', error);
                    setAuthError(error.message || 'Error getting access token');
                });
        }
    }, [accessToken]);

    return (
        <SpotifyContext.Provider value={{ accessToken }}>
            <div className="App">
                {!accessToken ? (
                    <div className="container">
                        <Login />
                        {authError && (
                            <div style={{ color: '#ff4d4f', marginTop: '16px', fontSize: '14px' }}>
                                Error: {authError}
                            </div>
                        )}
                    </div>
                ) : (
                    <PlaylistList />
                )}
            </div>
        </SpotifyContext.Provider>
    );
}

export default App;