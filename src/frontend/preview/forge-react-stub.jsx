// Local browser preview only. Mimics the small set of Forge UI Kit components
// the panel uses. It is not part of the deployed Forge app.
import React from 'react';
import { createRoot } from 'react-dom/client';

const SPACE = {
  'space.0': 0,
  'space.025': 2,
  'space.050': 4,
  'space.075': 6,
  'space.100': 8,
  'space.150': 12,
  'space.200': 16,
  'space.250': 20,
  'space.300': 24,
  'space.400': 32,
};

const gap = (token) => SPACE[token] ?? 8;
const cls = (token) => String(token || '').replace(/[^a-zA-Z0-9]+/g, '-').replace(/^-|-$/g, '');

export const Box = ({ children, padding, backgroundColor }) => (
  <div className={padding ? `box pad-${cls(padding)}` : 'box'} data-surface={backgroundColor}>
    {children}
  </div>
);

export const Stack = ({ children, space }) => (
  <div className="stack" style={{ gap: gap(space) }}>{children}</div>
);

export const Inline = ({ children, space, spread, alignBlock }) => (
  <div
    className="inline"
    style={{
      gap: gap(space),
      justifyContent: spread === 'space-between' ? 'space-between' : 'flex-start',
      alignItems: alignBlock === 'center' ? 'center' : 'flex-start',
    }}
  >
    {children}
  </div>
);

export const Heading = ({ children, as = 'h3' }) => {
  const Tag = ['h1', 'h2', 'h3', 'h4', 'h5', 'h6'].includes(as) ? as : 'h3';
  return <Tag className={`heading heading-${Tag}`}>{children}</Tag>;
};

export const Text = ({ children, size }) => (
  <span className={size === 'small' ? 'text text-small' : 'text'}>{children}</span>
);

export const Button = ({ children, appearance, isDisabled, onClick }) => (
  <button
    type="button"
    className={`btn ${appearance ? `btn-${appearance}` : 'btn-default'}`}
    disabled={Boolean(isDisabled)}
    onClick={onClick}
  >
    {children}
  </button>
);

export const Lozenge = ({ children, appearance = 'default' }) => (
  <span className={`lozenge lozenge-${appearance}`}>{children}</span>
);

export const SectionMessage = ({ children, appearance = 'information', title }) => (
  <div className={`section-message section-message-${appearance}`} role="status">
    {title ? <div className="section-message-title">{title}</div> : null}
    <div className="section-message-body">{children}</div>
  </div>
);

export const Spinner = () => <span className="spinner" aria-label="Loading" />;

export const EmptyState = ({ header, description, primaryAction }) => (
  <div className="empty-state">
    <h4 className="heading heading-h4">{header}</h4>
    <p className="text">{description}</p>
    {primaryAction ? <div>{primaryAction}</div> : null}
  </div>
);

export const DynamicTable = ({ head, rows = [] }) => (
  <table className="table">
    <thead>
      <tr>
        {(head?.cells || []).map((cell) => (
          <th key={cell.key}>{cell.content}</th>
        ))}
      </tr>
    </thead>
    <tbody>
      {rows.map((row) => (
        <tr key={row.key || row.cells?.[0]?.content}>
          {(row.cells || []).map((cell) => (
            <td key={cell.key}>{cell.content}</td>
          ))}
        </tr>
      ))}
    </tbody>
  </table>
);

const ForgeReconciler = {
  render(element) {
    const root = document.getElementById('root');
    if (root) createRoot(root).render(element);
  },
};

export default ForgeReconciler;
