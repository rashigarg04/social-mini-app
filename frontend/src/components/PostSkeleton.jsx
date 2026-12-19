function PostSkeleton() {
  return (
    <div className="card post-card" aria-hidden="true">
      <div className="post-header">
        <div className="post-author">
          <div className="skeleton skeleton-circle" style={{ width: 42, height: 42 }} />
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            <div className="skeleton" style={{ width: 120, height: 14 }} />
            <div className="skeleton" style={{ width: 72, height: 11 }} />
          </div>
        </div>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        <div className="skeleton" style={{ width: '100%', height: 14 }} />
        <div className="skeleton" style={{ width: '82%', height: 14 }} />
      </div>
      <div className="skeleton" style={{ width: '100%', height: 220, borderRadius: 14 }} />
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
        <div className="skeleton" style={{ height: 36, borderRadius: 12 }} />
        <div className="skeleton" style={{ height: 36, borderRadius: 12 }} />
      </div>
    </div>
  );
}

export default PostSkeleton;
