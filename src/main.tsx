import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { HashRouter, Route, Routes } from 'react-router-dom';
import './styles.css';
import { applyTheme, getStoredTheme } from './lib/theme';
import { Layout } from './components/Layout';
import { Dashboard } from './pages/Dashboard';
import { CommodityPage } from './pages/CommodityPage';
import { NewsPage } from './pages/NewsPage';
import { NetworkPage } from './pages/NetworkPage';
import { InvestmentPage } from './pages/InvestmentPage';
import { GeopoliticsPage } from './pages/GeopoliticsPage';
import { DriversPage } from './pages/DriversPage';
import { IndustriesPage, IndustryPage } from './pages/IndustryPages';
import { CompaniesPage, CompanyPage } from './pages/CompanyPages';
import { SourcesPage } from './pages/SourcesPage';
import { WatchlistPage } from './pages/WatchlistPage';

applyTheme(getStoredTheme());

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    {/* HashRouter: funktioniert auf GitHub Pages ohne Server-Umleitungen (Adressen wie …/#/news) */}
    <HashRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<Dashboard />} />
          <Route path="rohstoff/:id" element={<CommodityPage />} />
          <Route path="news" element={<NewsPage />} />
          <Route path="netzwerk" element={<NetworkPage />} />
          <Route path="investment" element={<InvestmentPage />} />
          <Route path="watchlist" element={<WatchlistPage />} />
          <Route path="geopolitik" element={<GeopoliticsPage />} />
          <Route path="einflussfaktoren" element={<DriversPage />} />
          <Route path="industrien" element={<IndustriesPage />} />
          <Route path="industrie/:id" element={<IndustryPage />} />
          <Route path="unternehmen" element={<CompaniesPage />} />
          <Route path="unternehmen/:id" element={<CompanyPage />} />
          <Route path="quellen" element={<SourcesPage />} />
          <Route path="methodik" element={<SourcesPage />} />
          <Route path="*" element={<div className="empty">Seite nicht gefunden.</div>} />
        </Route>
      </Routes>
    </HashRouter>
  </StrictMode>,
);
