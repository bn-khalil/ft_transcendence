const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const ts = require('typescript');
const React = require('react');
const { renderToStaticMarkup } = require('react-dom/server');

const sourceRoot = path.join(__dirname, '..', 'src');
const pageRoot = 'Pages/CompanyPages/';

function loadComponent(relativePath, mocks = {}) {
  const filename = path.join(sourceRoot, relativePath);
  const code = ts.transpileModule(fs.readFileSync(filename, 'utf8'), {
    compilerOptions: {
      jsx: ts.JsxEmit.ReactJSX,
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2023,
      esModuleInterop: true,
    },
    fileName: filename,
  }).outputText;
  const localRequire = (name) => {
    if (Object.hasOwn(mocks, name)) return mocks[name];
    if (name.endsWith('.svg')) return { __esModule: true, default: '/default-workplace.svg' };
    return require(name);
  };
  const mod = { exports: {} };
  new vm.Script(`(function(require,module,exports){${code}\n})`, { filename })
    .runInThisContext()(localRequire, mod, mod.exports);
  return mod.exports;
}

function formResolver() {
  let resolver;
  const form = loadComponent(pageRoot + 'SharedCompanyForm.jsx', {
    react: { ...React, useState: (initial) => [initial, () => {}] },
    'react-hook-form': {
      useForm: (options) => { resolver = options.resolver; return {}; },
    },
    '../../network/lib/company': {},
  });
  form.useCompanyForm({});
  return resolver;
}

const profile = {
  name: 'ExampleCo',
  logoUrl: 'https://localhost/company/example/upload-image/logo.png',
  url: '', industry: '', employees: '', description: 'Example company',
  photoUrls: ['', '', ''], socialLinks: ['', '', '', '', ''],
};

for (const date of ['', '2020-04-15', '2024-02-29']) {
  test(`company form accepts founded date ${JSON.stringify(date)}`, async () => {
    const result = await formResolver()({ ...profile, foundedDate: date }, {}, { fields: {} });
    assert.deepEqual(result.errors, {});
    assert.equal(result.values.foundedDate, date);
  });
}

for (const date of ['2023-02-29', '2024-02-30', '2024-13-01', '2024-02', 'not-a-date']) {
  test(`company form rejects founded date ${JSON.stringify(date)} without crashing`, async () => {
    const result = await formResolver()({ ...profile, foundedDate: date }, {}, { fields: {} });
    assert.ok(result.errors.foundedDate);
  });
}

for (const [file, states, text] of [
  ['CompaniesPage.jsx', [null, 'loading', ''], 'Loading companies...'],
  ['CompaniesPage.jsx', [null, 'error', ''], 'Could not load companies.'],
  ['PublicCompanyProfile.jsx', [null, false], 'Loading company profile...'],
  ['PublicCompanyProfile.jsx', [null, true], 'Could not load this company profile.'],
]) {
  test(`${file} renders ${text}`, () => {
    let index = 0;
    const { default: Page } = loadComponent(pageRoot + file, {
      react: { ...React, useState: () => [states[index++], () => {}], useEffect: () => {} },
      'react-router-dom': { useParams: () => ({ companyId: 'test-company' }) },
      '../../network/lib/company': {},
      '../../Components/Common/PaginationComponent': {},
      './CompanyProfile': {},
    });
    const html = renderToStaticMarkup(Page());
    assert.ok(html.includes(text), html);
  });
}

async function loadDashboard(failApplicationPage) {
  const values = [];
  const effects = [];
  const calls = { offers: [], applications: [] };
  let index = 0;
  let chart;
  function useState(initial) {
    const key = index++;
    if (!(key in values)) values[key] = initial;
    return [values[key], (value) => { values[key] = value; }];
  }
  function getPage(resource, totalItems) {
    return async (companyId, query) => {
      assert.equal(companyId, 'test-company');
      calls[resource].push(query.page);
      if (resource === 'applications' && query.page === failApplicationPage) throw new Error('Offline');
      const start = query.page * query.size;
      const content = Array.from({ length: Math.min(query.size, totalItems - start) }, (_, item) => ({
        offerId: `offer-${start + item}`, offerTitle: `Offer ${start + item}`,
        appliedDate: '2026-11-02T10:00:00Z',
      }));
      return { data: { content, totalItems, totalPages: Math.ceil(totalItems / query.size) } };
    };
  }
  const { default: Dashboard } = loadComponent(pageRoot + 'CompanyDashboard.jsx', {
    react: { ...React, useState, useEffect: (effect) => effects.push(effect) },
    'react-router-dom': { Link: ({ children }) => React.createElement('a', null, children) },
    '@tremor/react': { BarChart: ({ data }) => { chart = data; return null; } },
    '../AuthPages/Companystore': { __esModule: true, default: (select) => select({ company: { id: 'test-company', name: 'ExampleCo' } }) },
    '../../network/lib/company': {
      getCompanyOffers: getPage('offers', 102),
      getCompanyApplications: getPage('applications', 205),
    },
  });
  Dashboard();
  effects[0]();
  for (let attempts = 0; attempts < 20 && values[0] === null && !values[1]; attempts++) {
    await new Promise((resolve) => setImmediate(resolve));
  }
  assert.ok(values[0] || values[1], 'dashboard loading should finish');
  index = 0;
  const html = renderToStaticMarkup(Dashboard());
  return { html, chart, calls };
}

test('dashboard counts all applications and loads the offer preview', async () => {
  const result = await loadDashboard();
  assert.deepEqual(result.calls.applications, [0, 1, 2]);
  assert.deepEqual(result.calls.offers, [0]);
  assert.equal(result.chart.reduce((sum, day) => sum + day.applicants, 0), 205);
  assert.match(result.html, /Showing 205 of 205 applications/);
});

test('dashboard shows an error if a later application page fails', async () => {
  const result = await loadDashboard(1);
  assert.match(result.html, /Could not load dashboard data/);
  assert.equal(result.chart, undefined);
});

test('company header reads the account username from the user store', () => {
  const { default: Header } = loadComponent('Components/Layout/TopBarCompany.tsx', {
    'react-router-dom': { Link: ({ children }) => React.createElement('a', null, children) },
    'lucide-react': { Bell: () => null, Briefcase: () => null, Menu: () => null, Plus: () => null },
    '../../Pages/AuthPages/userStore': { __esModule: true, default: (select) => select({ user: { username: 'CompanyOwner' } }) },
  });
  assert.match(renderToStaticMarkup(Header({ onToggle: () => {} })), /CompanyOwner/);
});
