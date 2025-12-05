import React, { useState, useEffect } from 'react';
import useSettingsStore from '../../store/useSettingsStore';
import { useLocation } from '../../hooks/useLocation';
import GlassCard from '../../components/ui/GlassCard';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import { MapPin, Save, RefreshCw, CheckCircle, Search, FileText, Calendar, Mail, Moon, Sun, Clock } from 'lucide-react';

const Settings = () => {
    const {
        companyLocation,
        updateCompanyLocation,
        theme,
        toggleTheme,
        reportSettings,
        updateReportSettings
    } = useSettingsStore();

    const { getCurrentLocation, isLoading } = useLocation();

    // State
    const [radius, setRadius] = useState(companyLocation.radius);
    const [manualLat, setManualLat] = useState(companyLocation.lat);
    const [manualLng, setManualLng] = useState(companyLocation.lng);
    const [successMsg, setSuccessMsg] = useState('');
    const [searchQuery, setSearchQuery] = useState('');
    const [isSearching, setIsSearching] = useState(false);

    // Sync state when store updates
    useEffect(() => {
        setManualLat(companyLocation.lat);
        setManualLng(companyLocation.lng);
        setRadius(companyLocation.radius);
    }, [companyLocation]);

    const handleSetCurrentLocation = async () => {
        try {
            const location = await getCurrentLocation();
            updateCompanyLocation({
                ...companyLocation,
                lat: location.lat,
                lng: location.lng
            });
            setSuccessMsg('Location updated to your current position!');
            setTimeout(() => setSuccessMsg(''), 3000);
        } catch (error) {
            console.error("Failed to get location", error);
        }
    };

    const handleSaveRadius = () => {
        updateCompanyLocation({
            ...companyLocation,
            radius: Number(radius)
        });
        setSuccessMsg('Radius updated successfully!');
        setTimeout(() => setSuccessMsg(''), 3000);
    };

    const handleSearchLocation = async () => {
        if (!searchQuery.trim()) return;
        setIsSearching(true);
        try {
            const response = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(searchQuery)}`);
            const data = await response.json();

            if (data && data.length > 0) {
                const { lat, lon, display_name } = data[0];
                updateCompanyLocation({
                    ...companyLocation,
                    lat: parseFloat(lat),
                    lng: parseFloat(lon)
                });
                setSuccessMsg(`Location set to: ${display_name.split(',')[0]}!`);
                setSearchQuery(''); // Clear search
            } else {
                alert('Location not found. Please try a different name.');
            }
        } catch (error) {
            console.error(error);
            alert('Failed to search location.');
        } finally {
            setIsSearching(false);
            setTimeout(() => setSuccessMsg(''), 3000);
        }
    };

    return (
        <div className="space-y-6 max-w-2xl mx-auto">
            <header className="mb-8">
                <h1 className="text-3xl font-bold text-gray-800 dark:text-white">Company Settings</h1>
                <p className="text-gray-500 dark:text-gray-400">Manage office location and app preferences.</p>
            </header>

            {/* Location Settings */}
            <GlassCard>
                <div className="flex items-center gap-3 mb-6">
                    <div className="p-3 bg-indigo-100 dark:bg-indigo-900/30 rounded-xl text-indigo-600 dark:text-indigo-400">
                        <MapPin size={24} />
                    </div>
                    <div>
                        <h2 className="text-xl font-bold text-gray-800 dark:text-white">Office Location</h2>
                        <p className="text-sm text-gray-500">Set the center point for employee check-ins.</p>
                    </div>
                </div>

                <div className="space-y-6">
                    {/* Current Values Display */}
                    <div className="bg-white/40 dark:bg-black/20 p-4 rounded-xl space-y-2">
                        <div className="flex justify-between text-sm">
                            <span className="text-gray-500">Current Latitude:</span>
                            <span className="font-mono font-medium">{companyLocation.lat.toFixed(6)}</span>
                        </div>
                        <div className="flex justify-between text-sm">
                            <span className="text-gray-500">Current Longitude:</span>
                            <span className="font-mono font-medium">{companyLocation.lng.toFixed(6)}</span>
                        </div>
                    </div>

                    {/* Action Buttons & Search */}
                    <div className="space-y-4">
                        <Button
                            onClick={handleSetCurrentLocation}
                            isLoading={isLoading}
                            className="bg-indigo-600 hover:bg-indigo-700 text-white shadow-indigo-500/30 w-full"
                        >
                            <MapPin className="w-4 h-4 mr-2" />
                            Use My GPS
                        </Button>

                        <div className="relative flex gap-2">
                            <div className="flex-1">
                                <Input
                                    placeholder="Search location (e.g. Chennai, Mumbai)..."
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    onKeyDown={(e) => e.key === 'Enter' && handleSearchLocation()}
                                    className="w-full"
                                />
                            </div>
                            <Button
                                variant="secondary"
                                onClick={handleSearchLocation}
                                isLoading={isSearching}
                            >
                                <Search className="w-4 h-4" />
                            </Button>
                        </div>
                    </div>

                    {/* Manual Entry */}
                    <div className="pt-4 border-t border-gray-200 dark:border-gray-700">
                        <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">Manual Coordinates</p>
                        <div className="grid grid-cols-2 gap-3 mb-3">
                            <div>
                                <label className="text-xs text-gray-500 mb-1 block">Latitude</label>
                                <Input
                                    type="number"
                                    step="any"
                                    placeholder="e.g. 12.9716"
                                    value={manualLat}
                                    onChange={(e) => setManualLat(e.target.value)}
                                />
                            </div>
                            <div>
                                <label className="text-xs text-gray-500 mb-1 block">Longitude</label>
                                <Input
                                    type="number"
                                    step="any"
                                    placeholder="e.g. 77.5946"
                                    value={manualLng}
                                    onChange={(e) => setManualLng(e.target.value)}
                                />
                            </div>
                        </div>
                        <Button
                            onClick={() => {
                                if (manualLat && manualLng) {
                                    updateCompanyLocation({
                                        ...companyLocation,
                                        lat: parseFloat(manualLat),
                                        lng: parseFloat(manualLng)
                                    });
                                    setSuccessMsg('Manual coordinates saved!');
                                    setTimeout(() => setSuccessMsg(''), 3000);
                                }
                            }}
                            variant="secondary"
                            className="w-full"
                        >
                            <Save className="w-4 h-4 mr-2" />
                            Update Manual Location
                        </Button>
                    </div>

                    <div className="pt-4 border-t border-gray-200 dark:border-gray-700">
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                            Allowed Radius (meters)
                        </label>
                        <div className="flex gap-3">
                            <Input
                                type="number"
                                value={radius}
                                onChange={(e) => setRadius(e.target.value)}
                                className="flex-1"
                            />
                            <Button onClick={handleSaveRadius} variant="secondary">
                                <Save className="w-4 h-4 mr-2" />
                                Save Radius
                            </Button>
                        </div>
                    </div>

                    {successMsg && (
                        <div className="flex items-center gap-2 text-green-600 bg-green-50 dark:bg-green-900/20 p-3 rounded-lg text-sm animate-in fade-in slide-in-from-top-2">
                            <CheckCircle size={16} />
                            {successMsg}
                        </div>
                    )}
                </div>
            </GlassCard>

            {/* Automated Reporting Section */}
            <GlassCard>
                <div className="flex items-center gap-3 mb-6">
                    <div className="p-3 bg-blue-100 dark:bg-blue-900/30 rounded-xl text-blue-600 dark:text-blue-400">
                        <FileText size={24} />
                    </div>
                    <div>
                        <h2 className="text-xl font-bold text-gray-800 dark:text-white">Automated Reports</h2>
                        <p className="text-sm text-gray-500">Configure monthly attendance report.</p>
                    </div>
                </div>

                <div className="space-y-4">
                    <div className="flex items-center justify-between p-4 bg-gray-50 dark:bg-white/5 rounded-xl">
                        <div>
                            <div className="font-medium text-gray-800 dark:text-white">Enable Auto-Report</div>
                            <div className="text-sm text-gray-500">Generate and prompt for Excel report monthly</div>
                        </div>
                        <label className="relative inline-flex items-center cursor-pointer">
                            <input
                                type="checkbox"
                                className="sr-only peer"
                                checked={reportSettings?.enabled || false}
                                onChange={(e) => updateReportSettings({ enabled: e.target.checked })}
                            />
                            <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-indigo-300 dark:peer-focus:ring-indigo-800 rounded-full peer dark:bg-gray-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-gray-600 peer-checked:bg-indigo-600"></div>
                        </label>
                    </div>

                    {reportSettings?.enabled && (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 animate-in fade-in slide-in-from-top-4 duration-300">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                    Report Date & Time
                                </label>
                                <div className="flex gap-2">
                                    <div className="relative flex-1">
                                        <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                                        <input
                                            type="number"
                                            min="1"
                                            max="28"
                                            value={reportSettings.dayOfMonth || 5}
                                            onChange={(e) => updateReportSettings({ dayOfMonth: parseInt(e.target.value) })}
                                            className="w-full pl-10 pr-4 py-2 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-white/5 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                            placeholder="Day"
                                        />
                                    </div>
                                    <div className="relative flex-1">
                                        <Clock className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                                        <input
                                            type="time"
                                            value={reportSettings.timeOfDay || "09:00"}
                                            onChange={(e) => updateReportSettings({ timeOfDay: e.target.value })}
                                            className="w-full pl-10 pr-4 py-2 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-white/5 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                        />
                                    </div>
                                </div>
                                <p className="text-xs text-gray-400 mt-1">Triggers on this day at this time.</p>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                    Admin Email
                                </label>
                                <div className="relative">
                                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                                    <input
                                        type="email"
                                        value={reportSettings.adminEmail || ''}
                                        onChange={(e) => updateReportSettings({ adminEmail: e.target.value })}
                                        placeholder="admin@company.com"
                                        className="w-full pl-10 pr-4 py-2 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-white/5 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                    />
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </GlassCard>

            {/* Theme Settings */}
            <GlassCard>
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className="p-3 bg-purple-100 dark:bg-purple-900/30 rounded-xl text-purple-600 dark:text-purple-400">
                            <RefreshCw size={24} />
                        </div>
                        <div>
                            <h2 className="text-xl font-bold text-gray-800 dark:text-white">App Theme</h2>
                            <p className="text-sm text-gray-500">Current: <span className="capitalize">{theme}</span></p>
                        </div>
                    </div>
                    <Button onClick={toggleTheme} variant="secondary">
                        <span className="flex items-center gap-2">
                            {theme === 'light' ? <Moon size={16} /> : <Sun size={16} />}
                            Toggle Theme
                        </span>
                    </Button>
                </div>
            </GlassCard>
        </div>
    );
};

export default Settings;
