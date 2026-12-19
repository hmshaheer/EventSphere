import React from 'react';
import CountUp from './fx/CountUp';

/** Row of live number tiles. items: [{ label, value, hint, tone }] where value is a number or undefined while loading. */
const StatTiles = ({ items, live }) => (
  <div>
    <div className="stat-tiles">
      {items.map((it) => (
        <div key={it.label} className={`stat-tile tone-${it.tone || 'violet'}`}>
          <div className="stat-tile-value"><CountUp to={it.value} /></div>
          <div className="stat-tile-label">{it.label}</div>
          {it.hint ? <div className="stat-tile-hint">{it.hint}</div> : null}
        </div>
      ))}
    </div>
    <div className="live-note"><i className={live ? 'on' : ''} /> {live ? 'Live from the database, refreshes automatically' : 'Connecting to the database...'}</div>
  </div>
);

export default StatTiles;
