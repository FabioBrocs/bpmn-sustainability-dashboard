import { h, render } from 'preact';
import htm from 'htm';
import { DashboardApp } from './components/DashboardApp.js';

/**
 * Main application entry point binding the Preact rendering engine to the DOM.
 */
const html = htm.bind(h);
render(html`<${DashboardApp} />`, document.getElementById('app'));