function AgentPanel() {
  return (
    <main className="page-container content-page">
      <div className="page-heading">
        <div>
          <p className="eyebrow">Operations workspace</p>
          <h1>Agent Panel</h1>
          <p>Manage delivery updates from your agent workspace.</p>
        </div>
        <span className="heading-icon" aria-hidden="true">
          ✓
        </span>
      </div>

      <section className="panel placeholder-panel">
        <div className="placeholder-icon" aria-hidden="true">
          ↻
        </div>
        <div>
          <h2>Parcel status updates</h2>
          <p>
            This section is ready for agent parcel status updates. Update
            workflows will be added in a later task.
          </p>
        </div>
      </section>
    </main>
  );
}

export default AgentPanel;
