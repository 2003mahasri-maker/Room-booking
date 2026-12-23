export function RoomCardSkeleton() {
  return (
    <div className="luxury-card" style={{ padding: 0 }}>
      <div className="skeleton" style={{ height: 225, borderRadius: 0 }} />
      <div style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 12 }}>
        <div className="skeleton" style={{ height: 18, width: '55%' }} />
        <div className="skeleton" style={{ height: 24, width: '80%' }} />
        <div className="skeleton" style={{ height: 14, width: '95%' }} />
        <div style={{ display: 'flex', gap: 10, marginTop: 8 }}>
          <div className="skeleton" style={{ height: 38, flex: 1, borderRadius: 99 }} />
          <div className="skeleton" style={{ height: 38, flex: 1, borderRadius: 99 }} />
        </div>
      </div>
    </div>
  );
}
