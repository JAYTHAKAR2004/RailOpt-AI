import { useMemo } from 'react';
import {
  CircleMarker,
  MapContainer,
  Polyline,
  Popup,
  TileLayer,
} from 'react-leaflet';
import type { Station, TrackSection } from '../../types/railway';

interface RailwayNetworkMapProps {
  stations: Station[];
  tracks: TrackSection[];
  selectedStationId?: string | null;
  selectedTrackId?: string | null;
  onSelectStation?: (station: Station) => void;
  onSelectTrack?: (track: TrackSection) => void;
  heightClass?: string;
}

const TRACK_COLORS: Record<TrackSection['availability'], string> = {
  operational: '#10b981',
  restricted: '#f59e0b',
  maintenance_block: '#38bdf8',
  conflict: '#f43f5e',
};

const STATION_COLORS: Record<Station['status'], string> = {
  operational: '#38bdf8',
  congested: '#f59e0b',
  maintenance: '#ef4444',
};

export function RailwayNetworkMap({
  stations,
  tracks,
  selectedStationId,
  selectedTrackId,
  onSelectStation,
  onSelectTrack,
  heightClass = 'h-[420px]',
}: RailwayNetworkMapProps) {
  const stationMap = useMemo(() => {
    const map = new Map<string, Station>();
    stations.forEach((s) => map.set(s.station_id, s));
    return map;
  }, [stations]);

  return (
    <div className={`relative w-full overflow-hidden rounded-xl border border-slate-800 ${heightClass}`}>
      <MapContainer
        center={[23.5, 75.0]}
        zoom={5}
        scrollWheelZoom={true}
        className="h-full w-full"
      >
        <TileLayer
          attribution="&copy; OpenStreetMap &copy; CARTO"
          url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
        />

        {tracks.map((track) => {
          const src = stationMap.get(track.source_station);
          const dst = stationMap.get(track.destination_station);
          if (!src || !dst) return null;
          const isSelected = track.track_id === selectedTrackId;
          const color = TRACK_COLORS[track.availability];

          return (
            <Polyline
              key={track.track_id}
              positions={[
                [src.latitude, src.longitude],
                [dst.latitude, dst.longitude],
              ]}
              pathOptions={{
                color: isSelected ? '#e0f2fe' : color,
                weight: isSelected ? 5 : 3.2,
                opacity: isSelected ? 1 : 0.85,
                dashArray:
                  track.availability === 'maintenance_block' ? '6 6' : undefined,
              }}
              eventHandlers={{
                click: () => onSelectTrack?.(track),
              }}
            >
              <Popup>
                <div className="min-w-44 space-y-1 text-xs">
                  <div className="font-mono font-semibold text-cyan-300">
                    {track.track_id}
                  </div>
                  <div className="font-medium text-slate-100">{track.name}</div>
                  <div className="text-slate-400">
                    {track.distance_km} km · Occupancy {track.occupancy_percent}%
                  </div>
                  <div className="text-slate-400">
                    Status: <span className="text-slate-200">{track.availability}</span>
                  </div>
                </div>
              </Popup>
            </Polyline>
          );
        })}

        {stations.map((station) => {
          const isSelected = station.station_id === selectedStationId;
          return (
            <CircleMarker
              key={station.station_id}
              center={[station.latitude, station.longitude]}
              radius={isSelected ? 9 : 6.5}
              pathOptions={{
                color: isSelected ? '#ffffff' : '#0f172a',
                weight: isSelected ? 2.5 : 1.5,
                fillColor: STATION_COLORS[station.status],
                fillOpacity: 0.95,
              }}
              eventHandlers={{
                click: () => onSelectStation?.(station),
              }}
            >
              <Popup>
                <div className="min-w-40 space-y-1 text-xs">
                  <div className="font-mono font-semibold text-cyan-300">
                    {station.code} ({station.station_id})
                  </div>
                  <div className="font-medium text-slate-100">{station.name}</div>
                  <div className="text-slate-400">
                    {station.city} · {station.platforms} platforms
                  </div>
                  <div className="text-slate-400">
                    Active trains: {station.active_trains_count}
                  </div>
                </div>
              </Popup>
            </CircleMarker>
          );
        })}
      </MapContainer>

      {/* Compact operational legend */}
      <div className="pointer-events-none absolute bottom-3 left-3 z-[400] flex flex-wrap items-center gap-3 rounded-lg border border-slate-700/70 bg-slate-950/85 px-3 py-1.5 text-[11px] text-slate-300 backdrop-blur-md">
        <span className="flex items-center gap-1.5">
          <span className="h-2 w-3 rounded-sm bg-emerald-500" /> Operational
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-2 w-3 rounded-sm bg-amber-500" /> Restricted
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-2 w-3 rounded-sm bg-sky-400" /> Maint. Block
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-2 w-3 rounded-sm bg-rose-500" /> Conflict
        </span>
      </div>
    </div>
  );
}

