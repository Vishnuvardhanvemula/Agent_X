// Local browser preview entry. It mounts the real panel with stubbed UI Kit
// components and local fixtures. Not part of the deployed Forge app.
import React from 'react';
import '../index.jsx';
import { PREVIEW_STATES } from '../fixtures';

const bar = document.getElementById('state-bar');
const params = new URLSearchParams(window.location.search);
const active = params.get('state') || 'warm';

if (bar) {
  bar.innerHTML = '';
  const label = document.createElement('span');
  label.className = 'state-label';
  label.textContent = 'Preview state:';
  bar.appendChild(label);

  PREVIEW_STATES.forEach((state) => {
    const link = document.createElement('a');
    link.href = `?state=${state}`;
    link.textContent = state;
    link.className = state === active ? 'state-link state-link-active' : 'state-link';
    bar.appendChild(link);
  });
}
