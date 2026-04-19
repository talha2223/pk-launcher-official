// PK Launcher Integration Module
class PKLauncherIntegration {
    constructor() {
        this.launcherAPI = 'http://localhost:8080/api'; // Local launcher API endpoint
        this.isConnected = false;
        this.launcherVersion = null;
    }

    // Check if PK Launcher is running and accessible
    async checkLauncherStatus() {
        try {
            const response = await fetch(`${this.launcherAPI}/status`, {
                method: 'GET',
                timeout: 5000
            });
            
            if (response.ok) {
                const data = await response.json();
                this.isConnected = true;
                this.launcherVersion = data.version;
                return data;
            }
        } catch (error) {
            console.log('PK Launcher not running or not accessible');
            this.isConnected = false;
            return null;
        }
    }

    // Get launcher instances from the running application
    async getInstances() {
        if (!this.isConnected) {
            await this.checkLauncherStatus();
        }

        if (!this.isConnected) {
            throw new Error('PK Launcher is not running');
        }

        try {
            const response = await fetch(`${this.launcherAPI}/instances`);
            if (response.ok) {
                return await response.json();
            }
            throw new Error('Failed to get instances');
        } catch (error) {
            console.error('Error getting instances:', error);
            throw error;
        }
    }

    // Sync instances with Firebase
    async syncInstancesWithFirebase() {
        if (!window.PKLauncherWebsite || !window.PKLauncherWebsite.currentUser) {
            throw new Error('User not logged in');
        }

        try {
            const instances = await this.getInstances();
            await window.PKLauncherWebsite.syncLauncherData({
                instances: instances,
                lastSync: new Date().toISOString()
            });
            
            console.log('Instances synced with Firebase');
            return instances;
        } catch (error) {
            console.error('Error syncing instances:', error);
            throw error;
        }
    }

    // Launch an instance from the website
    async launchInstance(instanceId) {
        if (!this.isConnected) {
            await this.checkLauncherStatus();
        }

        if (!this.isConnected) {
            throw new Error('PK Launcher is not running');
        }

        try {
            const response = await fetch(`${this.launcherAPI}/instances/${instanceId}/launch`, {
                method: 'POST'
            });
            
            if (response.ok) {
                return await response.json();
            }
            throw new Error('Failed to launch instance');
        } catch (error) {
            console.error('Error launching instance:', error);
            throw error;
        }
    }

    // Get launcher settings
    async getSettings() {
        if (!this.isConnected) {
            await this.checkLauncherStatus();
        }

        if (!this.isConnected) {
            throw new Error('PK Launcher is not running');
        }

        try {
            const response = await fetch(`${this.launcherAPI}/settings`);
            if (response.ok) {
                return await response.json();
            }
            throw new Error('Failed to get settings');
        } catch (error) {
            console.error('Error getting settings:', error);
            throw error;
        }
    }

    // Update launcher settings
    async updateSettings(settings) {
        if (!this.isConnected) {
            await this.checkLauncherStatus();
        }

        if (!this.isConnected) {
            throw new Error('PK Launcher is not running');
        }

        try {
            const response = await fetch(`${this.launcherAPI}/settings`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(settings)
            });
            
            if (response.ok) {
                return await response.json();
            }
            throw new Error('Failed to update settings');
        } catch (error) {
            console.error('Error updating settings:', error);
            throw error;
        }
    }

    // Get download progress for mods/instances
    async getDownloadProgress() {
        if (!this.isConnected) {
            await this.checkLauncherStatus();
        }

        if (!this.isConnected) {
            throw new Error('PK Launcher is not running');
        }

        try {
            const response = await fetch(`${this.launcherAPI}/downloads/progress`);
            if (response.ok) {
                return await response.json();
            }
            throw new Error('Failed to get download progress');
        } catch (error) {
            console.error('Error getting download progress:', error);
            throw error;
        }
    }

    // Install mod from website
    async installMod(modId, instanceId) {
        if (!this.isConnected) {
            await this.checkLauncherStatus();
        }

        if (!this.isConnected) {
            throw new Error('PK Launcher is not running');
        }

        try {
            const response = await fetch(`${this.launcherAPI}/instances/${instanceId}/mods/install`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ modId: modId })
            });
            
            if (response.ok) {
                return await response.json();
            }
            throw new Error('Failed to install mod');
        } catch (error) {
            console.error('Error installing mod:', error);
            throw error;
        }
    }

    // Create WebSocket connection for real-time updates
    createWebSocketConnection() {
        if (!this.isConnected) {
            throw new Error('PK Launcher is not running');
        }

        const ws = new WebSocket('ws://localhost:8080/ws');
        
        ws.onopen = () => {
            console.log('WebSocket connection established');
        };
        
        ws.onmessage = (event) => {
            const data = JSON.parse(event.data);
            this.handleWebSocketMessage(data);
        };
        
        ws.onclose = () => {
            console.log('WebSocket connection closed');
        };
        
        ws.onerror = (error) => {
            console.error('WebSocket error:', error);
        };

        return ws;
    }

    // Handle WebSocket messages
    handleWebSocketMessage(data) {
        switch (data.type) {
            case 'instance_launched':
                this.onInstanceLaunched(data.instance);
                break;
            case 'instance_stopped':
                this.onInstanceStopped(data.instance);
                break;
            case 'download_progress':
                this.onDownloadProgress(data.progress);
                break;
            case 'mod_installed':
                this.onModInstalled(data.mod);
                break;
            default:
                console.log('Unknown WebSocket message:', data);
        }
    }

    // Event handlers
    onInstanceLaunched(instance) {
        console.log('Instance launched:', instance);
        // Update UI or notify user
    }

    onInstanceStopped(instance) {
        console.log('Instance stopped:', instance);
        // Update UI or notify user
    }

    onDownloadProgress(progress) {
        console.log('Download progress:', progress);
        // Update progress bar or UI
    }

    onModInstalled(mod) {
        console.log('Mod installed:', mod);
        // Update UI or notify user
    }

    // Check if launcher is installed
    async checkLauncherInstallation() {
        try {
            // Try to detect if launcher is installed
            const response = await fetch('/api/check-launcher');
            if (response.ok) {
                const data = await response.json();
                return data.installed;
            }
        } catch (error) {
            console.log('Could not check launcher installation');
        }
        return false;
    }

    // Get launcher download URL
    getDownloadUrl(platform) {
        const urls = {
            windows: 'https://github.com/your-repo/pk-launcher/releases/latest/download/PK-Launcher-Windows.exe',
            macos: 'https://github.com/your-repo/pk-launcher/releases/latest/download/PK-Launcher-macOS.dmg',
            linux: 'https://github.com/your-repo/pk-launcher/releases/latest/download/PK-Launcher-Linux.AppImage'
        };
        return urls[platform] || urls.windows;
    }
}

// Export for use in other scripts
window.PKLauncherIntegration = PKLauncherIntegration;
