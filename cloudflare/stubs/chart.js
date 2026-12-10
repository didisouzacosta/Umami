// Stand-in for `chart.js` and `chart.js/auto` in the Cloudflare server build (UMI-24). Charts are
// created in the browser only (`new ChartJS` inside a useEffect in src/components/charts/Chart.tsx);
// on the server the module is only loaded, and Chart.tsx sets a default font at its top level. The
// browser bundle keeps the real library.
export default class Chart {
  static defaults = { font: {} };

  static register() {}

  constructor() {
    throw new Error('chart.js não roda no servidor: o gráfico é criado no navegador.');
  }
}

export { Chart };
