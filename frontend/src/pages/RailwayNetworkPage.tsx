import { useCallback, useMemo, useState } from 'react';
import { GitBranch, MapPin, Search } from 'lucide-react';
import { StatusBadge } from '../components/common/StatusBadge';
import { ErrorBanner, LoadingState } from '../components/common/StateViews';
import { RailwayNetworkMap } from '../components/maps/RailwayNetworkMap';
import { useAsyncData } from '../hooks/useAsyncData';
import { stationService, trackService } from '../services';
import type { Station, TrackSection } from '../types/railway';

export function RailwayNetworkPage() {
  const fetchNetwork = useCallback(async () => {
    const [stations, tracks] = await Promise.all([
      stationService.listStations(),
      trackService.listTracks(),
    ]);
    return { stations, tracks };
  }, []);

  const { data, loading, error, reload } = useAsyncData(fetchNetwork);
  const [selectedStation, setSelectedStation] = useState<Station | null>(null);
  const [selectedTrack, setSelectedTrack] = useState<TrackSection | null>(null);
  const [search, setSearch] = useState('');
  const [tab, setTab] = useState<'stations' | 'tracks'>('tracks');

  const filteredStations = useMemo(() => {
    if (!data) return [];
    const q = search.toLowerCase();
    return data.stations.filter(
      (s) =>
        s.name.toLowerCase().includes(q) ||
        s.code.toLowerCase().includes(q) ||
        s.city.toLowerCase().includes(q)
    );
  }, [data, search]);

  const filteredTracks = useMemo(() => {
    if (!data) return [];
    const q = search.toLowerCase();
    return data.tracks.filter(
      (t) =>
        t.track_id.toLowerCase().includes(q) ||
        t.name.toLowerCase().includes(q)
    );
  }, [data, search]);

  if (loading && !data) return <LoadingState />;
  if (error || !data) {
    return (
      <ErrorBanner
        message={error || 'Unable to load railway network topology.'}
        onRetry={reload}
      />
    );
  }

  const handleSelectStation = (station: Station) => {
    setSelectedStation(station);
    setSelectedTrack(null);
  };

  const handleSelectTrack = (track: TrackSection) => {
    setSelectedTrack(track);
    setSelectedStation(null);
  };

  const trackTone = (avail: TrackSection['availability']) =>
    avail === 'operational'
      ? 'success'
      : avail === 'restricted'
        ? 'warning'
        : avail === 'maintenance_block'
          ? 'info'
          : 'danger';

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* Interactive Map */}
        <div className="panel rounded-xl p-4 xl:col-span-8">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-semibold text-slate-100">
                Interactive Geographical Network Map
              </h2>
              <p className="text-xs text-slate-400">
                Click any station marker or track corridor to inspect capacity,
                distance, and maintenance state.
              </p>
            </div>
            <StatusBadge label="Synthetic Corridor Data" tone="info" />
          </div>

          <RailwayNetworkMap
            stations={data.stations}
            tracks={data.tracks}
            selectedStationId={selectedStation?.station_id}
            selectedTrackId={selectedTrack?.track_id}
            onSelectStation={handleSelectStation}
            onSelectTrack={handleSelectTrack}
            heightClass="h-[480px]"
          />
        </div>

        {/* Inspector + Directory */}
        <div className="flex flex-col gap-4 xl:col-span-4">
          {/* Selected Entity Inspector */}
          <div className="panel rounded-xl p-4">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Asset Inspector
            </h3>
            {selectedStation ? (
              <div className="mt-3 space-y-3">
                <div className="flex items-start justify-between">
                  <div>
                    <span className="font-mono text-xs text-cyan-400">
                      {selectedStation.station_id} · {selectedStation.code}
                    </span>
                    <h4 className="text-base font-semibold text-slate-100">
                      {selectedStation.name}
                    </h4>
                    <p className="text-xs text-slate-400">
                      {selectedStation.city}
                    </p>
                  </div>
                  <StatusBadge
                    label={selectedStation.status}
                    tone={
                      selectedStation.status === 'operational'
                        ? 'success'
                        : selectedStation.status === 'congested'
                          ? 'warning'
                          : 'danger'
                    }
                  />
                </div>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div className="panel-subtle rounded-lg p-2.5">
                    <span className="text-slate-400">Platforms</span>
                    <p className="mt-0.5 font-mono text-sm font-semibold text-slate-100">
                      {selectedStation.platforms}
                    </p>
                  </div>
                  <div className="panel-subtle rounded-lg p-2.5">
                    <span className="text-slate-400">Active Trains</span>
                    <p className="mt-0.5 font-mono text-sm font-semibold text-slate-100">
                      {selectedStation.active_trains_count}
                    </p>
                  </div>
                </div>
                <div className="text-[11px] font-mono text-slate-400">
                  Coords: {selectedStation.latitude.toFixed(4)}° N,{' '}
                  {selectedStation.longitude.toFixed(4)}° E
                </div>
              </div>
            ) : selectedTrack ? (
              <div className="mt-3 space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="font-mono text-xs text-cyan-400">
                      {selectedTrack.track_id}
                    </span>
                    <h4 className="text-base font-semibold text-slate-100">
                      {selectedTrack.name}
                    </h4>
                  </div>
                  <StatusBadge
                    label={selectedTrack.availability.replace('_', ' ')}
                    tone={trackTone(selectedTrack.availability)}
                  />
                </div>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div className="panel-subtle rounded-lg p-2.5">
                    <span className="text-slate-400">Distance</span>
                    <p className="mt-0.5 font-mono text-sm font-semibold text-slate-100">
                      {selectedTrack.distance_km} km
                    </p>
                  </div>
                  <div className="panel-subtle rounded-lg p-2.5">
                    <span className="text-slate-400">Capacity</span>
                    <p className="mt-0.5 font-mono text-sm font-semibold text-slate-100">
                      {selectedTrack.current_reservations}/{selectedTrack.capacity} slots
                    </p>
                  </div>
                  <div className="panel-subtle rounded-lg p-2.5">
                    <span className="text-slate-400">Max Speed</span>
                    <p className="mt-0.5 font-mono text-sm font-semibold text-slate-100">
                      {selectedTrack.max_speed_kmh} km/h
                    </p>
                  </div>
                  <div className="panel-subtle rounded-lg p-2.5">
                    <span className="text-slate-400">Maint. Status</span>
                    <p className="mt-0.5 font-mono text-sm font-semibold capitalize text-slate-100">
                      {selectedTrack.maintenance_status}
                    </p>
                  </div>
                </div>
                {selectedTrack.restriction_note && (
                  <div className="rounded-lg border border-amber-500/35 bg-amber-950/20 p-2.5 text-xs text-amber-200">
                    {selectedTrack.restriction_note}
                  </div>
                )}
              </div>
            ) : (
              <p className="mt-3 text-xs text-slate-400">
                Select a station marker or track segment on the map or directory
                below to inspect live parameters.
              </p>
            )}
          </div>

          {/* Searchable Network Directory */}
          <div className="panel flex flex-1 flex-col rounded-xl p-4">
            <div className="flex items-center gap-2 border-b border-slate-800 pb-3">
              <button
                type="button"
                onClick={() => setTab('tracks')}
                className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium ${
                  tab === 'tracks'
                    ? 'bg-cyan-500/15 text-cyan-300'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <GitBranch className="h-3.5 w-3.5" />
                Tracks ({data.tracks.length})
              </button>
              <button
                type="button"
                onClick={() => setTab('stations')}
                className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium ${
                  tab === 'stations'
                    ? 'bg-cyan-500/15 text-cyan-300'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <MapPin className="h-3.5 w-3.5" />
                Stations ({data.stations.length})
              </button>
            </div>

            <div className="relative mt-3">
              <Search className="pointer-events-none absolute left-2.5 top-2.5 h-3.5 w-3.5 text-slate-500" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={`Filter ${tab}...`}
                className="w-full rounded-lg border border-slate-700/80 bg-slate-900/80 py-1.5 pl-8 pr-3 text-xs text-slate-100 placeholder:text-slate-500 focus:border-cyan-500/60 focus:outline-none"
              />
            </div>

            <div className="mt-3 max-h-64 space-y-2 overflow-y-auto pr-1">
              {tab === 'tracks'
                ? filteredTracks.map((t) => (
                    <button
                      key={t.track_id}
                      type="button"
                      onClick={() => handleSelectTrack(t)}
                      className={`w-full rounded-lg border p-2.5 text-left transition-colors ${
                        selectedTrack?.track_id === t.track_id
                          ? 'border-cyan-500/60 bg-cyan-500/10'
                          : 'border-slate-800 bg-slate-900/50 hover:border-slate-700'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-xs font-semibold text-cyan-300">
                          {t.track_id}
                        </span>
                        <StatusBadge
                          label={t.availability.replace('_', ' ')}
                          tone={trackTone(t.availability)}
                        />
                      </div>
                      <p className="mt-1 truncate text-xs text-slate-200">
                        {t.name}
                      </p>
                      <p className="mt-0.5 font-mono text-[11px] text-slate-400">
                        {t.distance_km} km · Cap {t.current_reservations}/{t.capacity}
                      </p>
                    </button>
                  ))
                : filteredStations.map((s) => (
                    <button
                      key={s.station_id}
                      type="button"
                      onClick={() => handleSelectStation(s)}
                      className={`w-full rounded-lg border p-2.5 text-left transition-colors ${
                        selectedStation?.station_id === s.station_id
                          ? 'border-cyan-500/60 bg-cyan-500/10'
                          : 'border-slate-800 bg-slate-900/50 hover:border-slate-700'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-xs font-semibold text-cyan-300">
                          {s.code}
                        </span>
                        <StatusBadge
                          label={s.status}
                          tone={
                            s.status === 'operational'
                              ? 'success'
                              : s.status === 'congested'
                                ? 'warning'
                                : 'danger'
                          }
                        />
                      </div>
                      <p className="mt-1 truncate text-xs text-slate-200">
                        {s.name}
                      </p>
                      <p className="mt-0.5 text-[11px] text-slate-400">
                        {s.city} · {s.platforms} platforms
                      </p>
                    </button>
                  ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

