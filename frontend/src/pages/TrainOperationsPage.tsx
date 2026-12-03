import { useCallback, useMemo, useState } from 'react';
import { Filter, Search, TrainFront } from 'lucide-react';
import { DataTable, type ColumnDef } from '../components/common/DataTable';
import { Modal } from '../components/common/Modal';
import { StatusBadge } from '../components/common/StatusBadge';
import { ErrorBanner, LoadingState } from '../components/common/StateViews';
import { useAsyncData } from '../hooks/useAsyncData';
import { trainService } from '../services';
import type { Train, TrainOperationalStatus, TrainType } from '../types/railway';

export function TrainOperationsPage() {
  const fetchTrains = useCallback(() => trainService.listTrains(), []);
  const { data: trains, loading, error, reload } = useAsyncData(fetchTrains);

  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<TrainType | 'all'>('all');
  const [statusFilter, setStatusFilter] = useState<
    TrainOperationalStatus | 'all'
  >('all');
  const [selectedTrain, setSelectedTrain] = useState<Train | null>(null);

  const filteredTrains = useMemo(() => {
    if (!trains) return [];
    const q = search.toLowerCase();
    return trains.filter((t) => {
      const matchesSearch =
        t.train_id.toLowerCase().includes(q) ||
        t.train_name.toLowerCase().includes(q) ||
        t.current_station.toLowerCase().includes(q) ||
        t.next_station.toLowerCase().includes(q);
      const matchesCat =
        categoryFilter === 'all' || t.train_type === categoryFilter;
      const matchesStatus =
        statusFilter === 'all' || t.operational_status === statusFilter;
      return matchesSearch && matchesCat && matchesStatus;
    });
  }, [trains, search, categoryFilter, statusFilter]);

  const statusTone = (status: TrainOperationalStatus) => {
    switch (status) {
      case 'on_time':
      case 'in_transit':
        return 'success';
      case 'at_station':
        return 'info';
      case 'delayed':
        return 'warning';
      case 'held':
        return 'danger';
    }
  };

  const columns: ColumnDef<Train>[] = [
    {
      key: 'train_id',
      header: 'Train ID',
      sortable: true,
      sortValue: (t) => t.train_id,
      render: (t) => (
        <span className="font-mono text-xs font-semibold text-cyan-300">
          {t.train_id}
        </span>
      ),
    },
    {
      key: 'train_name',
      header: 'Train Name',
      sortable: true,
      sortValue: (t) => t.train_name,
      render: (t) => (
        <span className="font-medium text-slate-100">{t.train_name}</span>
      ),
    },
    {
      key: 'train_type',
      header: 'Category',
      sortable: true,
      sortValue: (t) => t.train_type,
      render: (t) => (
        <span className="rounded bg-slate-800 px-2 py-0.5 text-[11px] uppercase tracking-wide text-slate-300">
          {t.train_type}
        </span>
      ),
    },
    {
      key: 'priority',
      header: 'Priority',
      sortable: true,
      sortValue: (t) => t.priority,
      render: (t) => (
        <span className="font-mono text-xs text-slate-200">P{t.priority}</span>
      ),
    },
    {
      key: 'average_speed',
      header: 'Avg Speed',
      sortable: true,
      sortValue: (t) => t.average_speed,
      render: (t) => (
        <span className="font-mono text-xs tabular-nums text-slate-300">
          {t.average_speed} km/h
        </span>
      ),
    },
    {
      key: 'current_station',
      header: 'Current Station',
      sortable: true,
      sortValue: (t) => t.current_station,
      render: (t) => (
        <span className="font-mono text-xs text-slate-300">
          {t.current_station.replace('STN-', '')}
        </span>
      ),
    },
    {
      key: 'next_station',
      header: 'Next Station',
      sortable: true,
      sortValue: (t) => t.next_station,
      render: (t) => (
        <span className="font-mono text-xs text-slate-300">
          {t.next_station.replace('STN-', '')}
        </span>
      ),
    },
    {
      key: 'estimated_arrival',
      header: 'ETA',
      sortable: true,
      sortValue: (t) => t.estimated_arrival,
      render: (t) => (
        <div className="font-mono text-xs tabular-nums">
          <span className="text-slate-100">{t.estimated_arrival}</span>
          {t.delay_minutes > 0 && (
            <span className="ml-1.5 text-amber-400">+{t.delay_minutes}m</span>
          )}
        </div>
      ),
    },
    {
      key: 'operational_status',
      header: 'Status',
      sortable: true,
      sortValue: (t) => t.operational_status,
      render: (t) => (
        <StatusBadge
          label={t.operational_status.replace('_', ' ')}
          tone={statusTone(t.operational_status)}
        />
      ),
    },
  ];

  if (loading && !trains) return <LoadingState />;
  if (error || !trains) {
    return (
      <ErrorBanner
        message={error || 'Unable to fetch active train fleet.'}
        onRetry={reload}
      />
    );
  }

  return (
    <div className="space-y-5">
      {/* Filter Toolbar */}
      <div className="panel flex flex-wrap items-center justify-between gap-3 rounded-xl p-4">
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative w-64 max-w-full">
            <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-500" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search train ID, name, station..."
              className="w-full rounded-lg border border-slate-700/80 bg-slate-900/90 py-2 pl-9 pr-3 text-xs text-slate-100 placeholder:text-slate-500 focus:border-cyan-500/60 focus:outline-none"
            />
          </div>

          <div className="flex items-center gap-2">
            <Filter className="h-3.5 w-3.5 text-slate-400" />
            <select
              value={categoryFilter}
              onChange={(e) =>
                setCategoryFilter(e.target.value as TrainType | 'all')
              }
              className="rounded-lg border border-slate-700/80 bg-slate-900 px-3 py-2 text-xs text-slate-200 focus:border-cyan-500/60 focus:outline-none"
            >
              <option value="all">All Categories</option>
              <option value="superfast">Superfast</option>
              <option value="express">Express</option>
              <option value="passenger">Passenger</option>
              <option value="freight">Freight</option>
            </select>

            <select
              value={statusFilter}
              onChange={(e) =>
                setStatusFilter(
                  e.target.value as TrainOperationalStatus | 'all'
                )
              }
              className="rounded-lg border border-slate-700/80 bg-slate-900 px-3 py-2 text-xs text-slate-200 focus:border-cyan-500/60 focus:outline-none"
            >
              <option value="all">All Statuses</option>
              <option value="on_time">On Time</option>
              <option value="in_transit">In Transit</option>
              <option value="at_station">At Station</option>
              <option value="delayed">Delayed</option>
              <option value="held">Held</option>
            </select>
          </div>
        </div>

        <span className="font-mono text-xs text-slate-400">
          Showing {filteredTrains.length} of {trains.length} trains
        </span>
      </div>

      <DataTable
        data={filteredTrains}
        columns={columns}
        rowKey={(t) => t.train_id}
        onRowClick={setSelectedTrain}
        emptyTitle="No trains match current filters"
        emptyDescription="Clear search text or reset category/status filters."
      />

      <Modal
        open={Boolean(selectedTrain)}
        title={
          selectedTrain
            ? `${selectedTrain.train_id} — ${selectedTrain.train_name}`
            : ''
        }
        subtitle="Train Dispatch Telemetry"
        onClose={() => setSelectedTrain(null)}
      >
        {selectedTrain && (
          <div className="space-y-4 text-xs">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-slate-300">
                <TrainFront className="h-4 w-4 text-cyan-400" />
                <span className="uppercase">{selectedTrain.train_type}</span>
                <span>· Priority P{selectedTrain.priority}</span>
              </div>
              <StatusBadge
                label={selectedTrain.operational_status.replace('_', ' ')}
                tone={statusTone(selectedTrain.operational_status)}
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="panel-subtle rounded-lg p-3">
                <span className="text-slate-400">Current → Next</span>
                <p className="mt-1 font-mono text-sm font-semibold text-slate-100">
                  {selectedTrain.current_station.replace('STN-', '')} →{' '}
                  {selectedTrain.next_station.replace('STN-', '')}
                </p>
              </div>
              <div className="panel-subtle rounded-lg p-3">
                <span className="text-slate-400">Assigned Track</span>
                <p className="mt-1 font-mono text-sm font-semibold text-cyan-300">
                  {selectedTrain.assigned_track}
                </p>
              </div>
              <div className="panel-subtle rounded-lg p-3">
                <span className="text-slate-400">Average Speed</span>
                <p className="mt-1 font-mono text-sm font-semibold text-slate-100">
                  {selectedTrain.average_speed} km/h
                </p>
              </div>
              <div className="panel-subtle rounded-lg p-3">
                <span className="text-slate-400">ETA / Delay</span>
                <p className="mt-1 font-mono text-sm font-semibold text-slate-100">
                  {selectedTrain.estimated_arrival} (
                  {selectedTrain.delay_minutes > 0
                    ? `+${selectedTrain.delay_minutes} min`
                    : 'On time'}
                  )
                </p>
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}

